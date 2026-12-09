'use client';

import { Button } from './Button';

interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  value?: string; // Alias for activeTab
  items?: TabItem[]; // Alias for tabs
  onChange: (tabId: string) => void;
  className?: string;
  variant?: 'default' | 'pills' | 'underline';
}

export function Tabs({ tabs, activeTab, value, items, onChange, className = '', variant = 'default' }: TabsProps) {
  const currentTab = activeTab ?? value ?? '';
  const allTabs = tabs ?? items ?? [];
  const variants = {
    default: 'border-b border-gray-200 dark:border-gray-700',
    pills: 'gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg',
    underline: 'border-b border-gray-200 dark:border-gray-700',
  };
  
  const tabVariants = {
    default: 'pb-4 border-b-2 font-medium text-sm transition-colors',
    pills: 'px-4 py-2 rounded-md font-medium text-sm transition-all',
    underline: 'pb-4 border-b-2 font-medium text-sm transition-colors',
  };
  
  return (
    <div className={className} role="tablist">
      <div className={`flex flex-wrap gap-1 ${variants[variant]}`}>
        {allTabs.map((tab) => (
          <Button
            key={tab.id}
            variant={
              variant === 'pills'
                ? currentTab === tab.id
                  ? 'primary'
                  : 'ghost'
                : 'ghost'
            }
            size="sm"
            className={`${tabVariants[variant]} ${
              currentTab === tab.id
                ? variant === 'pills'
                  ? 'text-white'
                  : 'text-[var(--accent)] border-[var(--accent)] dark:border-[var(--accent-hover)] dark:text-[var(--accent-hover)]'
                : 'text-gray-500 border-transparent hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
            onClick={() => onChange(tab.id)}
            role="tab"
            aria-selected={currentTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
          >
            {tab.icon && <span className="flex-shrink-0">{tab.icon}</span>}
            {tab.label}
            {tab.badge !== undefined && tab.badge > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 text-xs font-medium bg-[var(--accent-light)] text-[var(--accent-dark)] dark:bg-[var(--accent-light)] dark:text-[var(--accent)] rounded-full">
                {tab.badge}
              </span>
            )}
          </Button>
        ))}
      </div>
    </div>
  );
}