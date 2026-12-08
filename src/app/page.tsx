'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar, CircularProgress } from '@/components/ui/ProgressBar';
import { Tabs } from '@/components/ui/Tabs';
import { getAllUserProgress, getMockExamResults, getSettings, getStudyGoal, getDueFlashcards } from '@/lib/store';
import { allSyllabi } from '@/lib/syllabus';

const subjectColors = {
  mathematics: 'blue',
  physics: 'green',
  chemistry: 'purple',
  'professional-chinese': 'red',
} as const;

const subjectIcons = {
  mathematics: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  physics: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  chemistry: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  ),
  'professional-chinese': (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  ),
};

const subjectNames = {
  mathematics: 'Mathematics',
  physics: 'Physics',
  chemistry: 'Chemistry',
  'professional-chinese': 'Professional Chinese',
};

export default function HomePage() {
  const [progress, setProgress] = useState<Record<string, { attempted: number; correct: number; accuracy: number }>>({});
  const [mockResults, setMockResults] = useState<any[]>([]);
  const [studyGoal, setStudyGoal] = useState<any>(null);
  const [dueFlashcards, setDueFlashcards] = useState(0);
  const [settings, setSettings] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isHydrated, setIsHydrated] = useState(false);

  // Stable reference to syllabi
  const syllabi = useMemo(() => allSyllabi, []);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    // Load all data
    const userProgress = getAllUserProgress();
    const progressMap: Record<string, { attempted: number; correct: number; accuracy: number }> = {};
    userProgress.forEach(p => {
      progressMap[p.subject] = {
        attempted: p.totalAttempted,
        correct: p.correctCount,
        accuracy: p.totalAttempted > 0 ? Math.round((p.correctCount / p.totalAttempted) * 100) : 0,
      };
    });
    setProgress(progressMap);
    setMockResults(getMockExamResults().slice(0, 5));
    setStudyGoal(getStudyGoal());
    setDueFlashcards(getDueFlashcards().length);
    setSettings(getSettings());
  }, [isHydrated]);

  const getSubjectProgress = (subject: string) => {
    return progress[subject] || { attempted: 0, correct: 0, accuracy: 0 };
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'practice', label: 'Practice' },
    { id: 'mock-exams', label: 'Mock Exams' },
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'progress', label: 'Progress' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">CSCA Study</h1>
            </div>
            
            <div className="flex items-center gap-4">
              {studyGoal && (
                <div className="hidden sm:block bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-lg text-sm font-medium">
                  Exam: {new Date(studyGoal.targetDate).toLocaleDateString()}
                </div>
              )}
              <Link href="/settings">
                <Button variant="ghost" size="sm" aria-label="Settings">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="mb-8" />

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {syllabi.map((syllabus) => {
                const subject = syllabus.subject;
                const p = getSubjectProgress(subject);
                const color = subjectColors[subject];
                return (
                  <Link key={subject} href={`/practice/${subject}`} className="block">
                    <Card className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                              <span className={`text-${color}-600 dark:text-${color}-400`}>{subjectIcons[subject]}</span>
                              {subjectNames[subject]}
                            </div>
                            <CircularProgress value={p.accuracy} size={60} strokeWidth={6} color={color as any} showValue />
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{p.attempted}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Questions attempted</p>
                          </div>
                        </div>
                        <ProgressBar value={p.accuracy} color={color as any} size="sm" className="mt-4" showLabel />
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{p.correct} correct out of {p.attempted}</p>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>

            {/* Study Goal / Upcoming Exam */}
            {(studyGoal || dueFlashcards > 0) && (
              <Card>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {studyGoal && (
                      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                        <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Upcoming Exam
                        </h3>
                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                          {new Date(studyGoal.targetDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                        <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                          {Math.ceil((new Date(studyGoal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days remaining
                        </p>
                        <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                          Subjects: {studyGoal.targetSubjects.map((s: string) => subjectNames[s as keyof typeof subjectNames]).join(', ')}
                        </p>
                      </div>
                    )}
                    {dueFlashcards > 0 && (
                      <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
                        <h3 className="font-semibold text-purple-800 dark:text-purple-200 mb-2 flex items-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                          </svg>
                          Flashcards Due
                        </h3>
                        <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">{dueFlashcards}</p>
                        <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">cards ready for review</p>
                        <Button variant="primary" size="sm" className="mt-3" asChild>
                          <Link href="/flashcards">Review Now</Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Recent Mock Exams */}
            {mockResults.length > 0 && (
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold">Recent Mock Exams</h2>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {mockResults.map((result) => (
                      <div key={result.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                            {subjectIcons[result.subject as keyof typeof subjectIcons]}
                          </div>
                          <div>
                            <p className="font-medium">{subjectNames[result.subject as keyof typeof subjectNames]}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(result.date).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <CircularProgress value={result.score} size={50} strokeWidth={5} color={subjectColors[result.subject as keyof typeof subjectColors] as any} showValue />
                          <span className="text-sm text-gray-500 dark:text-gray-400">{result.correctAnswers}/{result.totalQuestions}</span>
                        </div>
                      </div>
                    ))}
                    <div className="text-center pt-2">
                      <Button variant="outline" asChild>
                        <Link href="/mock-exams">View All Mock Exams</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Quick Actions</h2>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Button variant="outline" className="h-24 flex-col gap-2" asChild>
                    <Link href="/practice">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                      <span>Practice Questions</span>
                    </Link>
                  </Button>
                  <Button variant="outline" className="h-24 flex-col gap-2" asChild>
                    <Link href="/mock-exams">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>Take Mock Exam</span>
                    </Link>
                  </Button>
                  <Button variant="outline" className="h-24 flex-col gap-2" asChild>
                    <Link href="/flashcards">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>Flashcards</span>
                    </Link>
                  </Button>
                  <Button variant="outline" className="h-24 flex-col gap-2" asChild>
                    <Link href="/progress">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <span>View Progress</span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Practice Tab - redirect to practice page */}
        {activeTab === 'practice' && (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Select a subject to start practicing</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-3xl mx-auto">
              {syllabi.map((syllabus) => (
                <Link key={syllabus.subject} href={`/practice/${syllabus.subject}`}>
                  <Card className="cursor-pointer hover:shadow-lg transition-shadow p-6 text-center">
                    <div className={`text-${subjectColors[syllabus.subject as keyof typeof subjectColors]}-600 dark:text-${subjectColors[syllabus.subject as keyof typeof subjectColors]}-400 mb-3`}>
                      {subjectIcons[syllabus.subject]}
                    </div>
                    <h3 className="font-semibold text-lg">{subjectNames[syllabus.subject]}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {syllabus.examFormat.questions} questions • {syllabus.examFormat.minutes} min
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Other tabs - placeholder content */}
        {['mock-exams', 'flashcards', 'progress'].includes(activeTab) && (
          <div className="text-center py-12">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-8">
                <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <h3 className="text-lg font-semibold mb-2">
                  {activeTab === 'mock-exams' && 'Mock Exams'}
                  {activeTab === 'flashcards' && 'Flashcards'}
                  {activeTab === 'progress' && 'Progress Tracking'}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {activeTab === 'mock-exams' && 'Full-length timed practice exams with scoring'}
                  {activeTab === 'flashcards' && 'Spaced repetition flashcards for key concepts'}
                  {activeTab === 'progress' && 'Detailed analytics and weak area identification'}
                </p>
                <Button variant="primary" asChild>
                  <Link href={`/${activeTab}`}>Open {activeTab === 'mock-exams' ? 'Mock Exams' : activeTab === 'flashcards' ? 'Flashcards' : 'Progress'}</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>CSCA Study App - Independent preparation tool for China Scholastic Competency Assessment</p>
          <p className="mt-1">Not affiliated with CSCA.cn or China Scholarship Council. Verify all requirements on official sources.</p>
        </div>
      </footer>
    </div>
  );
}