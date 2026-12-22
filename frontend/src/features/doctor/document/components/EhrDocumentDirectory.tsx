import { clinicalService } from '../../../../services/clinicalService';
import React, { useState, useMemo } from 'react';
import type { EhrPatientRecord } from '../data/ehrPatientData';

interface EhrDocumentDirectoryProps {
  onSelectPatient: (mrn: string, autoPrint?: boolean) => void;
  onOpenAuditLedger: (patient: EhrPatientRecord) => void;
}

export const EhrDocumentDirectory: React.FC<EhrDocumentDirectoryProps> = ({
  onSelectPatient,
  onOpenAuditLedger,
}) => {
  const MOCK_EHR_PATIENTS = clinicalService.listDocuments();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'urgent' | 'dr' | 'glaucoma' | 'routine'>('all');

  const filteredPatients = useMemo(() => {
    return MOCK_EHR_PATIENTS.filter((p) => {
      // Search match
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.mrn.toLowerCase().includes(query) ||
        p.cnic.replace(/\s+/g, '').includes(query.replace(/\s+/g, '')) ||
        p.diagnosisH1.toLowerCase().includes(query) ||
        p.diagnosisStaging.toLowerCase().includes(query);

      if (!matchesSearch) return false;

      // Category filter
      if (filterCategory === 'urgent') return p.triagePriority === 'URGENT';
      if (filterCategory === 'dr') return p.diagnosisH1.toLowerCase().includes('npdr') || p.diagnosisH1.toLowerCase().includes('diabetic');
      if (filterCategory === 'glaucoma') return p.diagnosisH1.toLowerCase().includes('glaucoma');
      if (filterCategory === 'routine') return p.triagePriority === 'ROUTINE';

      return true;
    });
  }, [searchQuery, filterCategory]);

  const urgentCount = MOCK_EHR_PATIENTS.filter((p) => p.triagePriority === 'URGENT').length;
  const drCount = MOCK_EHR_PATIENTS.filter((p) => p.diagnosisH1.toLowerCase().includes('npdr') || p.diagnosisH1.toLowerCase().includes('diabetic')).length;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* 1. Header Banner */}
      <div className="py-1 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200/90 text-[11px] font-semibold tracking-wide mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse" />
            <span>Consultation records</span>
          </div>
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
            Consultation Records &amp; Document Archives
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Review consultation records, inspect the audit history, or export an A4 PDF.
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-right">
            <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Signed</div>
            <div className="text-base font-bold text-slate-900 tabular-nums">
              {MOCK_EHR_PATIENTS.length} Records
            </div>
          </div>
        </div>
      </div>

      {/* 2. KPI Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="metric-card">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Consultation Records
          </span>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {MOCK_EHR_PATIENTS.length}
          </div>
          <span className="text-[11px] text-teal-700 font-medium mt-0.5 block flex items-center gap-1">
            <span aria-hidden="true" className="material-symbols-outlined text-[13px]">verified</span>
            Record data
          </span>
        </div>

        <div className="metric-card">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Urgent Triage Packages
          </span>
          <div className="text-2xl font-bold text-rose-700 tabular-nums mt-1">
            {urgentCount}
          </div>
          <span className="text-[11px] text-rose-600 font-medium mt-0.5 block">
            Action within 24 to 72h required
          </span>
        </div>

        <div className="metric-card">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Diabetic Retinopathy
          </span>
          <div className="text-2xl font-bold text-teal-800 tabular-nums mt-1">
            {drCount}
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-0.5 block">
            ETDRS Staged &amp; AI Quantified
          </span>
        </div>

        <div className="metric-card">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            FHIR Transmissions
          </span>
          <div className="text-base font-semibold text-slate-700 tabular-nums mt-1">
            Not connected
          </div>
          <span className="text-[11px] text-slate-600 font-medium mt-0.5 block flex items-center gap-1">
            <span aria-hidden="true" className="material-symbols-outlined text-[13px]">sync_alt</span>
            External transmission unavailable
          </span>
        </div>
      </div>

      {/* 3. Search and Category Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <span aria-hidden="true" className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search clinical documents" placeholder="Search by patient name, MRN, CNIC, or diagnosis..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-700 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                aria-label="Clear document search"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>

          {/* Quick Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
            <button
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterCategory === 'all'
                  ? 'bg-teal-700 text-white font-semibold shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              All Records ({MOCK_EHR_PATIENTS.length})
            </button>
            <button
              onClick={() => setFilterCategory('urgent')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterCategory === 'urgent'
                  ? 'bg-rose-600 text-white font-semibold shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              Urgent Triage ({urgentCount})
            </button>
            <button
              onClick={() => setFilterCategory('dr')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterCategory === 'dr'
                  ? 'bg-teal-700 text-white font-semibold shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              Diabetic Retinopathy ({drCount})
            </button>
            <button
              onClick={() => setFilterCategory('glaucoma')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterCategory === 'glaucoma'
                  ? 'bg-teal-700 text-white font-semibold shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              Glaucoma
            </button>
            <button
              onClick={() => setFilterCategory('routine')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterCategory === 'routine'
                  ? 'bg-teal-700 text-white font-semibold shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              Routine Screening
            </button>
          </div>
        </div>
      </div>

      {/* 4. Patients Records Table / List */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200/80 bg-slate-50/50 flex justify-between items-center text-xs">
          <span className="font-semibold text-slate-700">
            Available Patient Consultation Packages ({filteredPatients.length})
          </span>
          <span className="text-slate-500 text-[11px] font-mono">
            Click "Open Record" to view full document
          </span>
        </div>

        {filteredPatients.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <span aria-hidden="true" className="material-symbols-outlined text-4xl text-slate-300">folder_off</span>
            <div className="text-sm font-semibold text-slate-700">No matching consultation records found</div>
            <p className="text-xs text-slate-500">Try adjusting your search criteria or filter tags.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredPatients.map((patient) => {
              const isUrgent = patient.triagePriority === 'URGENT';
              return (
                <div
                  key={patient.id}
                  className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* Left Column: Patient Demographics & Diagnosis */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    {/* Patient Initials Avatar */}
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${
                        isUrgent
                          ? 'bg-rose-50 border border-rose-200 text-rose-700'
                          : 'bg-teal-50 border border-teal-200 text-teal-800'
                      }`}
                    >
                      {patient.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>

                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {patient.name}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">
                          {patient.age}Y · {patient.gender === 'F' ? 'Female' : 'Male'}
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                          {patient.mrn}
                        </span>

                        {/* Priority Chip */}
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            isUrgent
                              ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {patient.triageLabel}
                        </span>
                      </div>

                      {/* Diagnosis & Staging */}
                      <div className="text-xs font-medium text-slate-800">
                        {patient.diagnosisH1}
                      </div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">
                        {patient.diagnosisStaging}
                      </div>

                      {/* Metadata Row */}
                      <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-[11px] text-slate-500 pt-1">
                        <span className="flex items-center gap-1">
                          <span aria-hidden="true" className="material-symbols-outlined text-[13px]">calendar_today</span>
                          <span>{patient.encounterDate} · {patient.encounterTime}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <span aria-hidden="true" className="material-symbols-outlined text-[13px]">person</span>
                          <span>{patient.attending}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <span aria-hidden="true" className="material-symbols-outlined text-[13px]">badge</span>
                          <span>CNIC: {patient.cnic}</span>
                        </span>
                        <span className="text-emerald-700 font-medium flex items-center gap-1">
                          <span aria-hidden="true" className="material-symbols-outlined text-[13px]">verified</span>
                          <span>Signed &amp; Certified</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0 self-end lg:self-center pt-2 lg:pt-0">
                    {/* Audit Ledger */}
                    <button
                      type="button"
                      onClick={() => onOpenAuditLedger(patient)}
                      className="h-8 px-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
                      title="Inspect Cryptographic Audit Trail"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-teal-700">verified_user</span>
                      <span className="hidden sm:inline">Audit</span>
                    </button>

                    {/* Quick Export PDF */}
                    <button
                      type="button"
                      onClick={() => onSelectPatient(patient.mrn, true)}
                      className="h-8 px-3 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-200 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
                      title="Directly export certified A4 PDF"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-slate-500">file_download</span>
                      <span>Export PDF</span>
                    </button>

                    {/* Primary Open Record Button */}
                    <button
                      type="button"
                      onClick={() => onSelectPatient(patient.mrn)}
                      className="h-8 px-3.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 active:bg-teal-900 rounded-lg shadow-2xs transition-all flex items-center gap-1.5"
                      title="Open full consultation record document viewer"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[15px]">description</span>
                      <span>Open Record</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
