export interface Patient {
  id: string;
  mrn: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarBorder: string;
  avatarText: string;
  age: string;
  sex: string;
  phone: string;
  lastVisit: string;
  lastVisitBadge: string;
  lastVisitBadgeClass: string;
  condition: string;
  conditionClass: string;
  tags: { label: string; className: string }[];
  statusBadge?: { label: string; className: string };
}

export const PATIENT_DATA: Patient[] = [
  {
    id: 'mrn-8841',
    mrn: 'MRN-8841',
    name: 'Ayesha Malik',
    initials: 'AM',
    avatarBg: 'bg-amber-50',
    avatarBorder: 'border-amber-200',
    avatarText: 'text-amber-800',
    age: '45',
    sex: 'F',
    phone: '+92 300 1234567',
    lastVisit: 'March 2024',
    lastVisitBadge: '13 mos ago · Overdue',
    lastVisitBadgeClass:
      'inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 whitespace-nowrap',
    condition: 'DR Grade 1',
    conditionClass: 'text-body-sm font-semibold text-on-surface',
    tags: [
      { label: 'Diabetic', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
      { label: 'High Risk', className: 'bg-rose-50 text-rose-800 border-rose-200 font-semibold' },
    ],
  },
  {
    id: 'mrn-7210',
    mrn: 'MRN-7210',
    name: 'Hassan Tariq',
    initials: 'HT',
    avatarBg: 'bg-slate-100',
    avatarBorder: 'border-slate-200',
    avatarText: 'text-slate-700',
    age: '60',
    sex: 'M',
    phone: '+92 321 9876543',
    lastVisit: 'Nov 2025',
    lastVisitBadge: '4 mos ago',
    lastVisitBadgeClass: 'text-outline text-xs font-medium whitespace-nowrap',
    condition: 'Glaucoma Suspect',
    conditionClass: 'text-body-sm font-semibold text-on-surface',
    tags: [
      { label: 'Hypertensive', className: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
      { label: 'Surveillance', className: 'bg-slate-100 text-slate-700 border-slate-200' },
    ],
  },
  {
    id: 'mrn-9104',
    mrn: 'MRN-9104',
    name: 'Fatima Noor',
    initials: 'FN',
    avatarBg: 'bg-rose-50',
    avatarBorder: 'border-rose-200',
    avatarText: 'text-rose-800',
    age: '38',
    sex: 'F',
    phone: '+92 333 4567890',
    lastVisit: 'Jan 2025',
    lastVisitBadge: '2 mos ago',
    lastVisitBadgeClass: 'text-amber-700 text-xs font-medium whitespace-nowrap',
    condition: 'Moderate NPDR',
    conditionClass: 'text-body-sm font-semibold text-rose-900',
    tags: [
      { label: 'Diabetic', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
      { label: 'Urgent Referral', className: 'bg-rose-100 text-rose-900 border-rose-300 font-semibold' },
    ],
  },
  {
    id: 'mrn-6482',
    mrn: 'MRN-6482',
    name: 'Muhammad Bilal',
    initials: 'MB',
    avatarBg: 'bg-rose-100',
    avatarBorder: 'border-rose-300',
    avatarText: 'text-rose-900',
    age: '52',
    sex: 'M',
    phone: '+92 312 3456789',
    lastVisit: 'Oct 2024',
    lastVisitBadge: '6 mos ago',
    lastVisitBadgeClass: 'text-outline text-xs font-medium whitespace-nowrap',
    condition: 'Neovascular AMD Suspect',
    conditionClass: 'text-body-sm font-semibold text-rose-900',
    tags: [
      { label: 'Senior Care', className: 'bg-slate-100 text-slate-700 border-slate-200' },
      { label: 'High Risk', className: 'bg-rose-50 text-rose-800 border-rose-200 font-semibold' },
    ],
  },
  {
    id: 'mrn-5039',
    mrn: 'MRN-5039',
    name: 'Zainab Bibi',
    initials: 'ZB',
    avatarBg: 'bg-teal-50',
    avatarBorder: 'border-teal-200',
    avatarText: 'text-primary',
    age: '65',
    sex: 'F',
    phone: '+92 345 6789012',
    lastVisit: 'Today',
    lastVisitBadge: '10:15 AM (Waiting)',
    lastVisitBadgeClass:
      'inline-flex items-center space-x-1 text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 text-[11px] font-semibold whitespace-nowrap',
    condition: 'Routine Annual Screening',
    conditionClass: 'text-body-sm font-semibold text-on-surface',
    tags: [
      { label: 'Scheduled Today', className: 'bg-teal-50 text-teal-800 border-teal-200 font-semibold' },
    ],
  },
];

