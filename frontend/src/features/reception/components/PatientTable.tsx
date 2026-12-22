import React from 'react';
import { useNavigate } from 'react-router-dom';

import { Patient } from '../../../services/demo/receptionSeeds';

interface PatientTableProps {
  patients: Patient[];
  onNewVisit: (patientId: string) => void;
  pendingPatientId?: string;
}

export const PatientTable: React.FC<PatientTableProps> = ({ patients, onNewVisit, pendingPatientId }) => {
  const navigate = useNavigate();

  return (
    <section className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#CBD5E1 #F1F5F9' }}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface border-b border-outline-variant/40 text-on-surface-variant font-label-md text-label-md">
              <th scope="col" className="w-[22%] py-3.5 px-4 font-semibold tracking-tight">Patient</th>
              <th scope="col" className="w-[10%] py-3.5 px-4 font-semibold tracking-tight">Age / Sex</th>
              <th scope="col" className="w-[13%] py-3.5 px-4 font-semibold tracking-tight">Contact</th>
              <th scope="col" className="w-[15%] py-3.5 px-4 font-semibold tracking-tight">Last Visit</th>
              <th scope="col" className="w-[20%] py-3.5 px-4 font-semibold tracking-tight">Primary Condition</th>
              <th scope="col" className="w-[12%] py-3.5 px-4 font-semibold tracking-tight">Risk / Status</th>
              <th scope="col" className="w-[8%] py-3.5 px-4 font-semibold text-right tracking-tight">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30 text-body-sm font-body-sm">
            {patients.length === 0 && (
              <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-600">
                <p className="text-sm font-semibold text-slate-900">No matching patients</p>
                <p className="mt-1">Try another name or MRN, or change the risk filter.</p>
              </td></tr>
            )}
            {patients.map((p) => (
              <tr key={p.id} className="hover:bg-surface-container-low transition-colors group">
                {/* Patient */}
                <td className="py-4 px-4 align-top">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-9 h-9 rounded-full ${p.avatarBg} border ${p.avatarBorder} ${p.avatarText} flex items-center justify-center font-bold text-xs shrink-0`}
                    >
                      {p.initials}
                    </div>
                    <div>
                      <div className="font-headline-sm text-[15px] font-bold text-on-surface hover:text-primary cursor-pointer transition-colors leading-snug">
                        {p.name}
                      </div>
                      <div className="font-mono text-xs text-outline font-normal mt-0.5 whitespace-nowrap">
                        {p.mrn}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Age / Sex */}
                <td className="py-4 px-4 align-top whitespace-nowrap">
                  <div className="text-body-sm font-medium text-on-surface">
                    {p.age} / {p.sex}
                  </div>
                </td>

                {/* Contact */}
                <td className="py-4 px-4 align-top">
                  <div className="font-mono text-body-sm font-medium text-on-surface whitespace-nowrap">
                    {p.phone}
                  </div>
                </td>

                {/* Last Visit */}
                <td className="py-4 px-4 align-top">
                  <div className="text-body-sm font-medium text-on-surface">{p.lastVisit}</div>
                  <div className="mt-1">
                    {p.lastVisit === 'Today' ? (
                      <span className={p.lastVisitBadgeClass}>
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse inline-block" />
                        <span className="ml-1">{p.lastVisitBadge}</span>
                      </span>
                    ) : p.lastVisitBadge.includes('Overdue') ? (
                      <span className={p.lastVisitBadgeClass}>
                        <span aria-hidden="true" className="material-symbols-outlined text-[13px]">schedule</span>
                        <span>{p.lastVisitBadge}</span>
                      </span>
                    ) : (
                      <span className={p.lastVisitBadgeClass}>{p.lastVisitBadge}</span>
                    )}
                  </div>
                </td>

                {/* Primary Condition */}
                <td className="py-4 px-4 align-top">
                  <div className={p.conditionClass}>{p.condition}</div>
                </td>

                {/* Risk / Status Tags */}
                <td className="py-4 px-4 align-top">
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.map((tag) => (
                      <span
                        key={tag.label}
                        className={`px-2 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${tag.className}`}
                      >
                        {tag.label}
                      </span>
                    ))}
                  </div>
                </td>

                {/* Actions */}
                <td className="py-4 px-4 align-top text-right">
                  <div className="flex items-center justify-end space-x-1.5">
                    <button
                      type="button"
                      onClick={() => onNewVisit(p.id)}
                      disabled={pendingPatientId === p.id}
                      className="h-8 inline-flex items-center bg-white border border-outline-variant hover:border-primary hover:text-primary text-on-surface px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-60 disabled:cursor-wait"
                    >
                      {pendingPatientId === p.id ? 'Creating…' : 'New visit'}
                    </button>
                    {/* FIX: navigates to /reception/intake/:mrn instead of dead href */}
                    <button
                      type="button"
                      onClick={() => navigate(`/reception/intake/${p.mrn.toLowerCase()}`)}
                      className="h-8 inline-flex items-center space-x-1 bg-primary hover:bg-[#004f49] text-on-primary px-3 rounded-lg text-xs font-semibold shadow-sm transition-colors whitespace-nowrap"
                    >
                      <span>Intake</span>
                      <span aria-hidden="true" className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/reception/intake/${p.mrn.toLowerCase()}`)}
                      title="View Patient Intake File"
                      className="p-1.5 text-outline hover:text-primary hover:bg-surface-container rounded-md transition-colors"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">visibility</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* TABLE FOOTER & PAGINATION */}
      <div className="px-6 py-3.5 bg-surface border-t border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-on-surface-variant font-body-sm text-body-sm">
          <span>
            Showing <strong className="font-semibold text-on-surface">{patients.length}</strong> of{' '}
            <strong className="font-semibold text-on-surface">{patients.length}</strong> loaded preview records
          </span>
        </div>
        <div className="flex items-center space-x-1">
          <button
            disabled
            className="px-2.5 py-1.5 border border-outline-variant/50 bg-white rounded font-label-md text-label-md text-on-surface hover:bg-surface-container transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="flex items-center space-x-1">
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">chevron_left</span>
              <span>Prev</span>
            </span>
          </button>
          <span className="px-3 text-xs text-slate-600">1 / 1</span>
          <button disabled className="px-2.5 py-1.5 border border-outline-variant/50 bg-white rounded font-label-md text-label-md text-on-surface disabled:opacity-40">
            <span className="flex items-center space-x-1">
              <span>Next</span>
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">chevron_right</span>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
