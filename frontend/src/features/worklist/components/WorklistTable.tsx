import React, { useState, useEffect } from 'react';
import { WorklistPatientItem } from '../types/worklist';

interface WorklistTableProps {
  patients: WorklistPatientItem[];
  selectedPatientIds: string[];
  onToggleSelectPatient: (patientId: string) => void;
  onToggleSelectAll: () => void;
  onRowClick: (patient: WorklistPatientItem) => void;
  onReviewScanReport: (patient: WorklistPatientItem) => void;
  onReviewCase: (patient: WorklistPatientItem) => void;
  currentPage: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  onActionMenuClick?: (patient: WorklistPatientItem, action: string) => void;
  isLoading?: boolean;
}

export const WorklistTable: React.FC<WorklistTableProps> = ({
  patients,
  selectedPatientIds,
  onToggleSelectPatient,
  onToggleSelectAll,
  onRowClick,
  onReviewScanReport,
  onReviewCase,
  currentPage,
  totalItems,
  onPageChange,
  pageSize = 10,
  onPageSizeChange,
  onActionMenuClick,
  isLoading = false,
}) => {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [keyboardFocusedIndex, setKeyboardFocusedIndex] = useState<number>(-1);
  const pageCount = Math.max(1, Math.ceil(patients.length / pageSize));
  const safePage = Math.min(currentPage, pageCount);
  const pageStart = (safePage - 1) * pageSize;
  const visiblePatients = patients.slice(pageStart, pageStart + pageSize);

  const allSelected =
    patients.length > 0 && patients.every((p) => selectedPatientIds.includes(p.id));
  const someSelected =
    patients.some((p) => selectedPatientIds.includes(p.id)) && !allSelected;

  useEffect(() => {
    setKeyboardFocusedIndex(-1);
    setActiveMenuId(null);
  }, [patients, safePage, pageSize]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden flex flex-col">
      <div className="overflow-x-auto custom-scroll" role="region" aria-label="Clinical worklist table" tabIndex={0}>
        <table className="w-full min-w-[1035px] table-fixed text-left border-collapse">
          {/* Sticky Header */}
          <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs z-10 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider select-none">
            <tr>
              {/* Checkbox column (40px) */}
              <th className="w-10 py-3 pl-3 pr-2 text-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(input) => {
                    if (input) input.indeterminate = someSelected;
                  }}
                  onChange={onToggleSelectAll}
                  aria-label="Select all patients in worklist"
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-700/40 cursor-pointer h-3.5 w-3.5"
                />
              </th>

              {/* Patient column (230px) */}
              <th className="w-[195px] py-3 px-3">Patient</th>

              {/* Complaint column (200px) */}
              <th className="w-[165px] py-3 px-3">Complaint</th>

              {/* AI Assessment column (190px) */}
              <th className="w-[180px] py-3 px-3">AI Assessment</th>

              {/* Key Finding column (240px) */}
              <th className="w-[200px] py-3 px-3">Key Finding</th>

              {/* SLA column (130px) */}
              <th className="w-[120px] py-3 px-3">SLA Status</th>

              {/* Actions column (110px) */}
              <th className="w-[135px] py-3 px-3 text-right pr-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs">
            {isLoading ? (
              // Loading Skeleton Rows
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`skeleton-${idx}`} className="animate-pulse">
                  <td className="py-3 pl-3 pr-2 text-center">
                    <div className="w-3.5 h-3.5 bg-slate-200 rounded mx-auto" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-3.5 bg-slate-200 rounded w-28 mb-1.5" />
                    <div className="h-2.5 bg-slate-100 rounded w-20" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-3 bg-slate-100 rounded w-36" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-3 bg-slate-200 rounded w-28 mb-1" />
                    <div className="h-2 bg-slate-100 rounded w-16" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-3 bg-slate-100 rounded w-36" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-4 bg-slate-100 rounded w-20" />
                  </td>
                  <td className="py-3 px-3 text-right pr-4">
                    <div className="h-7 bg-slate-200 rounded w-16 ml-auto" />
                  </td>
                </tr>
              ))
            ) : patients.length > 0 ? (
              visiblePatients.map((patient, index) => {
                const isUrgent = patient.priority === 'URGENT';
                const isModerate = patient.priority === 'MODERATE';
                const isSelected = selectedPatientIds.includes(patient.id);
                const isMenuOpen = activeMenuId === patient.id;
                const isKeyboardFocused = keyboardFocusedIndex === index;

                // Left border accent & small severity dot
                const borderAccent = isUrgent
                  ? 'border-l-[3px] border-l-rose-500'
                  : isModerate
                  ? 'border-l-[3px] border-l-amber-500'
                  : 'border-l-[3px] border-l-emerald-500';

                const dotColor = isUrgent
                  ? 'bg-rose-500'
                  : isModerate
                  ? 'bg-amber-500'
                  : 'bg-emerald-500';

                const initials = patient.patientName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                // SLA pill state
                let slaBadgeBg = 'bg-slate-100 text-slate-700 border-slate-200';
                if (patient.slaStatus === 'critical') {
                  slaBadgeBg = 'bg-rose-50 text-rose-700 border-rose-200 font-semibold';
                } else if (patient.slaStatus === 'warning') {
                  slaBadgeBg = 'bg-amber-50 text-amber-700 border-amber-200 font-semibold';
                } else if (patient.slaStatus === 'ontrack' || patient.slaStatus === 'ok') {
                  slaBadgeBg = 'bg-emerald-50 text-emerald-800 border-emerald-200 font-medium';
                }

                return (
                  <tr
                    key={patient.id}
                    tabIndex={0}
                    aria-label={`Preview ${patient.patientName}, ${patient.mrn}, ${patient.priority}`}
                    onFocus={() => setKeyboardFocusedIndex(index)}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onRowClick(patient);
                      }
                      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        const next = e.key === 'ArrowDown' ? e.currentTarget.nextElementSibling : e.currentTarget.previousElementSibling;
                        (next as HTMLElement | null)?.focus();
                      }
                    }}
                    onClick={() => onRowClick(patient)}
                    className={`transition-colors duration-150 cursor-pointer group ${borderAccent} ${
                      isSelected
                        ? 'bg-teal-50/50 hover:bg-teal-50/80'
                        : isKeyboardFocused
                        ? 'bg-slate-100/80 hover:bg-slate-100'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    {/* 1. Checkbox */}
                    <td
                      className="py-2.5 pl-3 pr-2 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelectPatient(patient.id)}
                        aria-label={`Select patient ${patient.patientName}`}
                        className="rounded border-slate-300 text-teal-700 focus:ring-teal-700/40 cursor-pointer h-3.5 w-3.5"
                      />
                    </td>

                    {/* 2. Patient (Avatar, Name, Age/Sex, MRN in mono) */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {/* Avatar initials with severity dot indicator */}
                        <div className="relative shrink-0">
                          <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-[11px] flex items-center justify-center">
                            {initials}
                          </div>
                          <span
                            className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-white ${dotColor}`}
                            title={`Priority: ${patient.priority}`}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-slate-900 text-xs truncate">
                            {patient.patientName}
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5 font-mono">
                            {patient.age}y·{patient.gender} · {patient.mrn}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* 3. Presenting Complaint (1-line clamp) */}
                    <td className="py-2.5 px-3">
                      <div
                        className="text-slate-600 text-xs leading-relaxed"
                        title={patient.presentingComplaint}
                      >
                        {patient.presentingComplaint}
                      </div>
                    </td>

                    {/* 4. AI Assessment (Diagnosis name + compact confidence bar/numeral) */}
                    <td className="py-2.5 px-3">
                      <div className="min-w-0">
                        <div
                          className="font-medium text-slate-800 text-xs leading-relaxed"
                          title={patient.aiAssessment}
                        >
                          {patient.aiAssessment}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="w-14 bg-slate-100 rounded-full h-1 overflow-hidden shrink-0">
                            <div
                              className={`h-full rounded-full ${
                                patient.aiConfidence >= 90
                                  ? 'bg-emerald-600'
                                  : patient.aiConfidence >= 80
                                  ? 'bg-teal-600'
                                  : 'bg-amber-500'
                              }`}
                              style={{ width: `${patient.aiConfidence}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono tabular-nums text-slate-500 font-medium">
                            {patient.aiConfidence}%
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* 5. Key Finding (Laterality chip + Fundus Thumbnail + Finding text) */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {/* Eye laterality chip */}
                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded text-[10px] font-mono font-semibold shrink-0">
                          {patient.eye || 'OD'}
                        </span>

                        {/* Fundus thumbnail */}
                        <div className="w-8 h-8 rounded-md overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
                          <img
                            src={patient.thumbnailUrl || '/images/cases/case_dr_od.jpg'}
                            alt={`Fundus scan ${patient.eye || 'OD'}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/images/hero-fundus.jpg';
                            }}
                          />
                        </div>

                        {/* Finding text with tooltip */}
                        <span
                          className="text-slate-700 text-xs leading-relaxed flex-1"
                          title={patient.keyBiomarker}
                        >
                          {patient.keyBiomarker}
                        </span>
                      </div>
                    </td>

                    {/* 6. SLA Status (Countdown pill) */}
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-mono tabular-nums whitespace-nowrap ${slaBadgeBg}`}
                      >
                        {patient.slaStatus === 'critical' && (
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                        )}
                        <span>{patient.slaRemaining}</span>
                      </span>
                    </td>

                    {/* 7. Actions (Review button + Kebab menu) */}
                    <td
                      className="py-2.5 px-3 text-right pr-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() =>
                            isUrgent
                              ? onReviewScanReport(patient)
                              : onReviewCase(patient)
                          }
                          className="h-7 px-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-md text-xs font-medium transition-colors shadow-2xs whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                          Review
                        </button>

                        <div className="relative">
                          <button
                            onClick={() =>
                              setActiveMenuId(isMenuOpen ? null : patient.id)
                            }
                            className="p-1 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition-colors"
                            title="More options"
                            aria-label={`Actions for ${patient.patientName}`}
                            aria-expanded={isMenuOpen}
                          >
                            <span aria-hidden="true" className="material-symbols-outlined text-[17px]">
                              more_vert
                            </span>
                          </button>

                          {isMenuOpen && (
                            <div
                              className="absolute right-0 bottom-7 w-44 bg-white border border-slate-200 rounded-lg shadow-lg p-1 z-30 text-xs text-left text-slate-700"
                              onKeyDown={(e) => { if (e.key === 'Escape') { setActiveMenuId(null); (e.currentTarget.previousElementSibling as HTMLElement)?.focus(); } }}
                              onClick={() => setActiveMenuId(null)}
                            >
                              <button
                                onClick={() =>
                                  onActionMenuClick?.(patient, 'longitudinal')
                                }
                                className="w-full text-left px-2.5 py-1.5 hover:bg-slate-50 rounded flex items-center gap-2"
                              >
                                <span aria-hidden="true" className="material-symbols-outlined text-sm text-slate-400">
                                  history
                                </span>
                                <span>Longitudinal Scans</span>
                              </button>
                              <button
                                onClick={() =>
                                  onActionMenuClick?.(patient, 'fast_track')
                                }
                                className="w-full text-left px-2.5 py-1.5 hover:bg-slate-50 rounded flex items-center gap-2"
                              >
                                <span aria-hidden="true" className="material-symbols-outlined text-sm text-amber-500">
                                  bolt
                                </span>
                                <span>Fast Track Triage</span>
                              </button>
                              <button
                                onClick={() =>
                                  onActionMenuClick?.(patient, 'reassign')
                                }
                                className="w-full text-left px-2.5 py-1.5 text-slate-600 hover:bg-slate-50 rounded flex items-center gap-2"
                              >
                                <span aria-hidden="true" className="material-symbols-outlined text-sm text-slate-400">
                                  person_add
                                </span>
                                <span>Reassign Specialist</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              // Friendly Empty State
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-500">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 mx-auto mb-3">
                    <span aria-hidden="true" className="material-symbols-outlined text-2xl">search_off</span>
                  </div>
                  <p className="font-semibold text-slate-800 text-sm">
                    No matching triage patients
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Try clearing active filters, adjusting the search query, or switching urgency tabs.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Compact Pagination Bar */}
      <div className="px-3.5 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Showing <strong className="text-slate-900 font-mono tabular-nums">{patients.length ? pageStart + 1 : 0}–{pageStart + visiblePatients.length}</strong> of{' '}
            <strong className="text-slate-900 font-mono tabular-nums">{patients.length}</strong> matching cases ({totalItems} total)
          </span>
          <span className="text-slate-300">·</span>
          <span className="text-[11px] text-slate-500">Keyboard: ↑/↓ navigate · Enter preview</span>
        </div>

        <div className="flex items-center gap-3 select-none">
          {/* Rows per page selector */}
          {onPageSizeChange && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="hidden sm:inline text-[11px]">Rows:</span>
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="h-7 bg-white border border-slate-200 rounded px-1.5 text-xs text-slate-700 cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-700"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          )}

          {/* Compact Page Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              className="h-7 px-2 rounded border border-slate-200 bg-white text-slate-700 disabled:opacity-35 hover:bg-slate-50 transition-colors shadow-2xs font-medium flex items-center gap-0.5"
              aria-label="Previous page"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">chevron_left</span>
              <span className="text-[11px] hidden sm:inline">Prev</span>
            </button>

            <span className="px-2 text-xs font-mono tabular-nums text-slate-700 font-medium">
              {safePage} / {pageCount}
            </span>

            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={safePage >= pageCount}
              className="h-7 px-2 rounded border border-slate-200 bg-white text-slate-700 disabled:opacity-35 hover:bg-slate-50 transition-colors shadow-2xs font-medium flex items-center gap-0.5"
              aria-label="Next page"
            >
              <span className="text-[11px] hidden sm:inline">Next</span>
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
