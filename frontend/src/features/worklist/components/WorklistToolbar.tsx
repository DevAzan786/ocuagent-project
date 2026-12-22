import React from 'react';

interface WorklistToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedDisease: string;
  onDiseaseChange: (disease: string) => void;
  selectedEye: string;
  onEyeChange: (eye: string) => void;
  selectedSlaStatus: string;
  onSlaStatusChange: (status: string) => void;
  rapidProgressionOnly: boolean;
  onToggleRapidProgression: () => void;
  onExport: () => void;
  onClearAllFilters: () => void;
  onOpenCommandPalette?: () => void;
}

export const WorklistToolbar: React.FC<WorklistToolbarProps> = ({
  searchQuery,
  onSearchChange,
  selectedDisease,
  onDiseaseChange,
  selectedEye,
  onEyeChange,
  selectedSlaStatus,
  onSlaStatusChange,
  rapidProgressionOnly,
  onToggleRapidProgression,
  onExport,
  onClearAllFilters,
  onOpenCommandPalette,
}) => {
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedDisease !== 'All Diseases' ||
    selectedEye !== 'All Eyes' ||
    selectedSlaStatus !== 'All SLA Status' ||
    rapidProgressionOnly;

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {/* Primary Unified Toolbar Row */}
      <div className="py-1 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left Side: Search + Dropdown Filters + Rapid Risk */}
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          {/* Search Input with ⌘K Badge */}
          <div className="relative w-full sm:w-64 md:w-72">
            <span aria-hidden="true" className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">
              search
            </span>
            <input
              type="search" aria-label="Search worklist"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search patient, MRN, complaint..."
              className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg text-xs pl-8 pr-14 text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 focus:border-teal-700 transition-colors"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchQuery ? (
                <button
                  onClick={() => onSearchChange('')}
                  className="text-slate-400 hover:text-slate-600 p-0.5"
                  title="Clear search"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-[14px]">cancel</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] font-mono font-medium text-slate-600 hover:text-slate-800"
                  title="Quick Command Palette (⌘K / Ctrl+K)"
                >
                  ⌘K
                </button>
              )}
            </div>
          </div>

          {/* Disease Filter Dropdown */}
          <div className="relative">
            <select
              aria-label="Disease" value={selectedDisease}
              onChange={(e) => onDiseaseChange(e.target.value)}
              className="h-8 appearance-none bg-white border border-slate-200 rounded-lg text-xs font-medium pl-2.5 pr-7 text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-teal-700 cursor-pointer shadow-2xs"
            >
              <option value="All Diseases">All Diseases</option>
              <option value="Diabetic Retinopathy">Diabetic Retinopathy</option>
              <option value="Glaucoma">Glaucoma</option>
              <option value="Retinal Detachment">Retinal Detachment</option>
              <option value="Macular Degeneration">Macular Degeneration</option>
            </select>
            <span aria-hidden="true" className="material-symbols-outlined absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-[16px] text-slate-400">
              expand_more
            </span>
          </div>

          {/* Eye Laterality Dropdown */}
          <div className="relative">
            <select
              aria-label="Eye laterality" value={selectedEye}
              onChange={(e) => onEyeChange(e.target.value)}
              className="h-8 appearance-none bg-white border border-slate-200 rounded-lg text-xs font-medium pl-2.5 pr-7 text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-teal-700 cursor-pointer shadow-2xs"
            >
              <option value="All Eyes">All Eyes</option>
              <option value="OD">OD (Right Eye)</option>
              <option value="OS">OS (Left Eye)</option>
              <option value="OU">OU (Bilateral)</option>
            </select>
            <span aria-hidden="true" className="material-symbols-outlined absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-[16px] text-slate-400">
              expand_more
            </span>
          </div>

          {/* SLA Status Dropdown */}
          <div className="relative">
            <select
              disabled title="Clinical timing policy pending review" aria-label="SLA status" value={selectedSlaStatus}
              onChange={(e) => onSlaStatusChange(e.target.value)}
              className="h-8 appearance-none bg-white border border-slate-200 rounded-lg text-xs font-medium pl-2.5 pr-7 text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-teal-700 cursor-pointer shadow-2xs"
            >
              <option value="All SLA Status">Timing policy pending</option>
            </select>
            <span aria-hidden="true" className="material-symbols-outlined absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-[16px] text-slate-400">
              expand_more
            </span>
          </div>

          {/* Rapid Risk Toggle Chip */}
          <button
            aria-pressed={rapidProgressionOnly} onClick={onToggleRapidProgression}
            className={`h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap inline-flex items-center gap-1.5 shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/50 ${
              rapidProgressionOnly
                ? 'border-rose-300 bg-rose-50 text-rose-700 font-semibold'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                rapidProgressionOnly ? 'bg-rose-600 animate-pulse' : 'bg-slate-400'
              }`}
            />
            <span>Rapid risk</span>
          </button>
        </div>

        {/* Right Side: Export Icon Button with Tooltip */}
        <div className="flex items-center gap-2 ml-auto">
          <div className="relative group">
            <button
              onClick={onExport}
              className="h-8 w-8 flex items-center justify-center bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 rounded-lg transition-colors shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700/50"
              aria-label="Export to CSV or HL7"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">download</span>
            </button>
            <div className="absolute right-0 top-full mt-1.5 hidden group-hover:flex items-center pointer-events-none z-30">
              <span className="bg-slate-900 text-white text-[11px] font-medium px-2 py-1 rounded shadow-md whitespace-nowrap">
                Export worklist (CSV / HL7)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dismissible Active Filter Chips Row */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 px-1 text-xs">
          <span className="text-[11px] font-medium text-slate-500">Active filters:</span>

          {searchQuery.trim() && (
            <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md text-[11px] font-medium">
              <span>Query: &ldquo;{searchQuery}&rdquo;</span>
              <button
                onClick={() => onSearchChange('')}
                className="text-slate-400 hover:text-slate-700"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[13px] leading-none">close</span>
              </button>
            </span>
          )}

          {selectedDisease !== 'All Diseases' && (
            <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md text-[11px] font-medium">
              <span>{selectedDisease}</span>
              <button
                onClick={() => onDiseaseChange('All Diseases')}
                className="text-slate-400 hover:text-slate-700"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[13px] leading-none">close</span>
              </button>
            </span>
          )}

          {selectedEye !== 'All Eyes' && (
            <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md text-[11px] font-medium">
              <span>Eye: {selectedEye}</span>
              <button
                onClick={() => onEyeChange('All Eyes')}
                className="text-slate-400 hover:text-slate-700"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[13px] leading-none">close</span>
              </button>
            </span>
          )}

          {selectedSlaStatus !== 'All SLA Status' && (
            <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md text-[11px] font-medium">
              <span>SLA: {selectedSlaStatus}</span>
              <button
                onClick={() => onSlaStatusChange('All SLA Status')}
                className="text-slate-400 hover:text-slate-700"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[13px] leading-none">close</span>
              </button>
            </span>
          )}

          {rapidProgressionOnly && (
            <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-md text-[11px] font-medium">
              <span>Rapid risk only</span>
              <button
                aria-pressed={rapidProgressionOnly} onClick={onToggleRapidProgression}
                className="text-rose-400 hover:text-rose-700"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[13px] leading-none">close</span>
              </button>
            </span>
          )}

          <button
            onClick={onClearAllFilters}
            className="text-[11px] font-medium text-teal-700 hover:text-teal-900 underline ml-1"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
};
