import React from 'react';

export type WorklistTabType = 'urgent' | 'moderate' | 'normal' | 'all_signoffs';

interface UrgencyTabSelectorProps {
  activeTab: WorklistTabType;
  onTabChange: (tab: WorklistTabType) => void;
  urgentCount?: number;
  moderateCount?: number;
  normalCount?: number;
  allSignoffsCount?: number;
  showUrgentTab?: boolean;
}

export const UrgencyTabSelector: React.FC<UrgencyTabSelectorProps> = ({
  activeTab,
  onTabChange,
  urgentCount = 3,
  moderateCount = 4,
  normalCount = 3,
  allSignoffsCount = 10,
  showUrgentTab = false,
}) => {
  const tabs: { id: WorklistTabType; label: string; count: number }[] = showUrgentTab
    ? [
        { id: 'urgent', label: 'Urgent Cases', count: urgentCount },
        { id: 'all_signoffs', label: 'All Pending Signoffs', count: allSignoffsCount },
        { id: 'moderate', label: 'Moderate Cases', count: moderateCount },
        { id: 'normal', label: 'Normal Follow ups', count: normalCount },
      ]
    : [
        { id: 'all_signoffs', label: 'All Pending Signoffs', count: allSignoffsCount },
        { id: 'moderate', label: 'Moderate Cases', count: moderateCount },
        { id: 'normal', label: 'Normal Follow ups', count: normalCount },
      ];

  return (
    <div className="border-b border-slate-200 flex items-center gap-1 overflow-x-auto no-scrollbar">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-2 px-3.5 py-2.5 border-b-2 text-xs transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/50 ${
              isActive
                ? 'border-teal-700 text-teal-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300 font-medium'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono tabular-nums transition-colors ${
                isActive
                  ? 'bg-teal-50 text-teal-800 font-semibold'
                  : 'bg-slate-100 text-slate-600 font-medium'
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
};
