'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar, CircularProgress } from '@/components/ui/ProgressBar';
import { Tabs } from '@/components/ui/Tabs';
import { getSyllabus } from '@/lib/syllabus';
import { getQuestionsBySubject, getQuestionsByTopic, allQuestions } from '@/lib/questions';
import { getFlashcardProgress, updateFlashcardProgress, getDueFlashcards, FlashcardProgress } from '@/lib/store';
import { allSyllabi } from '@/lib/syllabus';

const subjectNames = {
  mathematics: 'Mathematics',
  physics: 'Physics',
  chemistry: 'Chemistry',
  'professional-chinese': 'Professional Chinese',
};

const subjectColors = {
  mathematics: 'blue',
  physics: 'green',
  chemistry: 'purple',
  'professional-chinese': 'red',
} as const;

interface Flashcard {
  id: string;
  subject: string;
  topicId: string;
  front: string;
  back: string;
  questionId?: string;
}

// Module-level stable flashcard generation - runs once
function generateFlashcards(): Flashcard[] {
  const cards: Flashcard[] = [];

  allQuestions.forEach(q => {
    // Create a flashcard from each question
    cards.push({
      id: `fc-${q.id}`,
      subject: q.subject,
      topicId: q.topicId,
      front: q.question,
      back: `${q.options[q.correctIndex]}\n\n${q.explanation}`,
      questionId: q.id,
    });

    // Also create concept flashcards for key topics
    if (q.difficulty === 'easy' && q.tags) {
      q.tags.forEach(tag => {
        cards.push({
          id: `fc-concept-${q.subject}-${tag}`,
          subject: q.subject,
          topicId: q.topicId,
          front: `What is ${tag.replace(/-/g, ' ')}?`,
          back: `Related to: ${q.question}\n\nKey concept from ${subjectNames[q.subject as keyof typeof subjectNames]}.`,
        });
      });
    }
  });

  return cards;
}

// Stable reference - generated once at module load
const allFlashcards = generateFlashcards();

// SVG Icon Components to avoid Turbopack parsing issues with inline SVG paths
function BookIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  );
}

function ClockIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function CheckCircleIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function SparklesIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  );
}

function ArrowLeftIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function EyeIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

function XMarkIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20">
      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
    </svg>
  );
}

function ArrowRightIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

function CheckIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function CheckCircleFillIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20">
      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
    </svg>
  );
}

