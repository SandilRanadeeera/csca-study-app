'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { getSettings, updateSettings, getStudyGoal, setStudyGoal, Settings, StudyGoal, clearAllData } from '@/lib/store';

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettingsState] = useState<Settings>({
    preferredLanguage: 'english',
    soundEnabled: true,
    darkMode: false,
    dailyGoalMinutes: 30,
  });
  const [studyGoal, setStudyGoalState] = useState<StudyGoal | null>(null);
  const [goalForm, setGoalForm] = useState({
    targetDate: '',
    targetSubjects: [] as string[],
    dailyMinutes: 30,
  });
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydration guard - defer client-side data loading
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Load settings after hydration
  useEffect(() => {
    if (!isHydrated) return;
    setSettingsState(getSettings());
    const goal = getStudyGoal();
    setStudyGoalState(goal);
    if (goal) {
      setGoalForm({
        targetDate: goal.targetDate.split('T')[0],
        targetSubjects: goal.targetSubjects,
        dailyMinutes: goal.dailyMinutes,
      });
    }
  }, [isHydrated]);

  const allSubjects = [
    { id: 'mathematics', name: 'Mathematics' },
    { id: 'physics', name: 'Physics' },
    { id: 'chemistry', name: 'Chemistry' },
    { id: 'professional-chinese', name: 'Professional Chinese' },
  ];

  const handleSettingChange = (key: keyof Settings, value: any) => {
    const updated = updateSettings({ [key]: value });
    setSettingsState(updated);
  };

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const goal: StudyGoal = {
      targetDate: new Date(goalForm.targetDate).toISOString(),
      targetSubjects: goalForm.targetSubjects,
      dailyMinutes: goalForm.dailyMinutes,
    };
    setStudyGoal(goal);
    setStudyGoalState(goal);
    setShowGoalForm(false);
  };

  const handleClearData = () => {
    if (confirmClear) {
      clearAllData();
      setSettingsState(getSettings());
      setStudyGoalState(null);
      setConfirmClear(false);
      alert('All data has been cleared.');
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  const daysUntilExam = studyGoal 
    ? Math.ceil((new Date(studyGoal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-pulse text-gray-500 dark:text-gray-400">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => router.push('/')}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h1>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Appearance */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              Appearance
            </h2>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Dark Mode</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Toggle between light and dark theme</p>
              </div>
              <Button
                variant={settings.darkMode ? 'primary' : 'outline'}
                onClick={() => handleSettingChange('darkMode', !settings.darkMode)}
                className="w-20"
              >
                {settings.darkMode ? 'Dark' : 'Light'}
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Preferred Language</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Interface language (questions remain in English)</p>
              </div>
              <select
                value={settings.preferredLanguage}
                onChange={(e) => handleSettingChange('preferredLanguage', e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="english">English</option>
                <option value="chinese">中文 (Chinese)</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Study Preferences */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              Study Preferences
            </h2>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Sound Effects</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Play sounds for correct/incorrect answers</p>
              </div>
              <Button
                variant={settings.soundEnabled ? 'primary' : 'outline'}
                onClick={() => handleSettingChange('soundEnabled', !settings.soundEnabled)}
                className="w-24"
              >
                {settings.soundEnabled ? 'Enabled' : 'Disabled'}
              </Button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Daily Study Goal: {settings.dailyGoalMinutes} minutes
              </label>
              <input
                type="range"
                min="10"
                max="120"
                step="5"
                value={settings.dailyGoalMinutes}
                onChange={(e) => handleSettingChange('dailyGoalMinutes', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span>10 min</span>
                <span>120 min</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Exam Goal */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Exam Goal
            </h2>
          </CardHeader>
          <CardContent className="space-y-6">
            {studyGoal ? (
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-blue-800 dark:text-blue-200">Target Exam Date</h3>
                      <p className="text-blue-700 dark:text-blue-300 mt-1">
                        {new Date(studyGoal.targetDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                        {daysUntilExam !== null ? (daysUntilExam > 0 ? daysUntilExam : 0) : '?'} days
                      </p>
                      <p className="text-sm text-blue-600 dark:text-blue-400">remaining</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Target Subjects</h4>
                  <div className="flex flex-wrap gap-2">
                    {studyGoal.targetSubjects.map((subjectId) => {
                      const subject = allSubjects.find(s => s.id === subjectId);
                      return (
                        <span key={subjectId} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm">
                          {subject?.name || subjectId}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Daily Goal</h4>
                  <p className="text-gray-600 dark:text-gray-400">{studyGoal.dailyMinutes} minutes per day</p>
                </div>

                <Button variant="outline" onClick={() => setShowGoalForm(true)}>
                  Edit Goal
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="text-lg font-semibold mb-2">No Exam Goal Set</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">Set a target exam date to track your countdown and stay motivated.</p>
                <Button variant="primary" onClick={() => setShowGoalForm(true)}>
                  Set Exam Goal
                </Button>
              </div>
            )}

            {/* Goal Form Modal */}
            {showGoalForm && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                <Card className="w-full max-w-md">
                  <CardHeader>
                    <h3 className="text-lg font-semibold">{studyGoal ? 'Edit Exam Goal' : 'Set Exam Goal'}</h3>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleGoalSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Exam Date
                        </label>
                        <input
                          type="date"
                          value={goalForm.targetDate}
                          onChange={(e) => setGoalForm({ ...goalForm, targetDate: e.target.value })}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Target Subjects
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {allSubjects.map((subject) => (
                            <label key={subject.id} className="flex items-center gap-2 p-2 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                              <input
                                type="checkbox"
                                checked={goalForm.targetSubjects.includes(subject.id)}
                                onChange={(e) => setGoalForm({
                                  ...goalForm,
                                  targetSubjects: e.target.checked
                                    ? [...goalForm.targetSubjects, subject.id]
                                    : goalForm.targetSubjects.filter(s => s !== subject.id)
                                })}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="text-sm">{subject.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Daily Study Goal (minutes)
                        </label>
                        <input
                          type="number"
                          value={goalForm.dailyMinutes}
                          onChange={(e) => setGoalForm({ ...goalForm, dailyMinutes: parseInt(e.target.value) || 30 })}
                          min="10"
                          max="240"
                          step="5"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="flex gap-3 pt-4">
                        <Button variant="outline" type="button" onClick={() => setShowGoalForm(false)} className="flex-1">
                          Cancel
                        </Button>
                        <Button variant="primary" type="submit" className="flex-1">
                          {studyGoal ? 'Update Goal' : 'Set Goal'}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center gap-2 text-red-700 dark:text-red-300">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Data Management
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              All your progress, mock exam results, and flashcard data is stored locally in your browser.
            </p>
            
            <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <div>
                <p className="font-medium text-red-800 dark:text-red-200">Clear All Data</p>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                  This will permanently delete all practice history, mock exam results, flashcard progress, and settings.
                </p>
              </div>
              <Button 
                variant="danger" 
                onClick={handleClearData}
                className={confirmClear ? 'bg-red-600' : ''}
              >
                {confirmClear ? 'Click Again to Confirm' : 'Clear All Data'}
              </Button>
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="font-medium mb-2">Official CSCA Resources</h4>
              <div className="space-y-2 text-sm">
                <a href="https://csca.ai" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  CSCA Official Website (csca.ai) - English
                </a>
                <a href="https://csca.cn" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  CSCA Official Website (csca.cn) - Chinese
                </a>
                <p className="text-gray-500 dark:text-gray-400">
                  Always verify exam dates, registration deadlines, and requirements on official sources.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              About
            </h2>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
            <p>
              <strong>CSCA Study App</strong> - An independent preparation tool for the China Scholastic Competency Assessment.
            </p>
            <p>
              This app provides practice questions, mock exams, flashcards, and progress tracking to help international students prepare for the CSCA exam.
            </p>
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="font-medium">Features:</p>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li>Practice questions aligned with official CSCA syllabus</li>
                <li>Timed mock exams matching official format</li>
                <li>Spaced repetition flashcards (SM-2 algorithm)</li>
                <li>Progress tracking with weak area identification</li>
                <li>Supports Mathematics, Physics, Chemistry, Professional Chinese</li>
              </ul>
            </div>
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="font-medium">Disclaimer:</p>
              <p className="mt-2">
                This app is not affiliated with CSCA.cn, China Scholarship Council, or any official examination body. 
                All questions are created for practice purposes based on publicly available syllabus information. 
                Always verify exam requirements, dates, and registration procedures on official CSCA websites.
              </p>
            </div>
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <p>Built with Next.js 15, React 19, TypeScript, and Tailwind CSS.</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}