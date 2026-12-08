'use client';

import { useState, useEffect } from 'react';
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

export default function ProgressPage() {
  const router = useRouter();
  const [selectedSubject, setSelectedSubject] = useState<string>('mathematics');
  const [activeTab, setActiveTab] = useState<'overview' | 'topics' | 'exams' | 'trends'>('overview');
  const [allProgress, setAllProgress] = useState<UserProgress[]>([]);
  const [mockResults, setMockResults] = useState<MockExamResult[]>([]);
  const [weakTopics, setWeakTopics] = useState<Array<{ topicId: string; name: string; accuracy: number }>>([]);

  useEffect(() => {
    setAllProgress(getAllUserProgress());
    setMockResults(getMockExamResults());
  }, []);

  const subjectProgress = allProgress.find(p => p.subject === selectedSubject);
  const syllabus = getSyllabus(selectedSubject);
  const subjectMockResults = mockResults.filter(r => r.subject === selectedSubject).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const overallAccuracy = subjectProgress && subjectProgress.totalAttempted > 0
    ? Math.round((subjectProgress.correctCount / subjectProgress.totalAttempted) * 100)
    : 0;

  // Compute weak topics in useEffect to avoid SSR issues with new Date()
  useEffect(() => {
    if (syllabus) {
      const topicNames = Object.fromEntries(syllabus.modules.flatMap(m => m.topics.map(t => [t.id, t.name])));
      setWeakTopics(getWeakTopics(selectedSubject, topicNames));
    } else {
      setWeakTopics([]);
    }
  }, [selectedSubject, syllabus, allProgress]);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'topics', label: 'Topic Breakdown' },
    { id: 'exams', label: 'Mock Exams' },
    { id: 'trends', label: 'Trends' },
  ];

  const getTopicAccuracy = (topicId: string) => {
    const stats = subjectProgress?.topicStats[topicId];
    if (!stats || stats.attempted === 0) return null;
    return Math.round((stats.correct / stats.attempted) * 100);
  };

  const getTopicAttempted = (topicId: string) => {
    return subjectProgress?.topicStats[topicId]?.attempted || 0;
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
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Progress Tracker</h1>
            </div>

            {/* Subject Selector */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Subject:</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {allSyllabi.map(s => (
                  <option key={s.subject} value={s.subject}>{subjectNames[s.subject as keyof typeof subjectNames]}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="mb-8" variant="underline" />

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Overall Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Overall Accuracy</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{overallAccuracy}%</p>
                    </div>
                    <CircularProgress 
                      value={overallAccuracy} 
                      size={60} 
                      strokeWidth={6} 
                      color={subjectColors[selectedSubject as keyof typeof subjectColors] as any}
                      showValue
                    />
                  </div>
                  <ProgressBar value={overallAccuracy} color={subjectColors[selectedSubject as keyof typeof subjectColors] as any} size="sm" className="mt-4" showLabel />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {subjectProgress?.correctCount || 0} / {subjectProgress?.totalAttempted || 0} correct
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Questions Attempted</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{subjectProgress?.totalAttempted || 0}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {subjectProgress?.correctCount || 0} correct, {subjectProgress && subjectProgress.totalAttempted - subjectProgress.correctCount || 0} incorrect
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Mock Exams Taken</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{subjectMockResults.length}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Best: {subjectMockResults.length > 0 ? Math.max(...subjectMockResults.map(r => r.score)) : 0}%
                    {subjectMockResults.length > 0 && ` • Avg: ${Math.round(subjectMockResults.reduce((a, b) => a + b.score, 0) / subjectMockResults.length)}%`}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Weak Topics</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{weakTopics.length}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {weakTopics.length > 0 ? 'Need focused review' : 'All topics strong!'}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Weak Topics Alert */}
            {weakTopics.length > 0 && (
              <Card className="border-yellow-200 dark:border-yellow-800">
                <CardHeader className="bg-yellow-50 dark:bg-yellow-900/20">
                  <h2 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    Topics Needing Review
                  </h2>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {weakTopics.map((topic) => (
                      <Button
                        key={topic.topicId}
                        variant="outline"
                        className="h-24 flex-col gap-2 text-left border-yellow-300 dark:border-yellow-700 hover:border-yellow-400"
                        onClick={() => router.push(`/practice/${selectedSubject}?topic=${topic.topicId}`)}
                      >
                        <span className="font-medium">{topic.name}</span>
                        <ProgressBar value={topic.accuracy} color="yellow" size="sm" showLabel />
                        <p className="text-xs text-yellow-700 dark:text-yellow-300">
                          {getTopicAttempted(topic.topicId)} attempts • {topic.accuracy}% accuracy
                        </p>
                      </Button>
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Button variant="outline" className="h-24 flex-col gap-2" asChild>
                    <Link href={`/practice/${selectedSubject}?mode=weak`}>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                      <span>Practice Weak Topics</span>
                    </Link>
                  </Button>
                  <Button variant="outline" className="h-24 flex-col gap-2" asChild>
                    <Link href={`/practice/${selectedSubject}?mode=mixed`}>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <span>Mixed Practice</span>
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
                      <span>Review Flashcards</span>
                    </Link>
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
                  <h3 className="text-lg font-semibold">{module.name}</h3>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {module.topics.map((topic) => {
                      const accuracy = getTopicAccuracy(topic.id);
                      const attempted = getTopicAttempted(topic.id);
                      const stats = subjectProgress?.topicStats[topic.id];
                      
                      return (
                        <Button
                          key={topic.id}
                          variant={accuracy !== null && accuracy < 70 ? 'outline' : 'ghost'}
                          className={`h-28 flex-col gap-2 text-left ${accuracy !== null && accuracy < 70 ? 'border-red-300 dark:border-red-700' : ''}`}
                          onClick={() => router.push(`/practice/${selectedSubject}?topic=${topic.id}`)}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{topic.name}</span>
                            {accuracy !== null && (
                              <CircularProgress value={accuracy} size={36} strokeWidth={4} color={subjectColors[selectedSubject as keyof typeof subjectColors] as any} showValue />
                            )}
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{topic.description}</p>
                          <div className="flex items-center justify-between">
                            {accuracy !== null ? (
                              <ProgressBar value={accuracy} color={subjectColors[selectedSubject as keyof typeof subjectColors] as any} size="sm" showLabel />
                            ) : (
                              <span className="text-xs text-gray-400 dark:text-gray-500">Not attempted</span>
                            )}
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {attempted} attempts
                            </span>
                          </div>
                        </Button>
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
              <>
                {/* Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-6 text-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Best Score</p>
                      <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">
                        {Math.max(...subjectMockResults.map(r => r.score))}%
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6 text-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Average Score</p>
                      <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                        {Math.round(subjectMockResults.reduce((a, b) => a + b.score, 0) / subjectMockResults.length)}%
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-6 text-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Latest Score</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                        {subjectMockResults[subjectMockResults.length - 1].score}%
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Exam History Table */}
                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-semibold">Exam History</h2>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                            <th className="pb-3">Date</th>
                            <th className="pb-3">Score</th>
                            <th className="pb-3">Correct</th>
                            <th className="pb-3">Time Used</th>
                            <th className="pb-3">Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...subjectMockResults].reverse().map((result) => (
                            <tr key={result.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                              <td className="py-3">{new Date(result.date).toLocaleDateString()}</td>
                              <td className="py-3">
                                <CircularProgress value={result.score} size={40} strokeWidth={4} color={subjectColors[selectedSubject as keyof typeof subjectColors] as any} showValue />
                              </td>
                              <td className="py-3 font-medium">{result.correctAnswers}/{result.totalQuestions}</td>
                              <td className="py-3">
                                {Math.floor(result.timeSpent / 60)}m {result.timeSpent % 60}s
                              </td>
                              <td className="py-3">
                                <Button variant="ghost" size="sm" onClick={() => router.push(`/mock-exams/review/${result.id}`)}>
                                  Review
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="max-w-md mx-auto">
                <CardContent className="p-12 text-center">
                  <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="text-lg font-semibold mb-2">No Mock Exams Yet</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">Take your first mock exam to see your progress here.</p>
                  <Button variant="primary" asChild>
                    <Link href="/mock-exams">Take Mock Exam</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Trends Tab */}
        {activeTab === 'trends' && (
          <div className="space-y-8">
            {/* Accuracy Trend */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Accuracy Trend</h2>
              </CardHeader>
              <CardContent>
                {subjectMockResults.length >= 2 ? (
                  <div className="h-64 flex items-end justify-between gap-2 px-4 py-4">
                    {subjectMockResults.slice(-10).map((result, i) => (
                      <div key={result.id} className="flex-1 flex flex-col items-center">
                        <div 
                          className="w-full bg-blue-500 rounded-t transition-all hover:bg-blue-600"
                          style={{ height: `${result.score}%` }}
                        />
                        <span className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          {new Date(result.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span className="text-xs font-medium text-gray-900 dark:text-white">{result.score}%</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500 dark:text-gray-400">Take at least 2 mock exams to see trends</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Study Streak / Activity */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Study Activity</h2>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatItem 
                    label="Days Active" 
                    value={calculateDaysActive(allProgress)} 
                    icon={<CalendarIcon />}
                    color="blue"
                  />
                  <StatItem 
                    label="Total Questions" 
                    value={allProgress.reduce((a, b) => a + b.totalAttempted, 0)} 
                    icon={<DocumentIcon />}
                    color="green"
                  />
                  <StatItem 
                    label="Correct Answers" 
                    value={allProgress.reduce((a, b) => a + b.correctCount, 0)} 
                    icon={<CheckIcon />}
                    color="purple"
                  />
                  <StatItem 
                    label="Overall Accuracy" 
                    value={
                      (allProgress.reduce((a, b) => a + b.totalAttempted, 0) > 0
                        ? Math.round(allProgress.reduce((a, b) => a + b.correctCount, 0) / allProgress.reduce((a, b) => a + b.totalAttempted, 0) * 100)
                        : 0
                      ) + '%'
                    } 
                    icon={<ChartIcon />}
                    color="red"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Subject Comparison */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Subject Comparison</h2>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allSyllabi.map((syllabus) => {
                    const prog = allProgress.find(p => p.subject === syllabus.subject);
                    const accuracy = prog && prog.totalAttempted > 0
                      ? Math.round((prog.correctCount / prog.totalAttempted) * 100)
                      : 0;
                    const attempted = prog?.totalAttempted || 0;
                    
                    return (
                      <div key={syllabus.subject} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${subjectColors[syllabus.subject as keyof typeof subjectColors] === 'blue' ? 'bg-blue-100 dark:bg-blue-900/30' : subjectColors[syllabus.subject as keyof typeof subjectColors] === 'green' ? 'bg-green-100 dark:bg-green-900/30' : subjectColors[syllabus.subject as keyof typeof subjectColors] === 'purple' ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                          <span className={`text-lg ${subjectColors[syllabus.subject as keyof typeof subjectColors] === 'blue' ? 'text-blue-600 dark:text-blue-400' : subjectColors[syllabus.subject as keyof typeof subjectColors] === 'green' ? 'text-green-600 dark:text-green-400' : subjectColors[syllabus.subject as keyof typeof subjectColors] === 'purple' ? 'text-purple-600 dark:text-purple-400' : 'text-red-600 dark:text-red-400'}`}>
                            {subjectNames[syllabus.subject as keyof typeof subjectNames].charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{subjectNames[syllabus.subject as keyof typeof subjectNames]}</p>
                          <ProgressBar value={accuracy} color={subjectColors[syllabus.subject as keyof typeof subjectColors] as any} size="sm" showLabel />
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900 dark:text-white">{attempted} questions</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{accuracy}% accuracy</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}

function StatItem({ label, value, icon, color }: { label: string; value: number | string; icon: React.ReactNode; color: string }) {
  const colors = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
  };
  
  return (
    <div className={`p-4 rounded-xl border ${colors[color as keyof typeof colors]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">{label}</span>
        <div className="p-2 rounded-lg bg-white dark:bg-gray-800">{icon}</div>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

function calculateDaysActive(progress: any[]): number {
  const dates = new Set<string>();
  progress.forEach(p => {
    // This is a simplified calculation - in reality you'd track daily activity
    const lastUpdated = new Date(p.lastUpdated);
    dates.add(lastUpdated.toDateString());
  });
  return dates.size;
}