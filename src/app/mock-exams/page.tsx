'use client';

import { useState, useEffect, useCallback } from 'react';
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
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);

  // Load past results
  useEffect(() => {
    const allResults = getMockExamResults().slice(0, 20);
    setResults(allResults);
  }, []);

  // Timer effect
  useEffect(() => {
    if (examState.phase === 'active' && !examState.paused && examState.timeRemaining > 0) {
      const interval = setInterval(() => {
        setExamState(prev => {
          if (prev.timeRemaining <= 1) {
            clearInterval(interval);
            return { ...prev, timeRemaining: 0 };
          }
          return { ...prev, timeRemaining: prev.timeRemaining - 1 };
        });
      }, 1000);
      setTimerInterval(interval);
      return () => clearInterval(interval);
    } else if (examState.timeRemaining <= 0 && examState.phase === 'active') {
      // Time's up - auto submit
      handleSubmitExam();
    }
    return () => { if (timerInterval) clearInterval(timerInterval); };
  }, [examState.phase, examState.paused, examState.timeRemaining]);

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
    if (timerInterval) clearInterval(timerInterval);
    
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
      showExplanation: true,
    }));
  };

  const handleReview = () => {
    setExamState(prev => ({ ...prev, phase: 'review', showExplanation: true }));
  };

  const handleNewExam = () => {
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
    setSelectedSubject('mathematics');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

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
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Mock Exams</h1>
            </div>
            
            {/* Timer Display during exam */}
            {examState.phase === 'active' && (
              <div className={`flex items-center gap-3 px-4 py-2 rounded-lg font-mono text-lg ${
                examState.timeRemaining < 300 ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' :
                examState.timeRemaining < 600 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' :
                'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
              }`}>
                {examState.paused ? (
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 3a7 7 0 100 14 7 7 0 000-14zM9 9a1 1 0 000 2h2a1 1 0 100-2H9z" /></svg>
                    PAUSED
                  </span>
                ) : (
                  formatTime(examState.timeRemaining)
                )}
                <Button variant="ghost" size="sm" onClick={handlePause} className="p-1">
                  {examState.paused ? (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V16a1.5 1.5 0 002.3 1.269l9.344-5.945a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 3a7 7 0 100 14 7 7 0 000-14zM9 9a1 1 0 000 2h2a1 1 0 100-2H9z" /></svg>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Setup Phase */}
        {examState.phase === 'setup' && (
          <div className="space-y-8">
            {/* Subject Selection */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Choose Your Subject</h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Select a subject to take a full-length timed mock exam</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {allSyllabi.map((syllabus) => {
                    const subject = syllabus.subject;
                    const syllabusData = getSyllabus(subject);
                    const duration = EXAM_DURATIONS[subject];
                    const qCount = EXAM_QUESTIONS[subject];
                    const pastResults = getMockExamResultsBySubject(subject);
                    const bestScore = pastResults.length > 0 
                      ? Math.max(...pastResults.map(r => r.score)) 
                      : null;
                    
                    return (
                      <Button
                        key={subject}
                        variant={selectedSubject === subject ? 'primary' : 'outline'}
                        className="h-48 flex-col gap-4 p-6"
                        onClick={() => setSelectedSubject(subject)}
                      >
                        <div className={`text-${subjectColors[subject as keyof typeof subjectColors]}-600 dark:text-${subjectColors[subject as keyof typeof subjectColors]}-400`}>
                          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {subject === 'mathematics' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />}
                            {subject === 'physics' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />}
                            {subject === 'chemistry' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />}
                            {subject === 'professional-chinese' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />}
                          </svg>
                        </div>
                        <h3 className="font-semibold text-lg">{subjectNames[subject as keyof typeof subjectNames]}</h3>
                        <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
                          <p>{qCount} questions • {duration / 60} minutes</p>
                          <p>Score range: {syllabusData?.examFormat.scoreRange}</p>
                          {bestScore !== null && (
                            <p className="text-green-600 dark:text-green-400">Best: {bestScore}%</p>
                          )}
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Start Button */}
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8 text-center">
                <Button 
                  variant="primary" 
                  size="lg" 
                  className="w-full py-4 text-lg"
                  onClick={() => startExam(selectedSubject)}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Start Mock Exam
                </Button>
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                  This will start a {EXAM_DURATIONS[selectedSubject] / 60}-minute timed exam with {EXAM_QUESTIONS[selectedSubject]} questions.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Instructions Phase */}
        {examState.phase === 'instructions' && (
          <Card className="max-w-3xl mx-auto">
            <CardHeader>
              <h2 className="text-lg font-semibold">Exam Instructions</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                  {subjectNames[examState.subject as keyof typeof subjectNames]} Mock Exam
                </h3>
                <ul className="text-blue-700 dark:text-blue-300 space-y-1 list-disc list-inside">
                  <li>{EXAM_QUESTIONS[examState.subject]} single-choice questions</li>
                  <li>{EXAM_DURATIONS[examState.subject] / 60} minutes time limit</li>
                  <li>Score: 0-100 (no penalty for wrong answers)</li>
                  <li>No calculator permitted (per official rules)</li>
                  <li>You can pause, skip, and return to questions</li>
                  <li>Submit when finished or auto-submit when time expires</li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium">Tips:</h4>
                <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-1">
                  <li>Answer every question - no penalty for guessing</li>
                  <li>Flag difficult questions and return later</li>
                  <li>Practice mental math - calculators not allowed</li>
                  <li>Manage time: ~75 seconds per question (Math/Physics/Chemistry)</li>
                </ul>
              </div>

              <div className="flex gap-4 pt-4">
                <Button variant="outline" onClick={() => setExamState({ ...examState, phase: 'setup' })}>Back</Button>
                <Button variant="primary" onClick={beginExam} className="flex-1">Begin Exam</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Exam Phase */}
        {examState.phase === 'active' && currentQuestion && (
          <div className="space-y-4">
            {/* Progress & Navigation */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-4">
                    <span className="font-medium">Question {examState.currentIndex + 1} of {examState.questions.length}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {answeredCount}/{examState.questions.length} answered
                    </span>
                  </div>
                  <ProgressBar 
                    value={examState.currentIndex + 1} 
                    max={examState.questions.length} 
                    color={subjectColors[examState.subject as keyof typeof subjectColors] as any}
                    size="sm"
                    className="w-48"
                  />
                </div>
                
                {/* Question Navigator */}
                <div className="flex flex-wrap gap-1">
                  {examState.questions.map((_, i) => {
                    const answered = examState.userAnswers[i] !== undefined;
                    const current = i === examState.currentIndex;
                    return (
                      <Button
                        key={i}
                        variant={
                          current ? 'primary' :
                          answered ? 'secondary' : 'outline'
                        }
                        size="sm"
                        className="w-8 h-8 p-0"
                        onClick={() => handleJumpToQuestion(i)}
                      >
                        {i + 1}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Question */}
            <Card>
              <CardContent className="p-6">
                <div className="prose dark:prose-invert max-w-none mb-6">
                  <p className="text-lg leading-relaxed">{currentQuestion.question}</p>
                </div>

                <div className="space-y-3">
                  {currentQuestion.options.map((option: string, index: number) => {
                    const isSelected = examState.userAnswers[examState.currentIndex] === index;
                    return (
                      <Button
                        key={index}
                        variant={isSelected ? 'primary' : 'outline'}
                        className="w-full text-left p-4 gap-3"
                        onClick={() => handleAnswer(index)}
                      >
                        <span className="flex-shrink-0 w-8 h-8 rounded-full border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center font-medium">
                          {isSelected ? (
                            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" /></svg>
                          ) : (
                            String.fromCharCode(65 + index)
                          )}
                        </span>
                        <span className="flex-1">{option}</span>
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={handlePrevious} disabled={examState.currentIndex === 0}>
                Previous
              </Button>
              <Button variant="outline" onClick={handlePause}>
                {examState.paused ? 'Resume' : 'Pause'}
              </Button>
              <Button 
                variant="primary" 
                onClick={examState.currentIndex === examState.questions.length - 1 ? handleSubmitExam : handleNext}
              >
                {examState.currentIndex === examState.questions.length - 1 ? 'Submit Exam' : 'Next'}
              </Button>
            </div>
          </div>
        )}

        {/* Review Phase */}
        {examState.phase === 'review' && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Review Your Answers</h2>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {examState.questions.map((q, i) => {
                    const userAnswer = examState.userAnswers[i];
                    const correct = userAnswer === q.correctIndex;
                    const answered = userAnswer !== undefined;
                    
                    return (
                      <div key={q.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border">
                        <div className="flex items-start justify-between mb-2">
                          <span className="font-medium">Q{i + 1}</span>
                          <span className={`text-sm px-2 py-1 rounded ${
                            correct ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' :
                            answered ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' :
                            'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                          }`}>
                            {correct ? 'Correct' : answered ? 'Incorrect' : 'Not Answered'}
                          </span>
                        </div>
                        <p className="text-sm mb-3">{q.question}</p>
                        <div className="space-y-1 text-sm">
                          {q.options.map((opt: string, idx: number) => (
                            <div key={idx} className={`flex items-center gap-2 ${
                              idx === q.correctIndex ? 'text-green-700 dark:text-green-300' :
                              idx === userAnswer ? 'text-red-700 dark:text-red-300' :
                              'text-gray-600 dark:text-gray-400'
                            }`}>
                              <span className="w-6 h-6 rounded-full border flex items-center justify-center text-xs font-medium">
                                {idx === q.correctIndex ? (
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" /></svg>
                                ) : idx === userAnswer ? (
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" /></svg>
                                ) : (
                                  String.fromCharCode(65 + idx)
                                )}
                              </span>
                              <span>{opt}</span>
                            </div>
                          ))}
                        </div>
                        {examState.showExplanation && (
                          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                            <p className="text-sm text-blue-700 dark:text-blue-300"><strong>Explanation:</strong> {q.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            <div className="flex gap-4">
              <Button variant="outline" onClick={handleNewExam}>New Exam</Button>
              <Button variant="primary" onClick={() => router.push('/progress')}>View Progress</Button>
            </div>
          </div>
        )}

        {/* Results Phase */}
        {examState.phase === 'results' && (
          <div className="space-y-6">
            <Card>
              <CardContent className="p-8 text-center">
                <h2 className="text-2xl font-bold mb-6">Exam Complete!</h2>
                <CircularProgress 
                  value={examState.questions.length > 0 
                    ? Math.round((Object.values(examState.userAnswers).filter((a, i) => a === examState.questions[i]?.correctIndex).length / examState.questions.length) * 100)
                    : 0
                  } 
                  size={150} 
                  strokeWidth={10} 
                  color={subjectColors[examState.subject as keyof typeof subjectColors] as any}
                  showValue
                  className="mx-auto mb-6"
                />
                <div className="grid grid-cols-3 gap-4 text-center mb-6">
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {Object.values(examState.userAnswers).filter((a, i) => a === examState.questions[i]?.correctIndex).length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Correct</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {examState.questions.length - Object.values(examState.userAnswers).filter((a, i) => a === examState.questions[i]?.correctIndex).length - (examState.questions.length - Object.keys(examState.userAnswers).length)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Incorrect</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {examState.questions.length - Object.keys(examState.userAnswers).length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Unanswered</p>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-400">
                  Time used: {formatTime(EXAM_DURATIONS[examState.subject] - examState.timeRemaining)} of {formatTime(EXAM_DURATIONS[examState.subject])}
                </p>
              </CardContent>
            </Card>

            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => setExamState({ ...examState, phase: 'review' })}>Review Answers</Button>
              <Button variant="primary" onClick={handleNewExam}>New Exam</Button>
              <Button variant="secondary" onClick={() => router.push('/progress')}>View Progress</Button>
            </div>
          </div>
        )}

        {/* Past Results */}
        {examState.phase === 'setup' && results.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <h2 className="text-lg font-semibold">Recent Mock Exams</h2>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                      <th className="pb-2">Date</th>
                      <th className="pb-2">Subject</th>
                      <th className="pb-2">Score</th>
                      <th className="pb-2">Correct</th>
                      <th className="pb-2">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.slice(0, 10).map((result) => (
                      <tr key={result.id} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-3">{new Date(result.date).toLocaleDateString()}</td>
                        <td className="py-3 font-medium">{subjectNames[result.subject as keyof typeof subjectNames]}</td>
                        <td className="py-3">
                          <CircularProgress value={result.score} size={40} strokeWidth={4} color={subjectColors[result.subject as keyof typeof subjectColors] as any} showValue />
                        </td>
                        <td className="py-3">{result.correctAnswers}/{result.totalQuestions}</td>
                        <td className="py-3">{formatTime(result.timeSpent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}