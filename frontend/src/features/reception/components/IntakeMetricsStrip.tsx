import { clinicalService } from '../../../services/clinicalService';
import { api } from '../../../services/api/endpoints';
import { useDemoRevision } from '../../../hooks/useDemoRevision';
import React, { useEffect, useState } from 'react';

/** Metric summary card data */
export interface MetricCard {
  label: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  borderColor: string;
  value: string;
  badge: string;
  badgeClass: string;
  caption: string;
  captionClass: string;
}

const METRIC_CARDS: MetricCard[] = [
  {
    label: 'Total Registered Patients',
    icon: 'groups',
    iconBg: 'bg-surface-container',
    iconColor: 'text-primary',
    borderColor: 'border-l-slate-400',
    value: '0',
    badge: 'Patient records',
    badgeClass: 'text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200',
    caption: 'Records in this browser preview',
    captionClass: 'text-xs text-outline mt-2',
  },
  {
    label: 'Scheduled Visits',
    icon: 'calendar_month',
    iconBg: 'bg-surface-container',
    iconColor: 'text-secondary',
    borderColor: 'border-l-primary',
    value: '0',
    badge: 'Appointments',
    badgeClass: 'text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200',
    caption: 'Appointments in the dataset',
    captionClass: 'text-xs text-outline mt-2',
  },
  {
    label: 'Overdue Appointments',
    icon: 'event_busy',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-700',
    borderColor: 'border-l-amber-500',
    value: '—',
    badge: 'Needs reconciliation',
    badgeClass: 'text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200',
    caption: 'Appointments past their end time that are still marked scheduled',
    captionClass: 'text-xs text-amber-700/80 mt-2',
  },
  {
    label: 'Urgent Triage / Risk Flagged',
    icon: 'warning',
    iconBg: 'bg-error-container/30',
    iconColor: 'text-error',
    borderColor: 'border-l-rose-500',
    value: '0',
    badge: 'Awaiting review',
    badgeClass: 'text-xs font-semibold text-error bg-error-container/40 px-2 py-0.5 rounded-full border border-error/20',
    caption: 'Prioritized ophthalmology review pending',
    captionClass: 'text-xs text-error/80 mt-2',
  },
];

/** Metric value color per card */
const VALUE_CLASS: Record<string, string> = {
  'Total Registered Patients': 'font-display text-2xl text-on-surface font-bold tracking-tight',
  'Scheduled Visits': 'font-display text-2xl text-on-surface font-bold tracking-tight',
  'Overdue Appointments': 'font-display text-2xl text-amber-700 font-bold tracking-tight',
  'Urgent Triage / Risk Flagged': 'font-display text-2xl text-error font-bold tracking-tight',
};

const LABEL_CLASS: Record<string, string> = {
  'Total Registered Patients': 'font-label-md text-label-md text-on-surface-variant font-medium',
  'Scheduled Visits': 'font-label-md text-label-md text-on-surface-variant font-medium',
  'Overdue Appointments': 'font-label-md text-label-md text-amber-800 font-medium',
  'Urgent Triage / Risk Flagged': 'font-label-md text-label-md text-error font-medium',
};

export const IntakeMetricsStrip: React.FC = () => {
  const revision = useDemoRevision();
  const demo = clinicalService.isDemoMode();
  const [overdue, setOverdue] = useState<number | 'unavailable' | null>(null);
  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    void api.getDashboardSummary(controller.signal).then(summary => {
      if (!controller.signal.aborted) {
        const count = summary.overdue_appointments_count;
        setOverdue(Number.isInteger(count) && count >= 0 ? count : 'unavailable');
      }
    }).catch(() => {
      if (!controller.signal.aborted) setOverdue('unavailable');
    });
    return () => controller.abort();
  }, [demo, revision]);

  const cards = METRIC_CARDS.map((card, index) => {
    if (index === 0) return { ...card, value: String(clinicalService.listReception().length) };
    if (index === 1) return { ...card, value: String(clinicalService.listSchedule().length) };
    if (index === 3) return { ...card, value: String(clinicalService.listUrgent().length) };
    if (demo) return { ...card, badge: 'Preview', caption: 'A live schedule is required for this count' };
    if (overdue === 'unavailable') {
      return { ...card, value: 'Unavailable', badge: 'Load failed', caption: 'Refresh to retry loading the clinic schedule' };
    }
    if (overdue === null) return { ...card, badge: 'Loading' };
    return { ...card, value: String(overdue), badge: overdue === 0 ? 'None overdue' : card.badge };
  });
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <article
          key={card.label}
          aria-label={card.label}
          className={`metric-card relative`}
        >
          <div className="flex items-center justify-between">
            <span className={LABEL_CLASS[card.label]}>{card.label}</span>
            <span className={`p-1.5 rounded-lg ${card.iconBg} ${card.iconColor}`}>
              <span aria-hidden="true" className="material-symbols-outlined text-[18px]">{card.icon}</span>
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className={VALUE_CLASS[card.label]}>{card.value}</span>
            <span className={`inline-flex items-center ${card.badgeClass}`}>{card.badge}</span>
          </div>
          <p className={card.captionClass}>{card.caption}</p>
        </article>
      ))}
    </section>
  );
};
