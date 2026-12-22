import React from 'react';
import { FindingsTableRow } from '../types/signoff';

interface SynthesizedFindingsTableProps {
  encounterId: string;
  rows: FindingsTableRow[];
}

export const SynthesizedFindingsTable: React.FC<SynthesizedFindingsTableProps> = ({
  encounterId,
  rows,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="material-symbols-outlined text-slate-700 text-[20px]">
            table_chart
          </span>
          <h2 className="text-base font-semibold text-slate-900">
            Synthesized Clinical Findings Summary
          </h2>
        </div>
        <span className="text-xs text-slate-500 font-mono bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
          {encounterId}
        </span>
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <tbody className="divide-y divide-slate-200">
            {rows.map((row, idx) => (
              <tr key={idx} className="bg-white hover:bg-slate-50/60 transition-colors">
                <td className="w-1/3 py-2.5 px-4 font-semibold text-slate-700 border-r border-slate-200 bg-slate-50/80 shrink-0">
                  {row.label}
                </td>
                <td
                  className={`py-2.5 px-4 ${
                    row.isHighlight
                      ? 'text-rose-700 font-semibold bg-rose-50/30'
                      : 'text-slate-800'
                  }`}
                >
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
