import {
  PatientSignoffContext,
  AIFinding,
  DifferentialCandidate,
  FindingsTableRow,
  LongitudinalEntry,
  CarePlanDirective,
} from '../types/signoff';

export const MOCK_PATIENT_SIGNOFF: PatientSignoffContext = {
  name: 'Ayesha Malik',
  age: 45,
  gender: 'F',
  mrn: 'MRN-8841',
  dob: 'Oct 14, 1980',
  chiefComplaint: 'Progressive blurred vision with new dark floaters in right eye × 3 weeks',
  systemicHistory: 'T2D 12 yrs, HbA1c 8.4%, HTN',
  encounterId: 'ENCOUNTER-2026-0428',
  examDate: 'April 28, 2026 · 09:14 AM PKT',
  status: 'Awaiting Physician Signoff',
};

export const MOCK_PRIMARY_FINDING: AIFinding = {
  diagnosisTitle: 'Diabetic Retinopathy · Grade 3 (Moderate to Severe NPDR)',
  confidenceScore: 88,
  confidenceLabel: '88% · High Diagnostic Confidence',
  laterality: 'OD',
  lateralityLabel: 'Right Eye (OD)',
  tags: [
    { label: 'Right Eye (OD)', variant: 'slate' },
    { label: 'Non Proliferative', variant: 'teal' },
    { label: 'Progressive Trajectory', variant: 'amber' },
    { label: 'Macular Edema Risk: Moderate', variant: 'rose' },
  ],
  thumbnailUrl: '/images/clean_retina_fundus.jpg',
  rationaleBullets: [
    'Vision Agent localized dense cluster of >20 retinal microaneurysms concentrated in the inferotemporal quadrant.',
    'Scattered blot intraretinal hemorrhages and early hard exudates along temporal vascular arcade.',
    'Foveal avascular zone (FAZ) contour remains preserved with mild parafoveal distortion.',
    'Prediction calibrated against 45,000 validated clinical fundus studies.',
  ],
  segmentedMicroaneurysms: 23,
  hardExudatesStatus: 'Present',
  etdrsScaleRef: 'Feature map cross referenced against Early Treatment Diabetic Retinopathy Study (ETDRS) scale.',
};

export const MOCK_DIFFERENTIALS: DifferentialCandidate[] = [
  {
    rank: 1,
    title: 'Diabetic Retinopathy (NPDR Grade 3)',
    confidencePercent: 88,
    rationale:
      'Confirmed primary match; vascular tortuosity and characteristic intraretinal lesions match systemic glycemic profile.',
    isPrimary: true,
  },
  {
    rank: 2,
    title: 'Hypertensive Retinopathy',
    confidencePercent: 24,
    rationale:
      'Secondary arteriolar narrowing and copper wiring present, but secondary to primary microvascular diabetic leakage.',
  },
  {
    rank: 3,
    title: 'Retinal Vein Occlusion (Branch RVO)',
    confidencePercent: 12,
    rationale:
      'Ruled unlikely due to absence of sector-specific confluent flame hemorrhages at arteriovenous crossings.',
  },
];

export const MOCK_FINDINGS_ROWS: FindingsTableRow[] = [
  {
    label: 'Macular Edema (CSME)',
    value: 'Incipient parafoveal thickening, center-involving risk moderate (OCT indicated)',
    isHighlight: true,
  },
  {
    label: 'Microaneurysm Clustering',
    value: '23 discrete lesions concentrated in inferotemporal vascular arcade',
  },
  {
    label: 'Hard Exudates Plaque',
    value: 'Temporal circinate ring pattern (lipid leakage from microaneurysms)',
  },
  {
    label: 'Intraretinal Hemorrhages',
    value: 'Dot-and-blot hemorrhages across inferior & temporal quadrants',
  },
  {
    label: 'Optic Disc & Nerve Head',
    value: 'Sharp margins, C/D ratio 0.35, no neovascularization (NVD negative)',
  },
  {
    label: 'Longitudinal Trajectory',
    value: 'Rapid transition: Grade 1 → Grade 3 NPDR over 13 months (+2.0 ETDRS steps)',
    isHighlight: true,
  },
];

export const MOCK_LONGITUDINAL_HISTORY: LongitudinalEntry[] = [
  {
    id: 'long-1',
    dateLabel: 'April 2026 (Today)',
    description: 'Significant microaneurysm spread, intraretinal hemorrhages, HbA1c 8.4%.',
    badgeLabel: 'Grade 3 NPDR',
    badgeVariant: 'rose',
    isCurrent: true,
  },
  {
    id: 'long-2',
    dateLabel: 'March 2024',
    description: 'Mild microaneurysms <5 isolated, macula clear, HbA1c 7.2% (Baseline).',
    badgeLabel: 'Grade 1 NPDR',
    badgeVariant: 'amber',
  },
  {
    id: 'long-3',
    dateLabel: 'June 2023',
    description: 'Borderline background retinopathy, routine 12-month monitoring advised.',
    badgeLabel: 'Borderline',
    badgeVariant: 'slate',
  },
  {
    id: 'long-4',
    dateLabel: 'January 2022',
    description: 'Normal retinal fundus bilaterally, clear optic disc, healthy vasculature.',
    badgeLabel: 'Normal',
    badgeVariant: 'emerald',
  },
];

export const MOCK_CARE_PLAN_DIRECTIVES: CarePlanDirective[] = [
  {
    id: 'dir-1',
    label: 'Schedule Retinal Specialist Consultation (Dr. S. Qureshi · Retinal Clinic) within 14 days',
    checked: true,
  },
  {
    id: 'dir-2',
    label: 'Order Bilateral Optical Coherence Tomography (OCT) & FFA',
    checked: true,
  },
  {
    id: 'dir-3',
    label: 'Transmit Summary to Primary Care Diabetologist (Dr. K. Arshad)',
    checked: true,
  },
  {
    id: 'dir-4',
    label: 'Dispense Diabetic Eye Health Education Leaflet & Home Monitoring Guide',
    checked: true,
  },
];

export const INITIAL_DOCTOR_NOTE =
  'Confirming Grade 3 NPDR in right eye. Microaneurysm clustering requires prompt OCT confirmation. Concur with urgent referral protocol.';
