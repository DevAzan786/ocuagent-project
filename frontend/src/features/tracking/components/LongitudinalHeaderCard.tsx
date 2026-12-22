import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PatientRosterItem } from '../types/tracking';

interface LongitudinalHeaderCardProps {
  patient: PatientRosterItem;
  onExportTimeline: () => void;
  onStartConsultation: () => void;
  onOpenDeltaModal?: () => void;
  onOpenDossier?: () => void;
}

export const LongitudinalHeaderCard: React.FC<LongitudinalHeaderCardProps> = ({
  patient,
  onExportTimeline,
  onStartConsultation,
  onOpenDeltaModal,
  onOpenDossier,
}) => {
  const navigate = useNavigate();
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = patient.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2);

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-slate-200/90 px-4 sm:px-6 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)] shrink-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: Avatar + Name + Demographics + Condition Subtitle */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center font-bold text-sm shadow-2xs shrink-0 select-none">
            {initials}
          </div>

          <div className="min-w-0">
            {/* Top row: Name · Demographics · Rapid Risk Chip */}
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-none truncate">
                {patient.name}
              </h1>

              <span className="text-xs text-slate-500 font-normal">
                {patient.age}y · {patient.gender}
              </span>

              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200/90 font-semibold tabular-nums">
                {patient.mrn}
              </span>

              {patient.isRapidFlagged && (
                <span className="px-2 py-0.5 bg-rose-50 border border-rose-200/80 text-rose-700 text-[11px] font-semibold rounded-full inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                  <span>Rapid risk</span>
                </span>
              )}
            </div>

            {/* Muted Subtitle line under the name */}
            <p className="text-xs text-slate-500 mt-1 font-normal">
              {patient.condition}
            </p>
          </div>
        </div>

        {/* Right: Primary "New consult" + "More" Menu Dropdown */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          {/* More Actions Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMoreMenuOpen(!moreMenuOpen)}
              className="h-8 px-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 active:bg-slate-100 shadow-2xs transition-colors flex items-center gap-1"
              title="More patient chart actions"
            >
              <span>More</span>
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-slate-400">
                arrow_drop_down
              </span>
            </button>

            {moreMenuOpen && (
              <div className="absolute right-0 mt-1 w-56 bg-white border border-slate-200 rounded-xl shadow-xl p-1 z-50 text-xs animate-fadeIn divide-y divide-slate-100">
                <div className="p-1 space-y-0.5">
                  {onOpenDossier && (
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        onOpenDossier();
                      }}
                      className="w-full text-left px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-teal-700">
                        clinical_notes
                      </span>
                      <span>Patient Dossier</span>
                    </button>
                  )}

                  {onOpenDeltaModal && (
                    <button
                      type="button"
                      onClick={() => {
                        setMoreMenuOpen(false);
                        onOpenDeltaModal();
                      }}
                      className="w-full text-left px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-teal-700">
                        compare
                      </span>
                      <span>Longitudinal Delta Map</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      onExportTimeline();
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-slate-500">
                      file_download
                    </span>
                    <span>Export EHR Timeline</span>
                  </button>
                </div>

                <div className="p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      navigate(`/doctor/document?mrn=${patient.mrn}`);
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-teal-800 hover:bg-teal-50 rounded-lg flex items-center gap-2 transition-colors font-medium text-[11px]"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">
                      description
                    </span>
                    <span>View Consultation Record</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary "New consult" Button */}
          <button
            type="button"
            onClick={onStartConsultation}
            className="h-8 px-3.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 active:scale-[0.99] rounded-lg transition-all shadow-2xs flex items-center gap-1.5 whitespace-nowrap"
            title="Start new clinical consultation session"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[16px]">add_circle</span>
            <span>New consult</span>
          </button>
        </div>
      </div>
    </header>
  );
};
