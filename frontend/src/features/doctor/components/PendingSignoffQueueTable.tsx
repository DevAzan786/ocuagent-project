import { queueWaitMinutes } from '../../../domain/clinical';
import React, { useState, useMemo } from 'react';
import { WorklistPatientItem } from '../../worklist/types/worklist';

interface PendingSignoffQueueTableProps {
  patients: WorklistPatientItem[];
  onSelectPatient: (patient: WorklistPatientItem) => void;
  onQuickSignOff?: (patient: WorklistPatientItem) => void;
}

export const PendingSignoffQueueTable: React.FC<PendingSignoffQueueTableProps> = ({
  patients,
  onSelectPatient,
  onQuickSignOff: _onQuickSignOff,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'URGENT' | 'MODERATE' | 'ROUTINE'>('ALL');

  // Filter & sort patients strictly ranked by time (oldest wait time / lowest SLA minutes remaining first)
  const rankedPatients = useMemo(() => {
    const list = patients.filter((p) => {
      // 1. If signed off, don't show in pending queue
      if (p.isClosed) return false;

      // 2. Search query (matches name, disease, biomarker, complaint)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = p.patientName.toLowerCase().includes(q);
        const matchesDisease = p.disease.toLowerCase().includes(q);
        const matchesBiomarker = p.keyBiomarker.toLowerCase().includes(q);
        const matchesAssessment = p.aiAssessment.toLowerCase().includes(q);
        if (!matchesName && !matchesDisease && !matchesBiomarker && !matchesAssessment) {
          return false;
        }
      }

      // 3. Priority filter
      if (priorityFilter !== 'ALL' && p.priority !== priorityFilter) {
        return false;
      }

      return true;
    });

    // Sort ranked by urgency score then SLA minutes remaining (time waiting)
    return list.sort((a, b) => {
      const priorityRank = { URGENT: 1, MODERATE: 2, ROUTINE: 3 };
      const rankDiff = priorityRank[a.priority] - priorityRank[b.priority];
      if (rankDiff !== 0) return rankDiff;
      return queueWaitMinutes(b.queueTime) - queueWaitMinutes(a.queueTime);
    });
  }, [patients, searchQuery, priorityFilter]);

  const urgentCount = patients.filter((p) => !p.isClosed && p.priority === 'URGENT').length;
  const moderateCount = patients.filter((p) => !p.isClosed && p.priority === 'MODERATE').length;
  const routineCount = patients.filter((p) => !p.isClosed && p.priority === 'ROUTINE').length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden flex flex-col">
      {/* 1. Header Toolbar with Filters & Search */}
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">assignment_turned_in</span>
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Pending Signoffs Queue</span>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                {rankedPatients.length} cases
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              Ranked by priority and queue time · Select any case to inspect findings and sign off
            </p>
          </div>
        </div>

        {/* Priority Segmented Filters */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setPriorityFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              priorityFilter === 'ALL'
                ? 'bg-teal-700 text-white shadow-2xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            All ({rankedPatients.length})
          </button>
          <button
            type="button"
            onClick={() => setPriorityFilter('URGENT')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
              priorityFilter === 'URGENT'
                ? 'bg-red-600 text-white shadow-2xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span>Urgent ({urgentCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setPriorityFilter('MODERATE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              priorityFilter === 'MODERATE'
                ? 'bg-amber-600 text-white shadow-2xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Moderate ({moderateCount})
          </button>
          <button
            type="button"
            onClick={() => setPriorityFilter('ROUTINE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              priorityFilter === 'ROUTINE'
                ? 'bg-slate-700 text-white shadow-2xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Routine ({routineCount})
          </button>
        </div>
      </div>

      {/* 2. Search Bar Filter */}
      <div className="px-4 py-2.5 border-b border-slate-100 bg-white flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <span aria-hidden="true" className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search pending signoffs" placeholder="Search patient name, disease, or biomarker..."
            className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
          />
        </div>
        <div className="text-xs text-slate-500 hidden sm:block">
          Click <strong className="text-slate-600 font-semibold">Review &amp; Sign Off</strong> to view diagnostic findings
        </div>
      </div>

      {/* 3. Ranked Patients Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3.5 w-14 text-center">Rank</th>
              <th className="py-2.5 px-4">Patient</th>
              <th className="py-2.5 px-4">Diagnosis &amp; AI Assessment</th>
              <th className="py-2.5 px-3 text-center">Eye</th>
              <th className="py-2.5 px-4">Queued Time</th>
              <th className="py-2.5 px-4">Timing policy</th>
              <th className="py-2.5 px-3 text-center">Priority</th>
              <th className="py-2.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {rankedPatients.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <span aria-hidden="true" className="material-symbols-outlined text-3xl text-slate-300 block mb-1">
                    task_alt
                  </span>
                  No pending cases match the filter. All clinical signoffs up to date!
                </td>
              </tr>
            ) : (
              rankedPatients.map((patient, index) => {
                const isUrgent = patient.priority === 'URGENT';
                const isCriticalSla = patient.slaStatus === 'critical';

                return (
                  <tr
                    key={patient.id}
                    className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                    onClick={() => onSelectPatient(patient)}
                  >
                    {/* Rank Number */}
                    <td className="py-3 px-3.5 text-center font-mono font-bold">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] ${
                          index === 0 && isUrgent
                            ? 'bg-red-100 text-red-700 border border-red-200'
                            : index < 3
                            ? 'bg-teal-50 text-teal-800 border border-teal-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        #{index + 1}
                      </span>
                    </td>

                    {/* Patient Name */}
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-md bg-teal-700 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                          {patient.patientName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .substring(0, 2)}
                        </div>
                        <span className="group-hover:text-teal-800 transition-colors">
                          {patient.patientName}
                        </span>
                      </div>
                    </td>

                    {/* Diagnosis & Key Biomarker */}
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{patient.aiAssessment}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-xs">
                        {patient.keyBiomarker}
                      </div>
                    </td>

                    {/* Eye Laterality */}
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded font-mono font-semibold text-[11px] bg-slate-100 text-slate-700 border border-slate-200">
                        {patient.eye ?? 'OD'}
                      </span>
                    </td>

                    {/* Queued Wait Time */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                        <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-slate-400">
                          schedule
                        </span>
                        <span>{patient.queueTime}</span>
                      </span>
                    </td>

                    {/* Timing policy */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-mono font-bold text-[11px] px-2 py-0.5 rounded-full border ${
                          isCriticalSla
                            ? 'bg-red-50 text-red-700 border-red-200 animate-pulse'
                            : isUrgent
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {patient.slaRemaining}
                      </span>
                    </td>

                    {/* Priority Tier */}
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          patient.priority === 'URGENT'
                            ? 'bg-red-100 text-red-700'
                            : patient.priority === 'MODERATE'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {patient.priority}
                      </span>
                    </td>

                    {/* Action Button */}
                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onSelectPatient(patient)}
                        className="h-8 px-3.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Review &amp; Sign Off</span>
                        <span aria-hidden="true" className="material-symbols-outlined text-[15px]">arrow_forward</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
