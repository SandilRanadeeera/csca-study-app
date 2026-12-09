'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar, CircularProgress } from '@/components/ui/ProgressBar';
import { Tabs } from '@/components/ui/Tabs';
import { getAllUserProgress, getMockExamResults, getUserProgress, getWeakTopics, UserProgress, MockExamResult } from '@/lib/store';
import { getSyllabus, allSyllabi } from '@/lib/syllabus';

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

// SVG Icon Components
function CalendarIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function DocumentIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

function CheckIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function ChartIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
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

function TargetIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function TrendingUpIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

function StatCard({ title, value, color, icon, subtitle }: { title: string; value: string | number; color: string; icon: React.ReactNode; subtitle?: string }) {
  const colors = {
    accent: 'bg-[var(--accent-light)] dark:bg-[var(--accent-light)] text-[var(--accent-dark)] dark:text-[var(--accent)] border-[var(--accent)] dark:border-[var(--accent-dark)]',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
  };

  return (
    <div className={`p-4 rounded-xl border ${colors[color as keyof typeof colors]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className="p-2 rounded-lg bg-white dark:bg-gray-800">{icon}</div>
      </div>
    </div>
  );
}

function TopicProgressRow({ topic, accuracy, attempts, correct }: { topic: string; accuracy: number; attempts: number; correct: number }) {
  return (
    <div className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-400 flex-shrink-0">
        {accuracy >= 70 ? '✓' : accuracy >= 40 ? '⚠' : '✗'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 dark:text-white truncate">{topic}</p>
        <div className="flex items-center gap-2 mt-1">
          <ProgressBar value={accuracy} className="h-2 flex-1" />
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-16 text-right">{accuracy}%</span>
        </div>
      </div>
      <div className="text-right text-sm text-gray-500 dark:text-gray-400 w-24">
        {correct}/{attempts}
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const router = useRouter();
  const [selectedSubject, setSelectedSubject] = useState<string>('mathematics');
  const [activeTab, setActiveTab] = useState<'overview' | 'topics' | 'exams' | 'trends'>('overview');
  const [allProgress, setAllProgress] = useState<UserProgress[]>([]);
  const [mockResults, setMockResults] = useState<MockExamResult[]>([]);
  const [weakTopics, setWeakTopics] = useState<Array<{ topicId: string; name: string; accuracy: number }>>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydration guard - defer client-side data loading
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Load data after hydration
  useEffect(() => {
    if (!isHydrated) return;
    setAllProgress(getAllUserProgress());
    setMockResults(getMockExamResults());
  }, [isHydrated]);

  // Stable syllabus reference
  const syllabus = useMemo(() => getSyllabus(selectedSubject), [selectedSubject]);
  
  // Stable filtered results
  const subjectMockResults = useMemo(() => 
    mockResults.filter(r => r.subject === selectedSubject).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
  [mockResults, selectedSubject]);

  const subjectProgress = allProgress.find(p => p.subject === selectedSubject);
  
  const overallAccuracy = subjectProgress && subjectProgress.totalAttempted > 0
    ? Math.round((subjectProgress.correctCount / subjectProgress.totalAttempted) * 100)
    : 0;

  // Compute weak topics in useEffect to avoid SSR issues with new Date()
  useEffect(() => {
    if (!isHydrated || !syllabus) return;
    const topicNames = Object.fromEntries(syllabus.modules.flatMap(m => m.topics.map(t => [t.id, t.name])));
    setWeakTopics(getWeakTopics(selectedSubject, topicNames));
  }, [isHydrated, selectedSubject, syllabus, allProgress]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <ChartIcon /> },
    { id: 'topics', label: 'Topics', icon: <DocumentIcon /> },
    { id: 'exams', label: 'Mock Exams', icon: <CalendarIcon /> },
    { id: 'trends', label: 'Trends', icon: <TrendingUpIcon /> },
  ];

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-pulse text-gray-500 dark:text-gray-400">Loading progress...</div>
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
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Progress</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Track your learning journey</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                {Object.entries(subjectNames).map(([id, name]) => (
                  <option key={id} value={id}>{name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Tabs */}
        <Tabs
          activeTab={activeTab}
          onChange={(tabId: string) => setActiveTab(tabId as 'overview' | 'topics' | 'exams' | 'trends')}
          tabs={tabs}
        />

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Overall Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Overall Accuracy"
                value={`${overallAccuracy}%`}
                color={overallAccuracy >= 70 ? 'green' : overallAccuracy >= 40 ? 'yellow' : 'red'}
                icon={<CheckIcon />}
                subtitle={subjectProgress ? `${subjectProgress.correctCount}/${subjectProgress.totalAttempted} correct` : 'No practice yet'}
              />
              <StatCard
                title="Topics Covered"
                value={syllabus ? syllabus.modules.reduce((acc, m) => acc + m.topics.length, 0) : 0}
                color="accent"
                icon={<DocumentIcon />}
                subtitle="Total topics in syllabus"
              />
              <StatCard
                title="Mock Exams"
                value={subjectMockResults.length}
                color="purple"
                icon={<CalendarIcon />}
                subtitle={subjectMockResults.length > 0 ? `Best: ${Math.max(...subjectMockResults.map(r => r.score))}%` : 'Not started'}
              />
              <StatCard
                title="Weak Areas"
                value={weakTopics.filter(t => t.accuracy < 50).length}
                color="red"
                icon={<TargetIcon />}
                subtitle="Topics below 50% accuracy"
              />
            </div>

            {/* Weak Topics Alert */}
            {weakTopics.length > 0 && (
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <TargetIcon className="text-red-500" />
                    Focus Areas
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">Topics that need more practice (based on spaced repetition & mock exams)</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {weakTopics.slice(0, 10).map((wt, i) => (
                      <TopicProgressRow
                        key={wt.topicId}
                        topic={wt.name}
                        accuracy={wt.accuracy}
                        attempts={Math.max(1, Math.round(wt.accuracy / 100 * 10))}
                        correct={Math.round(wt.accuracy / 100 * Math.max(1, Math.round(wt.accuracy / 100 * 10)))}
                      />
                    ))}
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
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Button 
                    variant="primary" 
                    className="h-24 flex flex-col items-center justify-center gap-2"
                    onClick={() => router.push(`/practice/${selectedSubject}`)}
                  >
                    <CheckIcon className="w-8 h-8" />
                    <span>Practice Questions</span>
                  </Button>
                  <Button 
                    variant="primary" 
                    className="h-24 flex flex-col items-center justify-center gap-2"
                    onClick={() => router.push('/flashcards')}
                  >
                    <DocumentIcon className="w-8 h-8" />
                    <span>Flashcards Review</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-24 flex flex-col items-center justify-center gap-2"
                    onClick={() => router.push('/mock-exams')}
                  >
                    <CalendarIcon className="w-8 h-8" />
                    <span>Mock Exam</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Topics Tab */}
        {activeTab === 'topics' && syllabus && (
          <div className="space-y-6">
            {syllabus.modules.map((module) => (
              <Card key={module.id}>
                <CardHeader>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{module.name}</h3>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {module.topics.map((topic) => {
                      const topicProgress = subjectProgress?.topicStats?.[topic.id];
                      const attempts = topicProgress?.attempted ?? 0;
                      const correct = topicProgress?.correct ?? 0;
                      const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;
                      
                      return (
                        <TopicProgressRow
                          key={topic.id}
                          topic={topic.name}
                          accuracy={accuracy}
                          attempts={attempts}
                          correct={correct}
                        />
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Mock Exams Tab */}
        {activeTab === 'exams' && (
          <div className="space-y-6">
            {subjectMockResults.length > 0 ? (
              <div className="space-y-4">
                {subjectMockResults.map((result) => (
                  <Card key={result.id}>
                    <CardContent className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
                            subjectColors[result.subject as keyof typeof subjectColors] === 'blue' ? 'bg-[var(--accent-light)] text-[var(--accent-dark)] dark:bg-[var(--accent-light)] dark:text-[var(--accent)]' :
                            subjectColors[result.subject as keyof typeof subjectColors] === 'green' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                            subjectColors[result.subject as keyof typeof subjectColors] === 'purple' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' :
                            'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                          }`}>
                            {subjectNames[result.subject as keyof typeof subjectNames]}
                          </span>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {new Date(result.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {Math.floor(result.timeSpent / 60)}m {result.timeSpent % 60}s · {result.correctAnswers}/{result.totalQuestions}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${result.score >= 70 ? 'text-green-600 dark:text-green-400' : result.score >= 50 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                            {result.score}%
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Score</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <CalendarIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Mock Exams Yet</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">Take a full-length timed mock exam to see your results here.</p>
                  <Button variant="primary" onClick={() => router.push('/mock-exams')}>
                    Take Mock Exam
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Trends Tab */}
        {activeTab === 'trends' && (
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Accuracy Trend</h2>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-gray-600 dark:text-gray-400">
                  Track your progress over time. This shows your mock exam scores chronologically.
                </p>
                {subjectMockResults.length > 1 ? (
                  <div className="space-y-2">
                    {subjectMockResults.map((result, i) => (
                      <div key={result.id} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <span className="w-8 text-center text-sm font-medium text-gray-500 dark:text-gray-400">#{i + 1}</span>
                        <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded overflow-hidden">
                          <div 
                            className="h-full rounded"
                            style={{ 
                              width: `${result.score}%`,
                              backgroundColor: result.score >= 70 ? '#22c55e' : result.score >= 50 ? '#eab308' : '#ef4444'
                            }}
                          />
                        </div>
                        <span className={`w-16 text-right font-semibold ${result.score >= 70 ? 'text-green-600 dark:text-green-400' : result.score >= 50 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                          {result.score}%
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                    {subjectMockResults.length === 0 
                      ? 'Take at least 2 mock exams to see trends.' 
                      : 'Take another mock exam to see trend comparison.'}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}