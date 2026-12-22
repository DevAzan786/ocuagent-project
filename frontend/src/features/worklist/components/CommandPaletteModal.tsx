import { useDialog } from '../../../components/common/useDialog';
import React, { useState, useEffect, useRef } from 'react';
import { WorklistPatientItem } from '../types/worklist';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  patients: WorklistPatientItem[];
  onSelectPatient: (patient: WorklistPatientItem) => void;
  onSelectFilter: (tab: 'urgent' | 'moderate' | 'normal' | 'all_signoffs') => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  patients,
  onSelectPatient,
  onSelectFilter,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Global keydown for ⌘K / Ctrl+K and Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const dialog = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  const filteredPatients = patients.filter((p) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      p.patientName.toLowerCase().includes(q) ||
      p.mrn.toLowerCase().includes(q) ||
      p.disease.toLowerCase().includes(q) ||
      p.aiAssessment.toLowerCase().includes(q)
    );
  });

  const actions = [
    { id: 'signoffs', label: 'Filter: All Pending Signoffs', icon: 'assignment_turned_in', action: () => onSelectFilter('all_signoffs') },
    { id: 'moderate', label: 'Filter: Moderate Cases (≤ 48h SLA)', icon: 'schedule', action: () => onSelectFilter('moderate') },
    { id: 'normal', label: 'Filter: Normal Follow ups', icon: 'check_circle', action: () => onSelectFilter('normal') },
  ];

  return (
    <div {...dialog} aria-label="Command Palette" className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-start justify-center pt-20 px-4">
      <div
        className="fixed inset-0"
        onClick={onClose}
      />
      <div
        
        
        className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150 z-10"
      >
        {/* Search Input */}
        <div className="p-3.5 border-b border-slate-200 flex items-center gap-2.5">
          <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-slate-400">search</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a patient name, MRN, diagnosis, or filter command..."
            className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          <kbd className="text-[10px] text-slate-400 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded font-mono">
            ESC
          </kbd>
        </div>

        {/* Results list */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-slate-100 text-xs">
          {/* Patients Section */}
          <div className="pb-2">
            <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Patients &amp; Triage Records ({filteredPatients.length})
            </div>
            {filteredPatients.length > 0 ? (
              filteredPatients.slice(0, 5).map((patient, idx) => (
                <button
                  key={patient.id}
                  onClick={() => {
                    onSelectPatient(patient);
                    onClose();
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between transition-colors ${
                    selectedIndex === idx ? 'bg-slate-100 text-slate-900' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-semibold text-[10px] flex items-center justify-center shrink-0">
                      {patient.patientName[0]}
                    </span>
                    <div>
                      <div className="font-semibold text-slate-900">
                        {patient.patientName}{' '}
                        <span className="font-mono text-slate-500 font-normal">({patient.mrn})</span>
                      </div>
                      <div className="text-[11px] text-slate-500">{patient.aiAssessment}</div>
                    </div>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      patient.priority === 'URGENT'
                        ? 'bg-rose-100 text-rose-700'
                        : patient.priority === 'MODERATE'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {patient.priority}
                  </span>
                </button>
              ))
            ) : (
              <div className="px-3 py-3 text-slate-500 text-center">No patients found</div>
            )}
          </div>

          {/* Quick Filter Actions */}
          <div className="pt-2">
            <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Queue Navigation
            </div>
            {actions.map((act) => (
              <button
                key={act.id}
                onClick={() => {
                  act.action();
                  onClose();
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[17px] text-slate-400">{act.icon}</span>
                <span className="font-medium">{act.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 px-3">
          <span>Navigate with mouse or arrow keys</span>
          <span>Press Enter to select</span>
        </div>
      </div>
    </div>
  );
};
