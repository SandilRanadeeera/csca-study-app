/**
 * Client-side state management for the CSCA Study App
 * Using localStorage for persistence
 */

export interface UserProgress {
  subject: string;
  totalAttempted: number;
  correctCount: number;
  topicStats: Record<string, { attempted: number; correct: number }>;
  lastUpdated: string;
}

export interface MockExamResult {
  id: string;
  subject: string;
  date: string;
  score: number; // 0-100
  totalQuestions: number;
  correctAnswers: number;
  timeSpent: number; // seconds
  questionResults: QuestionResult[];
}

export interface QuestionResult {
  questionId: string;
  userAnswer: number;
  correct: boolean;
  timeSpent: number;
}

export interface FlashcardProgress {
  cardId: string;
  subject: string;
  topicId: string;
  easeFactor: number; // SM-2 algorithm
  interval: number; // days
  repetitions: number;
  nextReview: string; // ISO date
  lastReviewed: string;
}

// LocalStorage keys
const STORAGE_KEYS = {
  USER_PROGRESS: 'csca_user_progress',
  MOCK_EXAM_RESULTS: 'csca_mock_exam_results',
  FLASHCARD_PROGRESS: 'csca_flashcard_progress',
  STUDY_GOAL: 'csca_study_goal',
  SETTINGS: 'csca_settings',
} as const;

export interface Settings {
  preferredLanguage: 'english' | 'chinese';
  soundEnabled: boolean;
  darkMode: boolean;
  dailyGoalMinutes: number;
}

export interface StudyGoal {
  targetDate: string; // ISO date of exam
  targetSubjects: string[];
  dailyMinutes: number;
}

// Default settings
export const defaultSettings: Settings = {
  preferredLanguage: 'english',
  soundEnabled: true,
  darkMode: false,
  dailyGoalMinutes: 30,
};

// Storage utilities
function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

// User Progress
export function getUserProgress(subject: string): UserProgress {
  const allProgress = getFromStorage<UserProgress[]>(STORAGE_KEYS.USER_PROGRESS, []);
  let progress = allProgress.find(p => p.subject === subject);
  if (!progress) {
    progress = {
      subject,
      totalAttempted: 0,
      correctCount: 0,
      topicStats: {},
      lastUpdated: new Date().toISOString(),
    };
  }
  return progress;
}

export function updateUserProgress(
  subject: string,
  topicId: string,
  correct: boolean
): UserProgress {
  const allProgress = getFromStorage<UserProgress[]>(STORAGE_KEYS.USER_PROGRESS, []);
  let progress = allProgress.find(p => p.subject === subject);
  
  if (!progress) {
    progress = {
      subject,
      totalAttempted: 0,
      correctCount: 0,
      topicStats: {},
      lastUpdated: new Date().toISOString(),
    };
    allProgress.push(progress);
  }
  
  progress.totalAttempted += 1;
  if (correct) progress.correctCount += 1;
  
  if (!progress.topicStats[topicId]) {
    progress.topicStats[topicId] = { attempted: 0, correct: 0 };
  }
  progress.topicStats[topicId].attempted += 1;
  if (correct) progress.topicStats[topicId].correct += 1;
  
  progress.lastUpdated = new Date().toISOString();
  
  setToStorage(STORAGE_KEYS.USER_PROGRESS, allProgress);
  return progress;
}

export function getAllUserProgress(): UserProgress[] {
  return getFromStorage<UserProgress[]>(STORAGE_KEYS.USER_PROGRESS, []);
}

// Mock Exam Results
export function getMockExamResults(): MockExamResult[] {
  return getFromStorage<MockExamResult[]>(STORAGE_KEYS.MOCK_EXAM_RESULTS, []);
}

export function saveMockExamResult(result: MockExamResult): void {
  const results = getMockExamResults();
  results.unshift(result); // Add to front
  setToStorage(STORAGE_KEYS.MOCK_EXAM_RESULTS, results);
}

export function getMockExamResultsBySubject(subject: string): MockExamResult[] {
  return getMockExamResults().filter(r => r.subject === subject);
}

// Flashcard Progress (SM-2 Algorithm)
export function getFlashcardProgress(): FlashcardProgress[] {
  return getFromStorage<FlashcardProgress[]>(STORAGE_KEYS.FLASHCARD_PROGRESS, []);
}

export function updateFlashcardProgress(
  cardId: string,
  subject: string,
  topicId: string,
  quality: number // 0-5 SM-2 quality rating
): FlashcardProgress {
  const allProgress = getFlashcardProgress();
  let card = allProgress.find(c => c.cardId === cardId);
  
  if (!card) {
    card = {
      cardId,
      subject,
      topicId,
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      nextReview: new Date().toISOString(),
      lastReviewed: new Date().toISOString(),
    };
    allProgress.push(card);
  }
  
  // SM-2 Algorithm
  if (quality >= 3) {
    if (card.repetitions === 0) {
      card.interval = 1;
    } else if (card.repetitions === 1) {
      card.interval = 6;
    } else {
      card.interval = Math.round(card.interval * card.easeFactor);
    }
    card.repetitions += 1;
  } else {
    card.repetitions = 0;
    card.interval = 1;
  }
  
  // Update ease factor
  card.easeFactor = Math.max(1.3, card.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  
  // Calculate next review date
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + card.interval);
  card.nextReview = nextReview.toISOString();
  card.lastReviewed = new Date().toISOString();
  
  setToStorage(STORAGE_KEYS.FLASHCARD_PROGRESS, allProgress);
  return card;
}

export function getDueFlashcards(subject?: string): FlashcardProgress[] {
  const now = new Date();
  return getFlashcardProgress().filter(card => {
    if (subject && card.subject !== subject) return false;
    return new Date(card.nextReview) <= now;
  });
}

// Settings
export function getSettings(): Settings {
  return getFromStorage<Settings>(STORAGE_KEYS.SETTINGS, defaultSettings);
}

export function updateSettings(settings: Partial<Settings>): Settings {
  const current = getSettings();
  const updated = { ...current, ...settings };
  setToStorage(STORAGE_KEYS.SETTINGS, updated);
  return updated;
}

// Study Goal
export function getStudyGoal(): StudyGoal | null {
  return getFromStorage<StudyGoal | null>(STORAGE_KEYS.STUDY_GOAL, null);
}

export function setStudyGoal(goal: StudyGoal): void {
  setToStorage(STORAGE_KEYS.STUDY_GOAL, goal);
}

// Utility: Calculate overall accuracy
export function getOverallAccuracy(subject: string): number {
  const progress = getUserProgress(subject);
  if (progress.totalAttempted === 0) return 0;
  return Math.round((progress.correctCount / progress.totalAttempted) * 100);
}

// Utility: Get weak topics (accuracy < 70% and attempted > 3)
export function getWeakTopics(subject: string, topicNames: Record<string, string>): Array<{ topicId: string; name: string; accuracy: number }> {
  const progress = getUserProgress(subject);
  return Object.entries(progress.topicStats)
    .filter(([, stats]) => stats.attempted >= 3 && (stats.correct / stats.attempted) < 0.7)
    .map(([topicId, stats]) => ({
      topicId,
      name: topicNames[topicId] || topicId,
      accuracy: Math.round((stats.correct / stats.attempted) * 100),
    }))
    .sort((a, b) => a.accuracy - b.accuracy);
}

// Clear all data
export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}