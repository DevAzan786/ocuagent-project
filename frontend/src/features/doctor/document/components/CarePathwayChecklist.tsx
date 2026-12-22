import React, { useState, useEffect } from 'react';
import type { EhrPatientRecord, EhrCareOrder } from '../data/ehrPatientData';

export type PathwayStatus = 'Pending' | 'Scheduled' | 'Sent' | 'Done';

interface CarePathwayChecklistProps {
  patient?: EhrPatientRecord;
  onShowToast: (msg: string) => void;
}

const DEFAULT_ITEMS: EhrCareOrder[] = [
  {
    id: 'pw-1',
    orderNumber: 1,
    title: 'Urgent Vitreoretinal Consultation',
    description: 'Schedule Optical Coherence Tomography (OCT Macula) and Fluorescein Angiography (FA).',
    dueDate: 'within 48 to 72h',
    isUrgentDueDate: true,
    status: 'Scheduled',
    actionLabel: 'Schedule OCT & FA',
    actionIcon: 'calendar_add_on',
    toastFeedback: 'OCT & FA consultation scheduled for 30 Apr 2026.',
  },
  {
    id: 'pw-2',
    orderNumber: 2,
    title: 'Glycemic & Systemic Optimization',
    description: 'Referral to Endocrinology Clinic for intensified glycemic control (target HbA1c < 7.0%).',
    dueDate: 'within 7 days',
    isUrgentDueDate: false,
    status: 'Pending',
    actionLabel: 'Refer to Endocrinology',
    actionIcon: 'send',
    toastFeedback: 'Electronic referral dispatched to Endocrinology OPD 2.',
  },
  {
    id: 'pw-3',
    orderNumber: 3,
    title: 'Patient Red Flag Guidance',
    description: 'Advised immediate ophthalmic ER presentation upon sudden shower of floaters or curtain effect.',
    dueDate: 'Immediate',
    isUrgentDueDate: false,
    status: 'Sent',
    actionLabel: 'Send via Portal',
    actionIcon: 'mail',
    toastFeedback: 'Bilingual clinical care instructions transmitted to patient portal.',
  },
  {
    id: 'pw-4',
    orderNumber: 4,
    title: 'Follow up Imaging Protocol',
    description: 'Post intervention review and dilated fundus examination in 4 weeks to assess central macular thickness.',
    dueDate: 'in 4 weeks',
    isUrgentDueDate: false,
    status: 'Scheduled',
    actionLabel: 'Set Recall Alert',
    actionIcon: 'notification_add',
    toastFeedback: 'Automated recall alert registered for 28 May 2026.',
  },
];

export const CarePathwayChecklist: React.FC<CarePathwayChecklistProps> = ({
  patient,
  onShowToast,
}) => {
  const [items, setItems] = useState<EhrCareOrder[]>(patient?.careOrders || DEFAULT_ITEMS);

  useEffect(() => {
    if (patient?.careOrders) {
      setItems(patient.careOrders);
    }
  }, [patient]);

  const handleStatusChange = (id: string, newStatus: PathwayStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
    onShowToast(`Order status updated to "${newStatus}".`);
  };

  const getStatusBadgeStyle = (status: PathwayStatus) => {
    switch (status) {
      case 'Done':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200/90';
      case 'Scheduled':
        return 'bg-teal-50 text-teal-800 border-teal-200/90';
      case 'Sent':
        return 'bg-blue-50 text-blue-800 border-blue-200/90';
      case 'Pending':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <section
      id="care-plan"
      className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-4 print-break-avoid"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-baseline gap-1.5 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="w-5 h-5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0">
            4
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight leading-none">
              Orders &amp; Follow up Care Pathway
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Structured clinical action checklist with status progression and EMR dispatch
            </p>
          </div>
        </div>

        <span className="text-[10px] text-slate-500 font-mono tracking-wide sm:text-right">
          {items.length} Clinical Orders Active
        </span>
      </div>

      {/* Ordered Checklist Container */}
      <div className="border border-slate-200/90 rounded-lg divide-y divide-slate-100 overflow-hidden">
        {items.map((item, index) => {
          const isFirstUrgent = index === 0;

          return (
            <div
              key={item.id}
              className="p-3.5 sm:p-4 hover:bg-slate-50/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4"
            >
              {/* Left Column: Number Badge + Status Selector + Title & Description + Due Date */}
              <div className="flex items-start gap-3 min-w-0 flex-1">
                {/* Numeric Order Marker */}
                <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {item.orderNumber}
                </span>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 text-xs">
                      {item.title}
                    </span>

                    {/* Due Date Chip */}
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        item.isUrgentDueDate
                          ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                          : 'bg-slate-100 text-slate-600 border border-slate-200/80'
                      }`}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[12px]">schedule</span>
                      <span>{item.dueDate}</span>
                    </span>

                    {/* Status Select Control */}
                    <div className="relative inline-block">
                      <select disabled title="Report status is read only"
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value as PathwayStatus)
                        }
                        className={`text-[10px] font-semibold uppercase tracking-wider pl-2 pr-5 py-0.5 rounded-full border cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-600 appearance-none transition-colors ${getStatusBadgeStyle(
                          item.status
                        )}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Scheduled">Scheduled</option>
                        <option value="Sent">Sent</option>
                        <option value="Done">Done</option>
                      </select>
                      <span aria-hidden="true" className="material-symbols-outlined text-[12px] absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-current opacity-70">
                        arrow_drop_down
                      </span>
                    </div>
                  </div>

                  {/* One-line description */}
                  <p className="text-slate-600 text-xs leading-relaxed line-clamp-2 md:line-clamp-1">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Right Column: Uniform Action Button */}
              <div className="shrink-0 flex items-center justify-end md:self-center pt-1 md:pt-0">
                <button
                  type="button"
                  onClick={() => onShowToast('This external care action is not connected. Nothing was scheduled or sent.')}
                  className={`h-8 w-full md:w-48 inline-flex items-center justify-center gap-1.5 px-3 text-xs rounded-lg transition-colors shadow-2xs whitespace-nowrap ${
                    isFirstUrgent
                      ? 'bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white font-semibold'
                      : 'bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 border border-slate-200/90 font-medium'
                  }`}
                >
                  <span aria-hidden="true"
                    className={`material-symbols-outlined text-[15px] ${
                      isFirstUrgent ? 'text-white' : 'text-slate-500'
                    }`}
                  >
                    {item.actionIcon}
                  </span>
                  <span>{item.actionLabel}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
