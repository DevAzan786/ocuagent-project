import React from 'react';

export interface ScheduleToolbarProps {
  currentDateText: string;
  onPrevDay: () => void;
  onNextDay: () => void;
  onToday: () => void;
  viewMode: 'day' | 'week' | 'resource';
  onViewModeChange: (mode: 'day' | 'week' | 'resource') => void;
  selectedFilter: string;
  onFilterChange: (filter: string) => void;
  onAddSlot: () => void;
  counts: {
    all: number;
    completed: number;
    inConsultation: number;
    dilating: number;
    upcoming: number;
    needAttention: number;
    totalBookedSlots?: number;
    totalCapacitySlots?: number;
  };
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  selectedClinic?: string;
  onSelectClinic?: (c: string) => void;
  onOpenMobileMenu?: () => void;
  onOpenCommandPalette?: () => void;
}

export const ScheduleToolbar: React.FC<ScheduleToolbarProps> = ({
  currentDateText,
  onPrevDay,
  onNextDay,
  onToday,
  viewMode,
  onViewModeChange,
  selectedFilter,
  onFilterChange,
  onAddSlot,
  counts,
  searchQuery = '',
  onSearchChange = () => {},
  selectedClinic = 'Eye OPD · Room 3',
  onSelectClinic = () => {},
  onOpenMobileMenu,
  onOpenCommandPalette,
}) => {
  const totalBooked = counts.totalBookedSlots ?? 0;
  const totalCapacity = counts.totalCapacitySlots ?? 0;

  const filterTabs = [
    { id: 'all', label: 'All', count: counts.all, isUrgent: false },
    { id: 'completed', label: 'Completed', count: counts.completed, isUrgent: false },
    { id: 'in_consultation', label: 'In Consultation', count: counts.inConsultation, isUrgent: false },
    { id: 'dilating', label: 'Dilating / Waiting', count: counts.dilating, isUrgent: false },
    { id: 'upcoming', label: 'Upcoming', count: counts.upcoming, isUrgent: false },
    { id: 'need_attention', label: 'Need Attention', count: counts.needAttention, isUrgent: true },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] shrink-0 no-print">
      {/* Tier 1: Unified Header Row (56px) */}
      <div className="border-b border-slate-200">
        <div className="min-h-14 py-2 max-w-[1700px] w-full mx-auto px-4 sm:px-5 lg:px-6 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Mobile Toggle + Title + Date Segmented Controller + Today Button */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 min-w-0">
            {onOpenMobileMenu && (
              <button
                onClick={onOpenMobileMenu}
                className="lg:hidden p-1.5 text-slate-500 hover:text-slate-700 rounded-md hover:bg-slate-100"
                aria-label="Open navigation menu"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[22px]">menu</span>
              </button>
            )}

            <h1 className="text-sm font-bold text-slate-900 tracking-tight shrink-0 select-none">
              Schedule
            </h1>

            <div className="h-4 w-px bg-slate-200 hidden sm:block" />

            {/* Compact Date Segmented Control */}
            <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden shadow-2xs h-8">
              <button
                onClick={onPrevDay}
                className="h-full px-2 hover:bg-slate-50 text-slate-600 transition-colors flex items-center justify-center border-r border-slate-200 cursor-pointer"
                title="Previous Day"
                aria-label="Previous Day"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[17px]">chevron_left</span>
              </button>

              <div className="flex items-center gap-1.5 px-2.5 h-full">
                <span aria-hidden="true" className="material-symbols-outlined text-teal-700 text-[15px]">calendar_today</span>
                <span className="font-semibold text-slate-900 text-xs whitespace-nowrap">
                  {currentDateText}
                </span>
              </div>

              <button
                onClick={onNextDay}
                className="h-full px-2 hover:bg-slate-50 text-slate-600 transition-colors flex items-center justify-center border-l border-slate-200 cursor-pointer"
                title="Next Day"
                aria-label="Next Day"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[17px]">chevron_right</span>
              </button>
            </div>

            <button
              onClick={onToday}
              className="hidden sm:inline-flex h-8 px-2.5 items-center rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Schedule date
            </button>
          </div>

          {/* Center: Search input with ⌘K badge */}
          <div className="relative w-full sm:flex-1 sm:max-w-sm order-last sm:order-none min-w-0">
            <span aria-hidden="true" className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[17px] text-slate-400">
              search
            </span>
            <input
              type="search" aria-label="Search appointments"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search patient, MRN..."
              className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg text-xs pl-8 pr-12 text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 focus:border-teal-700 transition-colors"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchQuery ? (
                <button
                  onClick={() => onSearchChange('')}
                  className="text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[14px]">cancel</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] font-mono font-medium text-slate-600 hover:text-slate-800 cursor-pointer"
                  title="Open command palette (⌘K / Ctrl+K)"
                >
                  ⌘K
                </button>
              )}
            </div>
          </div>

          {/* Right: View Switcher + Clinic Selector + Primary "+ Add slot" Button + Live Badge */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 ml-auto">
            {/* Segmented Day / Week / Resource Switch */}
            <div className="hidden xl:inline-flex h-8 p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs font-medium">
              {(['day', 'week', 'resource'] as const).map((mode) => (
                <button
                  key={mode}
                  disabled={mode !== 'day'} title={mode !== 'day' ? 'This view requires backend scheduling data' : undefined} onClick={() => onViewModeChange(mode)}
                  className={`px-2.5 py-1 rounded-md capitalize transition-all duration-150 cursor-pointer ${
                    viewMode === mode
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode === 'resource' ? 'Resource' : mode}
                </button>
              ))}
            </div>

            {/* Clinic Selector Dropdown */}
            <div className="relative">
              <select disabled title="Clinic filtering is unavailable in the single clinic workspace"
                value={selectedClinic}
                onChange={(e) => onSelectClinic(e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-medium py-1.5 pl-3 pr-7 rounded-lg cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-700 focus:border-teal-700 transition-colors"
                aria-label="Select Clinic"
              >
                <option value="Eye OPD · Room 3">Eye OPD · Room 3</option>
                <option value="Laser Suite B">Laser Suite B</option>
                <option value="Minor OT 1">Minor OT 1</option>
                <option value="All Clinics">All Rooms</option>
              </select>
              <span aria-hidden="true" className="material-symbols-outlined absolute right-1.5 top-1/2 -translate-y-1/2 text-[16px] text-slate-400 pointer-events-none">
                expand_more
              </span>
            </div>

            {/* Primary "+ Add slot" Button */}
            <button
              onClick={onAddSlot}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white text-xs font-semibold transition-all shadow-2xs whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 cursor-pointer"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">add</span>
              <span>Add slot</span>
            </button>


          </div>
        </div>
      </div>

      {/* Tier 2: Sub-toolbar Strip (44px) - Filter Tabs on Left, Slim Capacity Bar on Right */}
      <div className="border-b border-slate-200 bg-slate-50/60">
        <div className="min-h-11 py-1 max-w-[1700px] w-full mx-auto px-4 sm:px-5 lg:px-6 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Underline Filter Tabs */}
          <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar h-full -mb-px min-w-0">
            {filterTabs.map((tab) => {
              const isActive = selectedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onFilterChange(tab.id)}
                  className={`h-full px-2 sm:px-2.5 inline-flex items-center gap-1.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'border-teal-700 text-teal-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono tabular-nums leading-none ${
                      tab.isUrgent && tab.count > 0
                        ? 'bg-rose-100 text-rose-700 font-bold'
                        : isActive
                        ? 'bg-teal-100 text-teal-800 font-semibold'
                        : 'bg-slate-200/70 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Schedule coverage */}
          <div className="flex items-center gap-2.5 shrink-0 text-xs ml-auto">
            <span className="text-[11px] text-slate-500 whitespace-nowrap">
              Booked / listed:{' '}
              <strong className="text-slate-800 font-mono font-semibold">
                {totalBooked}/{totalCapacity} slots
              </strong>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
