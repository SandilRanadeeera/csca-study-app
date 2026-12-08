'use client';

import { useState, useEffect, useCallback } from 'react';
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

// SVG Icon Components to avoid Turbopack parsing issues with inline SVG paths
function BookIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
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
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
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

const allFlashcards = generateFlashcards();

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

  // Load flashcard progress and build topic list
  useEffect(() => {
    const progress = getFlashcardProgress();
    setFlashcardProgress(progress);
    setDueCount(getDueFlashcards(selectedSubject === 'all' ? undefined : selectedSubject).length);
    
    // Build topic list from syllabus
    const topics: {id: string, name: string, subject: string}[] = [];
    allSyllabi.forEach(syllabus => {
      syllabus.modules.forEach(module => {
        module.topics.forEach(topic => {
          topics.push({ id: topic.id, name: `${syllabus.subject}: ${module.name} - ${topic.name}`, subject: syllabus.subject });
        });
      });
    });
    setTopicList(topics);
  }, [selectedSubject]);

  // Filter cards based on view mode
  const getFilteredCards = useCallback((): Flashcard[] => {
    let cards = allFlashcards;
    
    if (selectedSubject !== 'all') {
      cards = cards.filter(c => c.subject === selectedSubject);
    }
    
    if (viewMode === 'due') {
      const dueCardIds = getDueFlashcards(selectedSubject === 'all' ? undefined : selectedSubject).map(p => p.cardId);
      cards = cards.filter(c => dueCardIds.includes(c.id));
    } else if (viewMode === 'topic' && selectedTopic) {
      cards = cards.filter(c => c.topicId === selectedTopic);
    }
    
    // Sort: due cards first, then by next review date
    const progressMap = new Map(flashcardProgress.map(p => [p.cardId, p]));
    return cards.sort((a, b) => {
      const pa = progressMap.get(a.id);
      const pb = progressMap.get(b.id);
      const aDue = pa ? new Date(pa.nextReview) <= new Date() : true;
      const bDue = pb ? new Date(pb.nextReview) <= new Date() : true;
      if (aDue !== bDue) return aDue ? -1 : 1;
      if (pa && pb) return new Date(pa.nextReview).getTime() - new Date(pb.nextReview).getTime();
      return 0;
    });
  }, [selectedSubject, viewMode, selectedTopic, flashcardProgress]);

  // Initialize session
  useEffect(() => {
    const cards = getFilteredCards();
    setSessionCards(cards);
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setSessionStats({ reviewed: 0, correct: 0, hard: 0 });
  }, [getFilteredCards]);

  const currentCard = sessionCards[currentCardIndex];
  const progress = currentCard ? flashcardProgress.find(p => p.cardId === currentCard.id) : null;
  const isLastCard = currentCardIndex === sessionCards.length - 1;

  const handleGrade = (quality: number) => {
    if (!currentCard) return;
    
    updateFlashcardProgress(
      currentCard.id,
      currentCard.subject,
      currentCard.topicId,
      quality
    );
    
    setFlashcardProgress(prev => getFlashcardProgress());
    setSessionStats(prev => ({
      reviewed: prev.reviewed + 1,
      correct: prev.correct + (quality >= 3 ? 1 : 0),
      hard: prev.hard + (quality <= 2 ? 1 : 0),
    }));
    
    setShowAnswer(false);
    
    if (isLastCard) {
      // Session complete
    } else {
      setCurrentCardIndex(prev => prev + 1);
    }
  };

  const handleShowAnswer = () => {
    setShowAnswer(true);
  };

  const handleRestart = () => {
    const cards = getFilteredCards();
    setSessionCards(cards);
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setSessionStats({ reviewed: 0, correct: 0, hard: 0 });
  };

  const formatNextReview = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days <= 0) return 'Due now';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
  };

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
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Flashcards</h1>
            </div>
            
            <div className="flex items-center gap-3">
              {dueCount > 0 && (
                <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm font-medium rounded-lg">
                  {dueCount} due
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              {/* Subject Filter */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Subject:</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Subjects</option>
                  {allSyllabi.map(s => (
                    <option key={s.subject} value={s.subject}>{subjectNames[s.subject as keyof typeof subjectNames]}</option>
                  ))}
                </select>
              </div>

              {/* View Mode Tabs */}
              <Tabs
                tabs={[
                  { id: 'due', label: 'Due for Review', badge: dueCount },
                  { id: 'all', label: 'All Cards' },
                  { id: 'topic', label: 'By Topic' },
                ]}
                activeTab={viewMode}
                onChange={setViewMode}
                variant="pills"
              />
            </div>

            {/* Topic Selector */}
            {viewMode === 'topic' && (
              <div className="mt-4 flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Topic:</label>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 max-w-xs"
                >
                  <option value="">Select a topic...</option>
                  {topicList.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Flashcard Session */}
        {sessionCards.length > 0 ? (
          <div className="space-y-6">
            {/* Progress Bar */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">
                    Card {currentCardIndex + 1} of {sessionCards.length}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {sessionStats.reviewed} reviewed • {sessionStats.correct} easy • {sessionStats.hard} hard
                  </span>
                </div>
                <ProgressBar 
                  value={currentCardIndex + 1} 
                  max={sessionCards.length} 
                  color={subjectColors[currentCard?.subject as keyof typeof subjectColors] as any}
                  showLabel
                />
              </CardContent>
            </Card>

            {/* Flashcard */}
            <Card className="perspective-1000">
              <CardContent className="p-0">
                <div 
                  className={`relative w-full h-96 cursor-pointer transition-all duration-700 transform-style-3d ${showAnswer ? 'rotate-y-180' : ''}`}
                  onClick={handleShowAnswer}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && handleShowAnswer()}
                >
                  {/* Front */}
                  <div className="absolute w-full h-full backface-hidden bg-white dark:bg-gray-800 rounded-xl p-8 flex items-center justify-center border border-gray-200 dark:border-gray-700">
                    <div className="text-center max-w-2xl">
                      <div className="mb-4 flex items-center justify-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${subjectColors[currentCard?.subject as keyof typeof subjectColors] === 'blue' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : subjectColors[currentCard?.subject as keyof typeof subjectColors] === 'green' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : subjectColors[currentCard?.subject as keyof typeof subjectColors] === 'purple' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'}`}>
                          {subjectNames[currentCard?.subject as keyof typeof subjectNames]}
                        </span>
                        {progress && (
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                            Interval: {progress.interval}d • EF: {progress.easeFactor.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <p className="text-lg leading-relaxed text-gray-900 dark:text-white whitespace-pre-wrap">{currentCard?.front}</p>
                      <div className="mt-6 text-sm text-gray-500 dark:text-gray-400">
                        <EyeIcon className="w-5 h-5 mx-auto text-gray-400" />
                        <span className="ml-2">Click to reveal answer</span>
                      </div>
                    </div>
                  </div>

                  {/* Back */}
                  <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-green-50 dark:bg-green-900/20 rounded-xl p-8 flex flex-col border border-green-200 dark:border-green-800">
                    <div className="mb-4 flex items-center justify-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                        Answer
                      </span>
                    </div>
                    <div className="flex-1 overflow-y-auto text-left">
                      <p className="text-lg leading-relaxed text-gray-900 dark:text-white whitespace-pre-wrap">{currentCard?.back}</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-green-200 dark:border-green-800">
                      <p className="text-sm text-green-700 dark:text-green-300 text-center mb-4">How well did you know this?</p>
                      <div className="grid grid-cols-4 gap-2">
                        <Button 
                          variant="danger" 
                          size="sm" 
                          className="h-20 flex-col gap-1"
                          onClick={(e) => { e.stopPropagation(); handleGrade(0); }}
                        >
                          <XMarkIcon />
                          <span>Again</span>
                          <span className="text-xs">0</span>
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-20 flex-col gap-1"
                          onClick={(e) => { e.stopPropagation(); handleGrade(3); }}
                        >
                          <ArrowRightIcon />
                          <span>Hard</span>
                          <span className="text-xs">3</span>
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-20 flex-col gap-1"
                          onClick={(e) => { e.stopPropagation(); handleGrade(4); }}
                        >
                          <CheckIcon />
                          <span>Good</span>
                          <span className="text-xs">4</span>
                        </Button>
                        <Button 
                          variant="primary" 
                          size="sm" 
                          className="h-20 flex-col gap-1"
                          onClick={(e) => { e.stopPropagation(); handleGrade(5); }}
                        >
                          <CheckCircleFillIcon />
                          <span>Easy</span>
                          <span className="text-xs">5</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Keyboard Shortcuts Hint */}
            <div className="text-center text-sm text-gray-500 dark:text-gray-400">
              <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">Space</kbd> or <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">Click</kbd> to flip • 
              <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">1</kbd> Again • 
              <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">2</kbd> Hard • 
              <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">3</kbd> Good • 
              <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">4</kbd> Easy
            </div>
          </div>
        ) : (
          <>
            <Card className="max-w-md mx-auto">
              <CardContent className="p-12 text-center">
                <BookIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Flashcards Found</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {viewMode === 'due' 
                    ? 'Great! No cards are due for review right now.' 
                    : 'Try selecting a different subject or topic.'}
                </p>
                <Button variant="outline" onClick={() => setViewMode('all')}>Browse All Cards</Button>
              </CardContent>
            </Card>
          </>
        )}

        {/* Session Complete */}
        {sessionCards.length > 0 && currentCardIndex >= sessionCards.length - 1 && showAnswer && (
          <Card className="mt-6">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">Session Complete!</h2>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <p className="text-2xl font-bold text-green-700 dark:text-green-300">{sessionStats.correct}</p>
                  <p className="text-sm text-green-600 dark:text-green-400">Easy / Good</p>
                </div>
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{sessionStats.hard}</p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">Hard</p>
                </div>
                <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">{sessionStats.reviewed - sessionStats.correct - sessionStats.hard}</p>
                  <p className="text-sm text-red-600 dark:text-red-400">Again</p>
                </div>
              </div>
              <div className="flex gap-4 justify-center">
                <Button variant="outline" onClick={handleRestart}>Review Again</Button>
                <Button variant="primary" onClick={() => { setViewMode('due'); handleRestart(); }}>Review Due Cards</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Overview */}
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-lg font-semibold">Your Flashcard Stats</h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard 
                title="Total Cards" 
                value={allFlashcards.length} 
                color="blue"
                icon={<BookIcon />}
              />
              <StatCard 
                title="Due Today" 
                value={dueCount} 
                color="purple"
                icon={<ClockIcon />}
              />
              <StatCard 
                title="Mastered" 
                value={flashcardProgress.filter(p => p.repetitions >= 3).length} 
                color="green"
                icon={<CheckCircleIcon />}
              />
              <StatCard 
                title="Learning" 
                value={flashcardProgress.filter(p => p.repetitions > 0 && p.repetitions < 3).length} 
                color="yellow"
                icon={<SparklesIcon />}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}