'use client';

import { useState, useEffect, useCallback, useMemo, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar, CircularProgress } from '@/components/ui/ProgressBar';
import { Tabs } from '@/components/ui/Tabs';
import { getSyllabus } from '@/lib/syllabus';
import { getQuestionsBySubject, getQuestionsByModule, getRandomQuestions } from '@/lib/questions';
import { updateUserProgress, getUserProgress, getWeakTopics, UserProgress } from '@/lib/store';
import { Question } from '@/lib/questions';

const subjectNames = {
  mathematics: 'Mathematics',
  physics: 'Physics',
  chemistry: 'Chemistry',
  'professional-chinese': 'Professional Chinese',
};

const subjectColors = {
  mathematics: 'accent',
  physics: 'green',
  chemistry: 'purple',
  'professional-chinese': 'red',
} as const;

function PracticePageContent() {
  const params = useParams();
  const router = useRouter();
  const subject = params.subject as string;
  
  // Stable references - memoized to prevent infinite re-renders
  const syllabus = useMemo(() => getSyllabus(subject), [subject]);
  const allQuestions = useMemo(() => getQuestionsBySubject(subject), [subject]);
  
  // State - progress is loaded client-side to avoid hydration mismatch
  const [progress, setProgress] = useState<UserProgress>({
    subject,
    totalAttempted: 0,
    correctCount: 0,
    topicStats: {},
    lastUpdated: new Date().toISOString(),
  });
  const [weakTopics, setWeakTopics] = useState<Array<{ topicId: string; name: string; accuracy: number }>>([]);
  const [mode, setMode] = useState<'topic' | 'mixed' | 'mock'>('topic');
  const [selectedModule, setSelectedModule] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });
  const [questionStartTime, setQuestionStartTime] = useState(() => Date.now());
  const [isHydrated, setIsHydrated] = useState(false);

  // Mark as hydrated after first render
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Load questions based on mode - stable callback with minimal deps
  const loadQuestions = useCallback(() => {
    let questions: Question[] = [];
    
    if (mode === 'topic' && selectedTopic) {
      questions = allQuestions.filter(q => q.topicId === selectedTopic);
    } else if (mode === 'topic' && selectedModule) {
      questions = getQuestionsByModule(subject, selectedModule);
    } else if (mode === 'mixed') {
      questions = getRandomQuestions(subject, 20);
    } else if (mode === 'mock') {
      questions = getRandomQuestions(subject, 48);
    }
    
    // Shuffle questions ONCE using a stable shuffle (Fisher-Yates with fixed seed per session)
    const shuffled = [...questions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    setCurrentQuestions(shuffled);
    setCurrentIndex(0);
    setUserAnswers({});
    setShowExplanation(false);
    setSessionComplete(false);
    setSessionStats({ correct: 0, total: 0 });
    setQuestionStartTime(Date.now());
  }, [mode, selectedModule, selectedTopic, subject, allQuestions]);

  // Initialize questions when mode/topic/module changes
  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  // Load progress and weak topics client-side to avoid hydration mismatch
  useEffect(() => {
    if (!isHydrated) return;
    setProgress(getUserProgress(subject));
    const topicNames = Object.fromEntries(
      syllabus?.modules.flatMap(m => m.topics.map(t => [t.id, t.name])) || []
    );
    setWeakTopics(getWeakTopics(subject, topicNames));
  }, [subject, syllabus, isHydrated]);

  const currentQuestion = currentQuestions[currentIndex];
  const isLastQuestion = currentIndex === currentQuestions.length - 1;
  const answered = userAnswers[currentIndex] !== undefined;

  const handleAnswer = (answerIndex: number) => {
    if (answered) return;
    
    const correct = answerIndex === currentQuestion.correctIndex;
    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    
    setUserAnswers(prev => ({ ...prev, [currentIndex]: answerIndex }));
    setShowExplanation(true);
    setSessionStats(prev => ({
      correct: prev.correct + (correct ? 1 : 0),
      total: prev.total + 1,
    }));
    
    // Update persistent progress
    updateUserProgress(subject, currentQuestion.topicId, correct);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      setSessionComplete(true);
    } else {
      setCurrentIndex(prev => prev + 1);
      setShowExplanation(false);
      setQuestionStartTime(Date.now());
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setShowExplanation(false);
      setQuestionStartTime(Date.now());
    }
  };

  const handleRestart = () => {
    loadQuestions();
  };

  const handleModeChange = (newMode: string) => {
    setMode(newMode as any);
    setSelectedModule('');
    setSelectedTopic('');
  };

  if (!syllabus) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-2">Subject Not Found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">The selected subject is not available.</p>
            <Button asChild>
              <Link href="/">Back to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const accuracy = progress.totalAttempted > 0 ? Math.round((progress.correctCount / progress.totalAttempted) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">{subjectNames[subject as keyof typeof subjectNames]}</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {syllabus.examFormat.questions} questions • {syllabus.examFormat.minutes} min • Score: {syllabus.examFormat.scoreRange}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Overall Accuracy */}
              <CircularProgress value={accuracy} size={50} strokeWidth={5} color={subjectColors[subject as keyof typeof subjectColors]} showValue />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Mode Selection */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <Tabs
              tabs={[
                { id: 'topic', label: 'By Topic' },
                { id: 'mixed', label: 'Mixed Practice (20)' },
                { id: 'mock', label: 'Mock Exam (48)' },
              ]}
              activeTab={mode}
              onChange={handleModeChange}
              variant="pills"
            />
          </CardContent>
        </Card>

        {/* Topic/Module Selection (when in topic mode) */}
        {mode === 'topic' && !sessionComplete && currentQuestions.length === 0 && (
          <Card className="mb-6">
            <CardHeader>
              <h2 className="text-lg font-semibold">Select a Module & Topic</h2>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {syllabus.modules.map((module) => (
                  <div key={module.id}>
                    <h3 className="font-medium text-gray-900 dark:text-white mb-3">{module.name}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {module.topics.map((topic) => {
                        const topicProgress = progress.topicStats[topic.id];
                        const topicAccuracy = topicProgress && topicProgress.attempted > 0
                          ? Math.round((topicProgress.correct / topicProgress.attempted) * 100)
                          : null;
                        
                        return (
                          <Button
                            key={topic.id}
                            variant={selectedTopic === topic.id ? 'primary' : 'outline'}
                            className="h-20 flex-col gap-2 text-left"
                            onClick={() => setSelectedTopic(topic.id)}
                          >
                            <span className="font-medium">{topic.name}</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{topic.description}</p>
                            {topicAccuracy !== null && (
                              <ProgressBar value={topicAccuracy} color={subjectColors[subject as keyof typeof subjectColors]} size="sm" showLabel />
                            )}
                            {!topicProgress && (
                              <span className="text-xs text-gray-400 dark:text-gray-500">Not attempted</span>
                            )}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent></Card>
        )}

        {/* Practice Session */}
        {currentQuestions.length > 0 && (
          <div className="space-y-4">
            {/* Progress Bar */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">
                    Question {currentIndex + 1} of {currentQuestions.length}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {sessionStats.correct}/{sessionStats.total} correct
                  </span>
                </div>
                <ProgressBar 
                  value={currentIndex + 1} 
                  max={currentQuestions.length} 
                  color={subjectColors[subject as keyof typeof subjectColors]}
                  showLabel
                />
              </CardContent>
            </Card>

            {/* Question Card */}
            <Card className="overflow-hidden">
              <CardContent className="p-6">
                {/* Question Text */}
                <div className="prose dark:prose-invert max-w-none mb-6">
                  <p className="text-lg leading-relaxed">{currentQuestion.question}</p>
                </div>

                {/* Options */}
                <div className="space-y-3">
                  {currentQuestion.options.map((option: string, index: number) => {
                    const isSelected = userAnswers[currentIndex] === index;
                    const isCorrect = index === currentQuestion.correctIndex;
                    const showResult = showExplanation && (isSelected || isCorrect);
                    
                    let variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' = 'outline';
                    if (showResult) {
                      if (isCorrect) variant = 'primary';
                      else if (isSelected) variant = 'danger';
                    }
                    
                    return (
                      <Button
                        key={index}
                        variant={variant}
                        className="w-full text-left p-4 gap-3"
                        onClick={() => handleAnswer(index)}
                        disabled={showExplanation}
                      >
                        <span className="flex-shrink-0 w-8 h-8 rounded-full border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center font-medium">
                          {showResult && isCorrect ? (
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : showResult && isSelected ? (
                            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          ) : (
                            String.fromCharCode(65 + index)
                          )}
                        </span>
                        <span className="flex-1">{option}</span>
                      </Button>
                    );
                  })}
                </div>

                {/* Explanation */}
                {showExplanation && (
                  <div className="mt-6 p-4 bg-[var(--accent-light)] dark:bg-[var(--accent-light)] border border-[var(--accent)] dark:border-[var(--accent-dark)] rounded-lg">
                    <h4 className="font-semibold text-[var(--accent-dark)] dark:text-[var(--accent)] mb-2 flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Explanation
                    </h4>
                    <p className="text-[var(--accent-dark)] dark:text-[var(--accent)]">{currentQuestion.explanation}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={handlePrevious} disabled={currentIndex === 0}>
                Previous
              </Button>
              
              <div className="flex gap-2">
                {currentQuestions.map((_, i) => (
                  <Button
                    key={i}
                    variant={
                      i === currentIndex ? 'primary' :
                      userAnswers[i] !== undefined ? 'secondary' : 'outline'
                    }
                    size="sm"
                    className="w-10 h-10 p-0"
                    onClick={() => {
                      setCurrentIndex(i);
                      setShowExplanation(false);
                      setQuestionStartTime(Date.now());
                    }}
                  >
                    {i + 1}
                  </Button>
                ))}
              </div>
              
              <Button 
                variant="primary" 
                onClick={isLastQuestion ? () => setSessionComplete(true) : handleNext}
                disabled={!answered}
              >
                {isLastQuestion ? 'Finish' : 'Next'}
              </Button>
            </div>
          </div>
        )}

        {/* Session Complete */}
        {sessionComplete && currentQuestions.length > 0 && (
          <Card className="mt-6">
            <CardContent className="p-8 text-center">
              <div className="mb-6">
                <CircularProgress 
                  value={Math.round((sessionStats.correct / sessionStats.total) * 100)} 
                  size={120} 
                  strokeWidth={8} 
                  color={subjectColors[subject as keyof typeof subjectColors]}
                  showValue
                />
              </div>
              <h2 className="text-2xl font-bold mb-2">Session Complete!</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                You scored {sessionStats.correct} out of {sessionStats.total} ({Math.round((sessionStats.correct / sessionStats.total) * 100)}%)
              </p>
              <div className="flex gap-4 justify-center">
                <Button variant="outline" onClick={handleRestart}>Try Again</Button>
                <Button variant="primary" onClick={() => setMode('mixed')}>Mixed Practice</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Weak Topics Alert */}
        {weakTopics.length > 0 && mode !== 'topic' && !sessionComplete && (
          <Card className="mt-6 border-yellow-200 dark:border-yellow-800">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">Topics Needing Review</h3>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                    You have {weakTopics.length} topic(s) with accuracy below 70%. Consider focused practice.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {weakTopics.slice(0, 5).map((t) => (
                      <span key={t.topicId} className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 text-xs rounded">
                        {t.name} ({t.accuracy}%)
                      </span>
                    ))}
                  </div>
                  <Button variant="outline" size="sm" className="mt-3" onClick={() => setMode('topic')}>
                    Practice Weak Topics
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[var(--accent)] border-t-transparent"></div>
      </div>
    }>
      <PracticePageContent />
    </Suspense>
  );
}