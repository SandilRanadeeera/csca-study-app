'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar, CircularProgress } from '@/components/ui/ProgressBar';
import { Tabs } from '@/components/ui/Tabs';
import { getSyllabus } from '@/lib/syllabus';
import { getRandomQuestions } from '@/lib/questions';
import { saveMockExamResult, getMockExamResults, getMockExamResultsBySubject } from '@/lib/store';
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

interface MockExamState {
  phase: 'setup' | 'instructions' | 'active' | 'review' | 'results';
  subject: string;
  questions: any[];
  currentIndex: number;
  userAnswers: Record<number, number>;
  startTime: number;
  timeRemaining: number;
  paused: boolean;
  showExplanation: boolean;
}

const EXAM_DURATIONS: Record<string, number> = {
  mathematics: 60 * 60, // 60 minutes in seconds
  physics: 60 * 60,
  chemistry: 60 * 60,
  'professional-chinese': 90 * 60,
};

const EXAM_QUESTIONS: Record<string, number> = {
  mathematics: 48,
  physics: 48,
  chemistry: 48,
  'professional-chinese': 80,
};

export default function MockExamsPage() {
  const router = useRouter();
  const [selectedSubject, setSelectedSubject] = useState<string>('mathematics');
  const [examState, setExamState] = useState<MockExamState>({
    phase: 'setup',
    subject: '',
    questions: [],
    currentIndex: 0,
    userAnswers: {},
    startTime: 0,
    timeRemaining: 0,
    paused: false,
    showExplanation: false,
  });
  const [results, setResults] = useState<any[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydration guard - defer client-side data loading
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Load past results
  useEffect(() => {
    if (!isHydrated) return;
    const allResults = getMockExamResults().slice(0, 20);
    setResults(allResults);
  }, [isHydrated]);

  // Timer effect - uses functional updates to avoid stale closure
  useEffect(() => {
    if (examState.phase !== 'active' || examState.paused || examState.timeRemaining <= 0) return;
    
    const interval = setInterval(() => {
      setExamState(prev => {
        if (prev.timeRemaining <= 1) {
          return { ...prev, timeRemaining: 0 };
        }
        return { ...prev, timeRemaining: prev.timeRemaining - 1 };
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [examState.phase, examState.paused, examState.timeRemaining]);

  // Time's up - auto submit
  useEffect(() => {
    if (examState.phase === 'active' && examState.timeRemaining <= 0) {
      handleSubmitExam();
    }
  }, [examState.timeRemaining, examState.phase]);

  const startExam = (subject: string) => {
    const questions = getRandomQuestions(subject, EXAM_QUESTIONS[subject]);
    const duration = EXAM_DURATIONS[subject];
    
    setExamState({
      phase: 'instructions',
      subject,
      questions,
      currentIndex: 0,
      userAnswers: {},
      startTime: Date.now(),
      timeRemaining: duration,
      paused: false,
      showExplanation: false,
    });
  };

  const beginExam = () => {
    setExamState(prev => ({ ...prev, phase: 'active', startTime: Date.now() }));
  };

  const handleAnswer = (answerIndex: number) => {
    if (examState.phase !== 'active') return;
    setExamState(prev => ({
      ...prev,
      userAnswers: { ...prev.userAnswers, [prev.currentIndex]: answerIndex },
    }));
  };

  const handleNext = () => {
    setExamState(prev => ({
      ...prev,
      currentIndex: Math.min(prev.currentIndex + 1, prev.questions.length - 1),
    }));
  };

  const handlePrevious = () => {
    setExamState(prev => ({
      ...prev,
      currentIndex: Math.max(prev.currentIndex - 1, 0),
    }));
  };

  const handleJumpToQuestion = (index: number) => {
    setExamState(prev => ({ ...prev, currentIndex: index }));
  };

  const handlePause = () => {
    setExamState(prev => ({ ...prev, paused: !prev.paused }));
  };

  const handleSubmitExam = () => {
    const { questions, userAnswers, subject, startTime } = examState;
    let correctAnswers = 0;
    const questionResults = questions.map((q, i) => {
      const userAnswer = userAnswers[i];
      const correct = userAnswer === q.correctIndex;
      if (correct) correctAnswers++;
      return {
        questionId: q.id,
        userAnswer: userAnswer ?? -1,
        correct,
        timeSpent: 0, // Could track per-question time
      };
    });

    const score = Math.round((correctAnswers / questions.length) * 100);
    const timeSpent = Math.round((Date.now() - startTime) / 1000);

    const result = {
      id: `mock-${Date.now()}`,
      subject,
      date: new Date().toISOString(),
      score,
      totalQuestions: questions.length,
      correctAnswers,
      timeSpent,
      questionResults,
    };

    saveMockExamResult(result);
    setResults([result, ...results]);
    
    setExamState(prev => ({
      ...prev,
      phase: 'results',
    }));
  };

  const handleReviewExam = () => {
    setExamState(prev => ({ ...prev, phase: 'review', showExplanation: true }));
  };

  const handleCloseResults = () => {
    setExamState({
      phase: 'setup',
      subject: '',
      questions: [],
      currentIndex: 0,
      userAnswers: {},
      startTime: 0,
      timeRemaining: 0,
      paused: false,
      showExplanation: false,
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-pulse text-gray-500 dark:text-gray-400">Loading mock exams...</div>
      </div>
    );
  }

  const currentQuestion = examState.questions[examState.currentIndex];
  const answeredCount = Object.keys(examState.userAnswers).length;
  const progress = examState.questions.length > 0 
    ? ((examState.currentIndex + 1) / examState.questions.length) * 100 
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => router.push('/')}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Mock Exams</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Full-length timed practice exams</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {examState.phase === 'active' && (
                <Button variant="outline" size="sm" onClick={handlePause}>
                  {examState.paused ? 'Resume' : 'Pause'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Progress Bar at top during exam */}
      {examState.phase === 'active' && (
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 lg:px-8 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">
                {subjectNames[examState.subject as keyof typeof subjectNames]} Exam
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-mono ${
                examState.timeRemaining < 300 ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                'bg-[var(--accent-light)] text-[var(--accent-dark)] dark:bg-[var(--accent-light)] dark:text-[var(--accent)]'
              }`}>
                {formatTime(examState.timeRemaining)}
              </span>
              {examState.paused && (
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 text-xs rounded">
                  PAUSED
                </span>
              )}
            </div>
            <div className="flex-1 max-w-md mx-4">
              <ProgressBar value={progress} />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Q{examState.currentIndex + 1} / {examState.questions.length}
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Setup Phase */}
        {examState.phase === 'setup' && (
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold">Select Exam Subject</h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Choose a subject to start a full-length timed mock exam</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Object.entries(subjectNames).map(([id, name]) => (
                    <Button
                      key={id}
                      variant="outline"
                      className="h-32 flex flex-col items-center justify-center gap-3"
                      onClick={() => startExam(id)}
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        subjectColors[id as keyof typeof subjectColors] === 'blue' ? 'bg-[var(--accent-light)] text-[var(--accent-dark)] dark:bg-[var(--accent-light)] dark:text-[var(--accent)]' :
                        subjectColors[id as keyof typeof subjectColors] === 'green' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                        subjectColors[id as keyof typeof subjectColors] === 'purple' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' :
                        'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <span className="font-medium">{name}</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {EXAM_QUESTIONS[id]} questions · {Math.floor(EXAM_DURATIONS[id] / 60)} min
                      </span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Past Results */}
            {results.length > 0 && (
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-semibold">Recent Mock Exam Results</h2>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Subject</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Score</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Date</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.map((result) => (
                          <tr key={result.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                                subjectColors[result.subject as keyof typeof subjectColors] === 'blue' ? 'bg-[var(--accent-light)] text-[var(--accent-dark)] dark:bg-[var(--accent-light)] dark:text-[var(--accent)]' :
                                subjectColors[result.subject as keyof typeof subjectColors] === 'green' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                subjectColors[result.subject as keyof typeof subjectColors] === 'purple' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' :
                                'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                              }`}>
                                {subjectNames[result.subject as keyof typeof subjectNames]}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-semibold">
                              <span className={result.score >= 70 ? 'text-green-600 dark:text-green-400' : result.score >= 50 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}>
                                {result.score}%
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                              {new Date(result.date).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                              {Math.floor(result.timeSpent / 60)}m {result.timeSpent % 60}s
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Instructions Phase */}
        {examState.phase === 'instructions' && (
          <Card>
            <CardContent className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[var(--accent-light)] dark:bg-[var(--accent-light)] flex items-center justify-center">
                <svg className="w-10 h-10 text-[var(--accent-dark)] dark:text-[var(--accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {subjectNames[examState.subject as keyof typeof subjectNames]} Mock Exam
              </h2>
              <div className="space-y-3 text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-8">
                <p className="flex items-center justify-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[var(--accent-light)] dark:bg-[var(--accent-light)] text-[var(--accent-dark)] dark:text-[var(--accent)] flex items-center justify-center font-bold">1</span>
                  {EXAM_QUESTIONS[examState.subject]} questions
                </p>
                <p className="flex items-center justify-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[var(--accent-light)] dark:bg-[var(--accent-light)] text-[var(--accent-dark)] dark:text-[var(--accent)] flex items-center justify-center font-bold">2</span>
                  {Math.floor(EXAM_DURATIONS[examState.subject] / 60)} minutes time limit
                </p>
                <p className="flex items-center justify-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[var(--accent-light)] dark:bg-[var(--accent-light)] text-[var(--accent-dark)] dark:text-[var(--accent)] flex items-center justify-center font-bold">3</span>
                  Immediate scoring & review
                </p>
              </div>
              <div className="flex gap-4 justify-center">
                <Button variant="outline" size="lg" onClick={() => setExamState(prev => ({ ...prev, phase: 'setup' }))}>
                  Back
                </Button>
                <Button variant="primary" size="lg" onClick={beginExam}>
                  Begin Exam
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Exam Phase */}
        {examState.phase === 'active' && currentQuestion && (
          <Card>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Question {examState.currentIndex + 1} of {examState.questions.length}</h3>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {answeredCount} / {examState.questions.length} answered
                </span>
              </div>

              <div className="prose prose-gray dark:prose-invert max-w-none">
                <p className="text-lg">{currentQuestion.question}</p>
              </div>

              <div className="space-y-3">
                {currentQuestion.options.map((option: string, index: number) => (
                  <Button
                    key={index}
                    variant={examState.userAnswers[examState.currentIndex] === index ? 'primary' : 'outline'}
                    className="w-full text-left p-4"
                    onClick={() => handleAnswer(index)}
                    disabled={examState.paused}
                  >
                    <span className="font-medium mr-3">{String.fromCharCode(65 + index)}.</span>
                    {option}
                    {examState.userAnswers[examState.currentIndex] === index && (
                      <svg className="w-5 h-5 ml-auto text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                      </svg>
                    )}
                  </Button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handlePrevious} disabled={examState.currentIndex === 0 || examState.paused}>
                    Previous
                  </Button>
                  <Button variant="outline" onClick={handleNext} disabled={examState.currentIndex === examState.questions.length - 1 || examState.paused}>
                    Next
                  </Button>
                </div>
                <Button variant="primary" onClick={handleSubmitExam} disabled={examState.paused}>
                  Submit Exam
                </Button>
              </div>

              {/* Question Navigator */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Jump to Question</p>
                <div className="flex flex-wrap gap-1">
                  {examState.questions.map((_, i) => (
                    <Button
                      key={i}
                      variant={
                        i === examState.currentIndex ? 'primary' :
                        examState.userAnswers[i] !== undefined ? 'outline' : 'ghost'
                      }
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => handleJumpToQuestion(i)}
                      disabled={examState.paused}
                    >
                      {i + 1}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Review Phase */}
        {examState.phase === 'review' && (
          <Card>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Review Answers</h3>
                <Button variant="outline" onClick={() => setExamState(prev => ({ ...prev, showExplanation: !prev.showExplanation }))}>
                  {examState.showExplanation ? 'Hide Explanations' : 'Show Explanations'}
                </Button>
              </div>

              <div className="space-y-4">
                {examState.questions.map((q, i) => {
                  const userAnswer = examState.userAnswers[i];
                  const correct = userAnswer === q.correctIndex;
                  return (
                    <div key={q.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <p className="font-medium">Q{i + 1}. {q.question}</p>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${correct ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'}`}>
                          {correct ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>
                      <div className="space-y-1 text-sm">
                        {q.options.map((opt: string, idx: number) => (
                          <div key={idx} className={`flex items-center gap-2 ${
                            idx === q.correctIndex ? 'text-green-600 dark:text-green-400' :
                            idx === userAnswer ? 'text-red-600 dark:text-red-400' :
                            'text-gray-600 dark:text-gray-400'
                          }`}>
                            <span className="font-medium w-6">{String.fromCharCode(65 + idx)}.</span>
                            {opt}
                            {idx === q.correctIndex && <span className="ml-auto text-xs">✓</span>}
                            {idx === userAnswer && idx !== q.correctIndex && <span className="ml-auto text-xs">✗ your answer</span>}
                          </div>
                        ))}
                        {examState.showExplanation && q.explanation && (
                          <div className="mt-3 p-3 bg-[var(--accent-light)] dark:bg-[var(--accent-light)] border border-[var(--accent)] dark:border-[var(--accent-dark)] rounded-lg">
                            <p className="text-sm text-[var(--accent-dark)] dark:text-[var(--accent)]"><strong>Explanation:</strong> {q.explanation}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Phase */}
        {examState.phase === 'results' && (
          <Card>
            <CardContent className="text-center space-y-6">
              <div className="w-24 h-24 mx-auto rounded-full flex items-center justify-center
                {examState.subject === 'professional-chinese' ? 'bg-red-100 dark:bg-red-900/30' : 'bg-[var(--accent-light)] dark:bg-[var(--accent-light)]'}">
                <svg className="w-12 h-12 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Exam Complete!</h2>
              <p className="text-gray-600 dark:text-gray-400">
                {subjectNames[examState.subject as keyof typeof subjectNames]} Mock Exam
              </p>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">{examState.questions.filter((_, i) => examState.userAnswers[i] === examState.questions[i].correctIndex).length}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Correct</p>
                </div>
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                  <p className="text-3xl font-bold text-red-600 dark:text-red-400">{examState.questions.filter((_, i) => examState.userAnswers[i] !== undefined && examState.userAnswers[i] !== examState.questions[i].correctIndex).length}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Incorrect</p>
                </div>
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                  <p className="text-3xl font-bold text-[var(--accent)] dark:text-[var(--accent-hover)]">{examState.questions.filter((_, i) => examState.userAnswers[i] === undefined).length}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Unanswered</p>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Button variant="outline" onClick={handleReviewExam}>
                  Review Answers
                </Button>
                <Button variant="primary" onClick={handleCloseResults}>
                  Done
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}