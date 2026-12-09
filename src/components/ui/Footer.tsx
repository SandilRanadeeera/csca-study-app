'use client';

import { useState, useEffect } from 'react';

export function Footer() {
  const [year, setYear] = useState(0);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    setYear(new Date().getFullYear());
  }, []);

  if (!isHydrated) {
    return (
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>CSCA Study App - Independent preparation tool for China Scholastic Competency Assessment</p>
          <p className="mt-1">Not affiliated with CSCA.cn or China Scholarship Council. Verify all requirements on official sources.</p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>CSCA Study App - Independent preparation tool for China Scholastic Competency Assessment</p>
        <p className="mt-1">Not affiliated with CSCA.cn or China Scholarship Council. Verify all requirements on official sources.</p>
        <p className="mt-2">&copy; {year} Sandil Ranadeera. All rights reserved.</p>
      </div>
    </footer>
  );
}