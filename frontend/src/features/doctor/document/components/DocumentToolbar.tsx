import React, { useState, useRef, useEffect } from 'react';
import type { EhrPatientRecord } from '../data/ehrPatientData';

interface DocumentToolbarProps {
  mrn: string;
  patientName?: string;
  allPatients?: EhrPatientRecord[];
  onSelectPatient?: (mrn: string) => void;
  onBackToDirectory?: () => void;
  onExportPdf: () => void;
  onShare: () => void;
  onOpenAuditLedger: () => void;
  onSendEhr: () => void;
  ehrSent: boolean;
  onOpenMobileMenu?: () => void;
}

export const DocumentToolbar: React.FC<DocumentToolbarProps> = ({
  mrn,
  patientName,
  allPatients = [],
  onSelectPatient,
  onBackToDirectory,
  onExportPdf,
  onShare,
  onOpenAuditLedger,
  onSendEhr,
  ehrSent,
  onOpenMobileMenu,
}) => {
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [patientDropdownOpen, setPatientDropdownOpen] = useState(false);
  const [patientSearch, setPatientSearch] = useState('');

  const menuRef = useRef<HTMLDivElement>(null);
  const patientDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
      if (patientDropdownRef.current && !patientDropdownRef.current.contains(e.target as Node)) {
        setPatientDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredPatients = allPatients.filter(
    (p) =>
      p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
      p.mrn.toLowerCase().includes(patientSearch.toLowerCase()) ||
      p.diagnosisH1.toLowerCase().includes(patientSearch.toLowerCase())
  );

  return (
    <header className="min-h-14 py-2 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center sticky top-0 z-30 shadow-[0_1px_2px_rgba(15,23,42,0.03)] shrink-0 no-print">
      <div className="flex flex-wrap items-center justify-between gap-3 w-full max-w-[1600px] mx-auto">
        {/* Left: Mobile Sidebar Trigger + Back to Directory + Patient Switcher */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          {onOpenMobileMenu && (
            <button
              onClick={onOpenMobileMenu}
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100 transition-colors"
              aria-label="Open sidebar navigation"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[20px]">menu</span>
            </button>
          )}

          {/* Back to EHR Directory Button / Breadcrumb */}
          {onBackToDirectory ? (
            <button
              onClick={onBackToDirectory}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-teal-800 font-medium py-1 px-1.5 -ml-1 rounded-md hover:bg-slate-100 transition-colors group shrink-0"
              title="Return to EHR Documents Directory"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-slate-400 group-hover:text-teal-700">
                arrow_back
              </span>
              <span className="hidden sm:inline">All Records</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-medium hidden sm:inline">EHR Documents</span>
            </div>
          )}

          <span className="text-slate-300">/</span>

          {/* Interactive Patient Switcher Dropdown */}
          <div className="relative" ref={patientDropdownRef}>
            <button
              type="button"
              onClick={() => setPatientDropdownOpen(!patientDropdownOpen)}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
              title="Switch patient record"
            >
              <span className="font-semibold text-slate-900 truncate max-w-[140px] sm:max-w-[200px]">
                {patientName || 'Consultation Record'}
              </span>
              <span className="font-mono text-slate-500 text-[11px] hidden md:inline">
                ({mrn})
              </span>
              <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-slate-400">
                unfold_more
              </span>
            </button>

            {/* Patient Switcher Popover */}
            {patientDropdownOpen && (
              <div className="absolute left-0 mt-1 w-72 sm:w-80 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 text-xs animate-fadeIn divide-y divide-slate-100">
                {/* Search in Dropdown */}
                <div className="pb-2">
                  <div className="relative">
                    <span aria-hidden="true" className="material-symbols-outlined text-[16px] absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                      search
                    </span>
                    <input
                      type="text"
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      placeholder="Find certified patient record..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-700 focus:bg-white"
                      autoFocus
                    />
                  </div>
                </div>

                {/* Patient Options List */}
                <div className="py-1 max-h-60 overflow-y-auto space-y-0.5">
                  {filteredPatients.map((p) => {
                    const isSelected = p.mrn === mrn;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          if (onSelectPatient) {
                            onSelectPatient(p.mrn);
                          }
                          setPatientDropdownOpen(false);
                        }}
                        className={`w-full text-left p-2 rounded-lg transition-colors flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-teal-50/80 text-teal-900 font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-slate-900 text-xs truncate">
                              {p.name}
                            </span>
                            <span className="font-mono text-[10px] text-slate-500">
                              {p.mrn}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {p.diagnosisH1}
                          </div>
                        </div>

                        {isSelected ? (
                          <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-teal-700 shrink-0">
                            check
                          </span>
                        ) : p.triagePriority === 'URGENT' ? (
                          <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" title="Urgent Triage" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {/* Back to full Directory link */}
                {onBackToDirectory && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPatientDropdownOpen(false);
                        onBackToDirectory();
                      }}
                      className="w-full py-1.5 text-center text-[11px] font-semibold text-teal-700 hover:text-teal-900 hover:bg-teal-50 rounded-lg transition-colors flex items-center justify-center gap-1"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[14px]">grid_view</span>
                      <span>View All Patient Records in Directory</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Signed & certified status chip */}
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/90 text-[11px] font-semibold tracking-wide shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            <span>Signed &amp; certified</span>
          </span>
        </div>

        {/* Right: Primary Export PDF + Share + More Menu */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Share Button */}
          <button
            onClick={onShare}
            type="button"
            className="h-8 inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-medium rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 shadow-2xs transition-colors"
            title="Copy secure consultation link"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-slate-500">share</span>
            <span className="hidden sm:inline">Share</span>
          </button>

          {/* More Menu Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMoreMenuOpen(!moreMenuOpen)}
              type="button"
              className="h-8 inline-flex items-center gap-1 px-2 text-xs font-medium rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 shadow-2xs transition-colors"
              title="More record actions"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[17px] text-slate-500">more_vert</span>
            </button>

            {moreMenuOpen && (
              <div className="absolute right-0 mt-1 w-52 bg-white border border-slate-200 rounded-xl shadow-lg p-1 z-50 text-xs animate-fadeIn divide-y divide-slate-100">
                <div className="p-1 space-y-0.5">
                  <button
                    onClick={() => {
                      setMoreMenuOpen(false);
                      onOpenAuditLedger();
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-teal-700">
                      verified_user
                    </span>
                    <div>
                      <div className="font-medium text-slate-800">Audit Ledger</div>
                      <div className="text-[10px] text-slate-500">Cryptographic chain of custody</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setMoreMenuOpen(false);
                      onSendEhr();
                    }}
                    disabled={ehrSent}
                    className="w-full text-left px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-60 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-slate-500">
                      {ehrSent ? 'check_circle' : 'sync_alt'}
                    </span>
                    <div>
                      <div className="font-medium text-slate-800">
                        {ehrSent ? 'Transmitted to EHR' : 'Send to EHR'}
                      </div>
                      <div className="text-[10px] text-slate-500">HL7 FHIR transmission packet</div>
                    </div>
                  </button>
                </div>

                <div className="p-1">
                  <button
                    onClick={() => {
                      setMoreMenuOpen(false);
                      onExportPdf();
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-slate-600 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors text-[11px]"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-slate-400">print</span>
                    <span>Print A4 Document (Ctrl+P)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary Export PDF Button */}
          <button
            onClick={onExportPdf}
            type="button"
            className="h-8 inline-flex items-center gap-1.5 px-3.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 active:scale-[0.99] rounded-lg shadow-2xs transition-all"
            title="Download or print certified PDF consultation record"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[16px]">file_download</span>
            <span>Export PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
};
