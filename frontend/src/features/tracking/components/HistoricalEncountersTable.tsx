import React, { useState } from 'react';
import { HistoricalEncounter } from '../types/tracking';

interface HistoricalEncountersTableProps {
  encounters: HistoricalEncounter[];
  onOpenEncounter: (encounter: HistoricalEncounter) => void;
}

export const HistoricalEncountersTable: React.FC<HistoricalEncountersTableProps> = ({
  encounters,
  onOpenEncounter,
}) => {
  const [filterType, setFilterType] = useState('all');

  const filteredEncounters = encounters.filter((enc) => {
    if (filterType === 'all') return true;
    if (filterType === 'dr') return enc.examTitle.toLowerCase().includes('fundus') || enc.findingTitle.toLowerCase().includes('dr');
    if (filterType === 'oct') return enc.examTitle.toLowerCase().includes('oct');
    return true;
  });

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
      {/* Table Card Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900">
            Historical Encounters &amp; Consultations
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chronological record of ophthalmic exams, fundus imaging, and specialist notes
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs text-slate-500 font-medium">Filter:</label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-700 shadow-2xs"
          >
            <option value="all">All Encounters ({encounters.length})</option>
            <option value="dr">Diabetic Retinopathy Screenings</option>
            <option value="oct">OCT / Macular Scans</option>
          </select>
        </div>
      </div>

      {/* Diagnostic Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 tracking-wider whitespace-nowrap">
              <th className="py-3 px-4 w-[12%]">Date</th>
              <th className="py-3 px-4 w-[20%]">Exam</th>
              <th className="py-3 px-4 w-[18%]">Clinician</th>
              <th className="py-3 px-4 w-[30%]">Finding</th>
              <th className="py-3 px-4 w-[10%]">Priority</th>
              <th className="py-3 px-4 text-right w-[10%]">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredEncounters.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No encounters match this filter.
                </td>
              </tr>
            ) : (
              filteredEncounters.map((encounter) => {
                const isUrgent = encounter.priority === 'Urgent';
                const isBaseline = encounter.priority === 'Baseline';

                return (
                  <tr
                    key={encounter.id}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    onClick={() => onOpenEncounter(encounter)}
                  >
                    <td className="py-3.5 px-4 w-[12%] font-medium text-slate-900 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{encounter.date}</div>
                      <div className="text-[11px] font-normal text-slate-500">
                        {encounter.time}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 w-[20%]">
                      <div className="font-semibold text-slate-900 truncate">
                        {encounter.examTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {encounter.examSubtitle}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 w-[18%]">
                      <div className="font-medium text-slate-900 truncate">
                        {encounter.clinicianName}
                      </div>
                      <div className="text-[11px] text-teal-700 font-medium truncate">
                        {encounter.clinicianRole}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 w-[30%]">
                      <div
                        className={`truncate font-semibold ${
                          isUrgent ? 'text-rose-700' : 'text-slate-800'
                        }`}
                      >
                        {encounter.findingTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {encounter.findingDetails}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 w-[10%]">
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold rounded-md inline-flex items-center ${
                          isUrgent
                            ? 'bg-rose-50 border border-rose-200 text-rose-700'
                            : isBaseline
                            ? 'bg-sky-50 border border-sky-200 text-sky-800'
                            : 'bg-slate-100 border border-slate-200 text-slate-700'
                        }`}
                      >
                        {encounter.priority}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right w-[10%] whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenEncounter(encounter);
                        }}
                        className="h-8 px-2.5 py-1 text-xs border border-slate-300 hover:border-slate-400 bg-white rounded-lg text-slate-700 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors shadow-2xs"
                        type="button"
                      >
                        <span aria-hidden="true" className="material-symbols-outlined text-[15px]">visibility</span>
                        <span>Open</span>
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