// StatCard component moved here so it's defined before use
function StatCard({ title, value, color, icon }: { title: string; value: number; color: string; icon: React.ReactNode }) {
  const colors = {
    accent: 'bg-[var(--accent-light)] dark:bg-[var(--accent-light)] text-[var(--accent-dark)] dark:text-[var(--accent)] border-[var(--accent)] dark:border-[var(--accent-dark)]',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
  };

  return (
    <div className={`p-4 rounded-xl border ${colors[color as keyof typeof colors]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
        <div className="p-2 rounded-lg bg-white dark:bg-gray-800">{icon}</div>
      </div>
    </div>
  );
}

export default function FlashcardsPage() {
  const router = useRouter();
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'due' | 'all' | 'topic'>('due');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionCards, setSessionCards] = useState<Flashcard[]>([]);
  const [sessionStats, setSessionStats] = useState({ reviewed: 0, correct: 0, hard: 0 });
  const [flashcardProgress, setFlashcardProgress] = useState<FlashcardProgress[]>([]);
  const [topicList, setTopicList] = useState<{id: string, name: string, subject: string}[]>([]);
  const [dueCount, setDueCount] = useState(0);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydration guard - defer client-side data loading
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Build stable topic list once
  const stableTopicList = useMemo(() => {
    const topics: {id: string, name: string, subject: string}[] = [];
    allSyllabi.forEach(s => {
      s.modules.forEach(m => {
        m.topics.forEach(t => {
          topics.push({ id: t.id, name: t.name, subject: s.subject });
        });
      });
    });
    return topics;
  }, []);

  // Load flashcard progress and build topic list
  useEffect(() => {
    if (!isHydrated) return;
    const progress = getFlashcardProgress();
    setFlashcardProgress(progress);
    setDueCount(getDueFlashcards(selectedSubject === 'all' ? undefined : selectedSubject).length);
  }, [isHydrated, selectedSubject]);

  // Filter cards based on view mode and subject
  const filteredCards = useMemo(() => {
    if (!isHydrated) return [];

    let cards = allFlashcards;

    // Filter by subject
    if (selectedSubject !== 'all') {
      cards = cards.filter(c => c.subject === selectedSubject);
    }

    // Filter by topic
    if (selectedTopic) {
      cards = cards.filter(c => c.topicId === selectedTopic);
    }

    // Filter by view mode
    if (viewMode === 'due') {
      const dueIds = new Set(getDueFlashcards(selectedSubject === 'all' ? undefined : selectedSubject).map(f => f.cardId));
      cards = cards.filter(c => dueIds.has(c.id));
    }

    return cards;
  }, [isHydrated, selectedSubject, selectedTopic, viewMode, flashcardProgress]);

  // Stable shuffle for session cards
  const shuffledSessionCards = useMemo(() => {
    if (!isHydrated || filteredCards.length === 0) return [];
    const cards = [...filteredCards];
    // Fisher-Yates shuffle for stable randomization
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
  }, [isHydrated, filteredCards]);

  // Reset card index when session cards change
  useEffect(() => {
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setSessionStats({ reviewed: 0, correct: 0, hard: 0 });
  }, [shuffledSessionCards]);

  const currentCard = shuffledSessionCards[currentCardIndex];

  const handleAnswer = (quality: number) => {
    if (!currentCard || !currentCard.questionId) return;

    updateFlashcardProgress(currentCard.questionId, currentCard.subject, currentCard.topicId, quality);
    setFlashcardProgress(getFlashcardProgress());
    setDueCount(getDueFlashcards(selectedSubject === 'all' ? undefined : selectedSubject).length);

    setSessionStats(prev => ({
      reviewed: prev.reviewed + 1,
      correct: prev.correct + (quality >= 3 ? 1 : 0),
      hard: prev.hard + (quality < 3 ? 1 : 0),
    }));

    if (currentCardIndex < shuffledSessionCards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setShowAnswer(false);
    } else {
      setShowAnswer(true);
    }
  };

  const handleShowAnswer = () => setShowAnswer(true);

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-pulse text-gray-500 dark:text-gray-400">Loading flashcards...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => router.push('/')}>
                <ArrowLeftIcon />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Flashcards</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Spaced repetition review</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-2">
                  <CheckCircleIcon className="w-4 h-4 text-green-500" />
                  {sessionStats.correct} correct
                </span>
                <span className="flex items-center gap-2">
                  <BookIcon className="w-4 h-4 text-[var(--accent)]" />
                  {sessionStats.reviewed} reviewed
                </span>
                {shuffledSessionCards.length > 0 && (
                  <span className="flex items-center gap-2">
                    <SparklesIcon className="w-4 h-4 text-purple-500" />
                    {Math.round((sessionStats.reviewed / shuffledSessionCards.length) * 100)}% complete
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Subject & Mode Selector */}
        <Card>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-4">
              <select
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setSelectedTopic('');
                  setViewMode('due');
                }}
                className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <option value="all">All Subjects</option>
                {Object.entries(subjectNames).map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </select>

              <Tabs
                activeTab={viewMode}
                onChange={(tabId: string) => setViewMode(tabId as 'due' | 'all' | 'topic')}
                tabs={[
                  { id: 'due', label: `Due (${dueCount})` },
                  { id: 'all', label: 'All Cards' },
                  { id: 'topic', label: 'By Topic' },
                ]}
              />
            </div>

            {viewMode === 'topic' && (
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <option value="">Select a topic...</option>
                {stableTopicList
                  .filter(t => selectedSubject === 'all' || t.subject === selectedSubject)
                  .map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({subjectNames[t.subject as keyof typeof subjectNames]})
                    </option>
                  ))}
              </select>
            )}
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Due for Review"
            value={dueCount}
            color="accent"
            icon={<BookIcon />}
          />
          <StatCard
            title="Session Reviewed"
            value={sessionStats.reviewed}
            color="green"
            icon={<CheckCircleIcon />}
          />
          <StatCard
            title="Correct"
            value={sessionStats.correct}
            color="purple"
            icon={<CheckCircleFillIcon />}
          />
          <StatCard
            title="Need Review"
            value={sessionStats.hard}
            color="red"
            icon={<SparklesIcon />}
          />
        </div>

        {/* Flashcard */}
        {shuffledSessionCards.length > 0 ? (
          <Card className="relative">
            <CardContent className="p-8">
              <div className="mb-6 flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Card {currentCardIndex + 1} of {shuffledSessionCards.length}
                </span>
                {currentCard.subject && (
                  <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                    subjectColors[currentCard.subject as keyof typeof subjectColors] === 'blue' ? 'bg-[var(--accent-light)] text-[var(--accent-dark)] dark:bg-[var(--accent-light)] dark:text-[var(--accent)]' :
                    subjectColors[currentCard.subject as keyof typeof subjectColors] === 'green' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                    subjectColors[currentCard.subject as keyof typeof subjectColors] === 'purple' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' :
                    'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                  }`}>
                    {subjectNames[currentCard.subject as keyof typeof subjectNames]}
                  </span>
                )}
              </div>

              <div
                className={`relative w-full aspect-square min-h-[300px] max-h-[500px] cursor-pointer transition-all duration-300 ${showAnswer ? 'rotate-y-180' : ''}`}
                onClick={showAnswer ? undefined : handleShowAnswer}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleShowAnswer(); }} }
                aria-label={showAnswer ? 'Hide answer' : 'Show answer'}
              >
                {/* Front of card */}
                <div className={`absolute w-full h-full backface-hidden ${showAnswer ? 'rotate-y-180' : ''}`}>
                  <div className="w-full h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 flex items-center justify-center">
                    <p className="text-lg text-gray-900 dark:text-white text-center whitespace-pre-wrap">{currentCard.front}</p>
                  </div>
                </div>

                {/* Back of card */}
                <div className={`absolute w-full h-full backface-hidden rotate-y-180 ${showAnswer ? '' : 'rotate-y-180'}`}>
                  <div className="w-full h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 flex flex-col items-center justify-center">
                    <p className="text-lg text-gray-900 dark:text-white text-center whitespace-pre-wrap mb-6">{currentCard.back}</p>
                    <div className="flex gap-3 w-full max-w-xs">
                      <Button
                        variant="danger"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleAnswer(0)}
                      >
                        Again
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleAnswer(3)}
                      >
                        Hard
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleAnswer(5)}
                      >
                        Good
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
                {showAnswer ? 'Rate your recall' : 'Click to reveal answer'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-16 text-center">
              <BookIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No cards to review</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {viewMode === 'due'
                  ? 'All caught up! No cards are due for review right now.'
                  : 'No cards match your current filters.'}
              </p>
              <Button variant="outline" onClick={() => { setViewMode('due'); setSelectedSubject('all'); }}>
                View All Due Cards
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Progress Bar */}
        {shuffledSessionCards.length > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Session Progress</span>
              <span>{Math.round((currentCardIndex / (shuffledSessionCards.length - 1 || 1)) * 100)}%</span>
            </div>
            <ProgressBar value={(currentCardIndex / (shuffledSessionCards.length - 1 || 1)) * 100} />
          </div>
        )}
      </main>
    </div>
  );
}