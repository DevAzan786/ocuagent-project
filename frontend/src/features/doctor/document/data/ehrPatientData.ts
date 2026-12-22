export interface EhrBiomarker {
  id: string;
  eye: 'OD' | 'OS';
  biomarker: string;
  burden: string;
  confidence: number;
  significance: string;
}

export interface EhrCareOrder {
  id: string;
  orderNumber: number;
  title: string;
  description: string;
  dueDate: string;
  isUrgentDueDate?: boolean;
  status: 'Pending' | 'Scheduled' | 'Sent' | 'Done';
  actionLabel: string;
  actionIcon: string;
  toastFeedback: string;
}

export interface EhrPatientRecord {
  id: string;
  mrn: string;
  name: string;
  age: number;
  gender: string;
  cnic: string;
  encounterDate: string;
  encounterTime: string;
  attending: string;
  referringSource: string;
  triagePriority: 'URGENT' | 'MODERATE' | 'ROUTINE';
  triageLabel: string;
  diagnosisH1: string;
  diagnosisStaging: string;
  progressionFrom: string;
  progressionTo: string;
  progressionDuration: string;
  secondaryAssessment: string;
  recommendedAction: string;
  odImageUrl: string;
  osImageUrl: string;
  odLabel: string;
  osLabel: string;
  history: {
    chiefComplaint: string;
    systemicHistory: string;
    priorBaseline: string;
  };
  biomarkers: EhrBiomarker[];
  careOrders: EhrCareOrder[];
  sha256Hash: string;
}

export const MOCK_EHR_PATIENTS: EhrPatientRecord[] = [
  {
    id: 'ehr-1',
    mrn: 'MRN-8841',
    name: 'Ayesha Malik',
    age: 45,
    gender: 'F',
    cnic: '492 881 204',
    encounterDate: '28 Apr 2026',
    encounterTime: '09:30 AM',
    attending: 'Dr. Rehan Ahmed',
    referringSource: 'Endocrinology OPD 2',
    triagePriority: 'URGENT',
    triageLabel: 'Urgent Diabetic Triage',
    diagnosisH1: 'Moderate to severe NPDR · Right eye',
    diagnosisStaging: 'ETDRS Grade 3 · Non Proliferative Diabetic Retinopathy',
    progressionFrom: 'Grade 1',
    progressionTo: 'Grade 3',
    progressionDuration: '13 months',
    secondaryAssessment: 'Incipient CSME Suspect (OD); Mild Background Microvascular Changes (OS).',
    recommendedAction: 'Vitreoretinal Consult, Macular OCT, and Fluorescein Angiography.',
    odImageUrl: '/images/clean_retina_fundus.jpg',
    osImageUrl: '/images/ehr-os-fundus.jpg',
    odLabel: 'Active Pathology Detected (Grade 3 NPDR)',
    osLabel: 'Reference Normal Baseline',
    history: {
      chiefComplaint: 'Sudden onset bilateral blurriness with prominent dark floaters and spots in right visual field over past 10 days.',
      systemicHistory: 'Type 2 Diabetes Mellitus (8 years, HbA1c 8.9%), Essential Hypertension (controlled on Amlodipine 5mg daily).',
      priorBaseline: 'March 2024 · Grade 1 Mild Non Proliferative Diabetic Retinopathy (isolated microaneurysms, macula clear bilaterally).',
    },
    biomarkers: [
      {
        id: 'bm-1',
        eye: 'OD',
        biomarker: 'Intraretinal Microaneurysms',
        burden: 'Count: 42 lesions across 4 quadrants',
        confidence: 98.4,
        significance: 'Pathognomonic for active vascular leakage',
      },
      {
        id: 'bm-2',
        eye: 'OD',
        biomarker: 'Hard Exudates (Lipid Deposition)',
        burden: 'Macular proximity (< 500µm from fovea)',
        confidence: 88.2,
        significance: 'High risk of Diabetic Macular Edema (DME)',
      },
      {
        id: 'bm-3',
        eye: 'OD',
        biomarker: 'Venous Beading & Loops',
        burden: 'Present in 2 quadrants (superotemporal)',
        confidence: 91.5,
        significance: 'Fulfills 4-2-1 rule for severe NPDR',
      },
      {
        id: 'bm-4',
        eye: 'OS',
        biomarker: 'Retinal Microvasculature',
        burden: 'Normal caliber, zero cotton-wool spots',
        confidence: 96.1,
        significance: 'Stable baseline preservation',
      },
    ],
    careOrders: [
      {
        id: 'ord-1',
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
        id: 'ord-2',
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
        id: 'ord-3',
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
        id: 'ord-4',
        orderNumber: 4,
        title: 'Follow up Imaging Protocol',
        description: 'Post-intervention review and dilated fundus examination in 4 weeks to assess central macular thickness.',
        dueDate: 'in 4 weeks',
        isUrgentDueDate: false,
        status: 'Scheduled',
        actionLabel: 'Set Recall Alert',
        actionIcon: 'notification_add',
        toastFeedback: 'Automated recall alert registered for 28 May 2026.',
      },
    ],
    sha256Hash: 'e4a7f920bc881f5e8293910c89a77198b25d08b39401bfd7ea368e734c5688ab',
  },
  {
    id: 'ehr-2',
    mrn: 'MRN-7210',
    name: 'Hassan Tariq',
    age: 60,
    gender: 'M',
    cnic: '382 109 443',
    encounterDate: '28 Apr 2026',
    encounterTime: '09:45 AM',
    attending: 'Dr. Rehan Ahmed',
    referringSource: 'Ophthalmic ER Triage',
    triagePriority: 'URGENT',
    triageLabel: 'Urgent Glaucoma Fast Track',
    diagnosisH1: 'Advanced Open Angle Glaucoma · Both eyes (OU)',
    diagnosisStaging: 'ICD-10 H40.11 · Cup to Disc Ratio 0.85 (OD) / 0.80 (OS) · IOP 28 mmHg',
    progressionFrom: 'Moderate (0.65 C/D)',
    progressionTo: 'Severe (0.85 C/D)',
    progressionDuration: '8 months',
    secondaryAssessment: 'Progressive neuroretinal rim thinning with superior arcuate visual field defect.',
    recommendedAction: 'Immediate medical IOP suppression and Trabeculectomy / MIGS surgical consultation.',
    odImageUrl: '/images/cases/case_glaucoma_ou.jpg',
    osImageUrl: '/images/ehr-os-fundus.jpg',
    odLabel: 'Advanced Optic Disc Cupping (OD)',
    osLabel: 'Moderate Cupping & RNFL Defect (OS)',
    history: {
      chiefComplaint: 'Subacute bilateral brow ache with colored halos around streetlights and peripheral dimming.',
      systemicHistory: 'Primary Open Angle Glaucoma (diagnosed 2021, non compliant with Latanoprost), Systemic Hypertension.',
      priorBaseline: 'August 2025 · Cup to Disc ratio 0.65 bilaterally, baseline IOP 21 mmHg on monotherapy.',
    },
    biomarkers: [
      {
        id: 'bm-7210-1',
        eye: 'OD',
        biomarker: 'Optic Disc Cupping & Notch',
        burden: 'Vertical C/D: 0.85 · Inferior notch breach',
        confidence: 97.2,
        significance: 'Critical risk of irreversible ganglionic axon loss',
      },
      {
        id: 'bm-7210-2',
        eye: 'OD',
        biomarker: 'Retinal Nerve Fiber Layer (RNFL)',
        burden: 'Superior & inferior quadrant thinning (< 52µm)',
        confidence: 94.8,
        significance: 'Correlates with dense inferior arcuate scotoma',
      },
      {
        id: 'bm-7210-3',
        eye: 'OS',
        biomarker: 'Neuroretinal Rim Narrowing',
        burden: 'Vertical C/D: 0.80 · ISNT rule violated',
        confidence: 92.0,
        significance: 'Bilateral asymmetric glaucomatous damage',
      },
    ],
    careOrders: [
      {
        id: 'ord-7210-1',
        orderNumber: 1,
        title: 'Emergency IOP Suppression Therapy',
        description: 'Initiate combination Timolol 0.5% + Dorzolamide 2% twice daily plus oral Acetazolamide 250mg.',
        dueDate: 'Stat / Today',
        isUrgentDueDate: true,
        status: 'Scheduled',
        actionLabel: 'Dispense Stat Rx',
        actionIcon: 'medication',
        toastFeedback: 'Emergency IOP therapy order transmitted to clinical pharmacy.',
      },
      {
        id: 'ord-7210-2',
        orderNumber: 2,
        title: 'Humphrey 24-2 Visual Field Test',
        description: 'Urgent automated perimetry to map arcuate scotoma depth and macular sparing.',
        dueDate: 'within 24 to 48h',
        isUrgentDueDate: true,
        status: 'Pending',
        actionLabel: 'Schedule Visual Field',
        actionIcon: 'calendar_add_on',
        toastFeedback: 'Humphrey 24-2 perimetry scheduled for 29 Apr 2026.',
      },
      {
        id: 'ord-7210-3',
        orderNumber: 3,
        title: 'Glaucoma Subspecialist Surgical Triage',
        description: 'Evaluate for selective laser trabeculoplasty (SLT) vs. Kahook Dual Blade / Trabeculectomy.',
        dueDate: 'within 72h',
        isUrgentDueDate: false,
        status: 'Pending',
        actionLabel: 'Refer to Glaucoma Clinic',
        actionIcon: 'send',
        toastFeedback: 'Surgical consult packet sent to Glaucoma Subspecialty Service.',
      },
    ],
    sha256Hash: '9a31b814ef204910cf9813201a48123bcdef0129384756102938475610293847',
  },
  {
    id: 'ehr-3',
    mrn: 'MRN-4421',
    name: 'Zainab Bibi',
    age: 49,
    gender: 'F',
    cnic: '551 229 119',
    encounterDate: '28 Apr 2026',
    encounterTime: '10:00 AM',
    attending: 'Dr. Rehan Ahmed',
    referringSource: 'Community Optometry Unit',
    triagePriority: 'URGENT',
    triageLabel: 'Retinal Emergency',
    diagnosisH1: 'Superotemporal Retinal Tear with Traction · Left eye',
    diagnosisStaging: 'ICD-10 H33.30 · Pre Detachment Rhegmatogenous Tear (OS)',
    progressionFrom: 'Posterior Vitreous Detachment',
    progressionTo: 'Horseshoe Tear',
    progressionDuration: '4 days',
    secondaryAssessment: 'Imminent risk of full-thickness rhegmatogenous retinal detachment involving macula.',
    recommendedAction: 'Urgent Barrier Argon Laser Photocoagulation / Pneumatic Retinopexy within 24 hours.',
    odImageUrl: '/images/clean_retina_fundus.jpg',
    osImageUrl: '/images/cases/case_amd_os.jpg',
    odLabel: 'Normal Phakic Retina (OD)',
    osLabel: 'Active Horseshoe Tear & Vitreous Traction (OS)',
    history: {
      chiefComplaint: 'Persistent flashes of white light in temporal field followed by sudden cascade of black cobwebs.',
      systemicHistory: 'High Myopia (-6.50 D OU), no past ocular surgery.',
      priorBaseline: 'January 2025 · Myopic tigroid fundus with peripheral lattice degeneration.',
    },
    biomarkers: [
      {
        id: 'bm-4421-1',
        eye: 'OS',
        biomarker: 'Horseshoe Retinal Tear',
        burden: 'Superotemporal quadrant at 1:30 position',
        confidence: 96.5,
        significance: 'Critical flap elevation with persistent vitreous traction',
      },
      {
        id: 'bm-4421-2',
        eye: 'OS',
        biomarker: 'Subretinal Fluid Cuff',
        burden: '1.2 disc diameters around tear edge',
        confidence: 91.0,
        significance: 'Incipient localized retinal detachment',
      },
    ],
    careOrders: [
      {
        id: 'ord-4421-1',
        orderNumber: 1,
        title: 'Urgent Laser Retinopexy',
        description: 'Argon laser barrier photocoagulation around 3 rows of horseshoe tear to seal break.',
        dueDate: 'within 24h',
        isUrgentDueDate: true,
        status: 'Pending',
        actionLabel: 'Prep Laser OR Suite',
        actionIcon: 'flash_on',
        toastFeedback: 'Emergency laser retinopexy room booked for 28 Apr 2:00 PM.',
      },
      {
        id: 'ord-4421-2',
        orderNumber: 2,
        title: 'Postural & Activity Restrictions',
        description: 'Advised strict head posturing (left ear down) and avoidance of bending/heavy lifting.',
        dueDate: 'Immediate',
        isUrgentDueDate: false,
        status: 'Sent',
        actionLabel: 'Print Posture Guide',
        actionIcon: 'print',
        toastFeedback: 'Patient positioning guide issued and explained to patient.',
      },
    ],
    sha256Hash: 'c77209148bfa9230571029348123984710293847120938471209384710293847',
  },
  {
    id: 'ehr-4',
    mrn: 'MRN-9032',
    name: 'Bilal Ahmed',
    age: 50,
    gender: 'M',
    cnic: '812 443 902',
    encounterDate: '28 Apr 2026',
    encounterTime: '10:15 AM',
    attending: 'Dr. Rehan Ahmed',
    referringSource: 'Family Medicine Clinic',
    triagePriority: 'ROUTINE',
    triageLabel: 'Annual Screening',
    diagnosisH1: 'Mild Non Proliferative Diabetic Retinopathy · Right eye',
    diagnosisStaging: 'ETDRS Grade 1 · ICD-10 E11.319',
    progressionFrom: 'Normal Screening',
    progressionTo: 'Grade 1 (Stable)',
    progressionDuration: '24 months',
    secondaryAssessment: 'Isolated microaneurysms without exudation or macular involvement. Left eye clear.',
    recommendedAction: 'Continue standard metabolic control and schedule routine 12-month re-screening.',
    odImageUrl: '/images/clean_retina_fundus.jpg',
    osImageUrl: '/images/ehr-os-fundus.jpg',
    odLabel: 'Sparse Microaneurysms (OD)',
    osLabel: 'Clear Posterior Pole (OS)',
    history: {
      chiefComplaint: 'Asymptomatic. Presenting for mandatory annual diabetic eye exam.',
      systemicHistory: 'Type 2 Diabetes (3 years, HbA1c 6.8%), Normotensive.',
      priorBaseline: 'April 2024 · No diabetic retinopathy bilaterally.',
    },
    biomarkers: [
      {
        id: 'bm-9032-1',
        eye: 'OD',
        biomarker: 'Isolated Microaneurysms',
        burden: 'Count: 4 lesions (nasal quadrant)',
        confidence: 93.1,
        significance: 'Early background microangiopathy, low progression velocity',
      },
      {
        id: 'bm-9032-2',
        eye: 'OS',
        biomarker: 'Normal Retinal Vasculature',
        burden: 'Zero lesions detected',
        confidence: 98.7,
        significance: 'Normal reference standard',
      },
    ],
    careOrders: [
      {
        id: 'ord-9032-1',
        orderNumber: 1,
        title: 'Routine 12 Month Recall Screening',
        description: 'Schedule follow up digital fundus photography in April 2027.',
        dueDate: 'in 12 months',
        isUrgentDueDate: false,
        status: 'Scheduled',
        actionLabel: 'Set 12M Recall',
        actionIcon: 'calendar_today',
        toastFeedback: 'Annual screening reminder queued for April 2027.',
      },
    ],
    sha256Hash: '55610293847120938471209384710293847e4a7f920bc881f5e8293910c89a77',
  },
  {
    id: 'ehr-5',
    mrn: 'MRN-5521',
    name: 'Usman Farooq',
    age: 54,
    gender: 'M',
    cnic: '602 114 783',
    encounterDate: '28 Apr 2026',
    encounterTime: '10:30 AM',
    attending: 'Dr. Rehan Ahmed',
    referringSource: 'Diabetic Foot & Retina Clinic',
    triagePriority: 'URGENT',
    triageLabel: 'Urgent Macular Edema',
    diagnosisH1: 'Clinically Significant Diabetic Macular Edema (CSME) · Right eye',
    diagnosisStaging: 'ETDRS Severe CSME · Central Subfield Thickness 415µm',
    progressionFrom: 'Non center involving',
    progressionTo: 'Center involving DME',
    progressionDuration: '6 months',
    secondaryAssessment: 'Confluent lipid hard exudates within 250µm of foveal center with cystic intraretinal fluid.',
    recommendedAction: 'Intravitreal Anti VEGF injection loading protocol and high-definition macular OCT.',
    odImageUrl: '/images/cases/case_dr_od.jpg',
    osImageUrl: '/images/ehr-os-fundus.jpg',
    odLabel: 'Severe Macular Exudation & Edema (OD)',
    osLabel: 'Mild Background NPDR (OS)',
    history: {
      chiefComplaint: 'Significant central vision distortion (metamorphopsia) and inability to read small print with right eye.',
      systemicHistory: 'Type 2 Diabetes (12 years, HbA1c 9.4%), Diabetic Nephropathy stage 2.',
      priorBaseline: 'October 2025 · Moderate NPDR without macular thickening.',
    },
    biomarkers: [
      {
        id: 'bm-5521-1',
        eye: 'OD',
        biomarker: 'Cystoid Macular Edema',
        burden: 'Central foveal thickness: 415µm',
        confidence: 96.8,
        significance: 'Active blood-retinal barrier breakdown threatening foveal integrity',
      },
      {
        id: 'bm-5521-2',
        eye: 'OD',
        biomarker: 'Circinate Hard Exudates',
        burden: 'Dense fovea-involving ring (> 500µm)',
        confidence: 94.2,
        significance: 'Chronic deep capillary leakage',
      },
    ],
    careOrders: [
      {
        id: 'ord-5521-1',
        orderNumber: 1,
        title: 'Intravitreal Anti VEGF Injection',
        description: 'Schedule intravitreal Aflibercept / Ranibizumab initial dose under sterile ophthalmic protocol.',
        dueDate: 'within 48h',
        isUrgentDueDate: true,
        status: 'Scheduled',
        actionLabel: 'Schedule Injection',
        actionIcon: 'vaccines',
        toastFeedback: 'Anti VEGF intravitreal injection scheduled for 30 Apr 2026.',
      },
      {
        id: 'ord-5521-2',
        orderNumber: 2,
        title: 'Macular OCT Thickness Mapping',
        description: 'High-density radial OCT scan to track fluid regression and inner retinal integrity.',
        dueDate: 'within 48h',
        isUrgentDueDate: true,
        status: 'Pending',
        actionLabel: 'Order Radial OCT',
        actionIcon: 'biotech',
        toastFeedback: 'Radial macular OCT mapped and scheduled.',
      },
    ],
    sha256Hash: 'ff90123847120938471209384710293847e4a7f920bc881f5e8293910c89a77',
  },
  {
    id: 'ehr-6',
    mrn: 'MRN-1892',
    name: 'Fatima Noor',
    age: 38,
    gender: 'F',
    cnic: '712 904 221',
    encounterDate: '28 Apr 2026',
    encounterTime: '10:45 AM',
    attending: 'Dr. Rehan Ahmed',
    referringSource: 'Vitreo Retina Referral Center',
    triagePriority: 'URGENT',
    triageLabel: 'Urgent Neovascularization',
    diagnosisH1: 'Neovascular Age Related Macular Degeneration (Wet AMD) · Left eye',
    diagnosisStaging: 'ICD-10 H35.322 · Subfoveal Choroidal Neovascular Membrane (CNV)',
    progressionFrom: 'Intermediate Dry AMD',
    progressionTo: 'Active Wet CNV',
    progressionDuration: '2 months',
    secondaryAssessment: 'Subretinal hyperreflective material (SHRM) with adjacent subretinal hemorrhage.',
    recommendedAction: 'Intravitreal Anti VEGF induction series (3 monthly loading injections).',
    odImageUrl: '/images/clean_retina_fundus.jpg',
    osImageUrl: '/images/cases/case_amd_os.jpg',
    odLabel: 'Drusen & RPE Mottling (OD)',
    osLabel: 'Active Subfoveal CNV Membrane (OS)',
    history: {
      chiefComplaint: 'Acute onset wavy lines (Amsler grid distortion) and grey spot in center of left eye vision.',
      systemicHistory: 'Positive maternal family history of advanced AMD, smoker (10 pack-years).',
      priorBaseline: 'November 2025 · Bilateral intermediate drusen, no subretinal fluid.',
    },
    biomarkers: [
      {
        id: 'bm-1892-1',
        eye: 'OS',
        biomarker: 'Subfoveal Neovascular Membrane',
        burden: 'Type 2 CNV complex with subretinal fluid',
        confidence: 95.3,
        significance: 'Active choroidal neovascular capillary proliferation',
      },
      {
        id: 'bm-1892-2',
        eye: 'OS',
        biomarker: 'Subretinal Hemorrhage',
        burden: 'Small crest at inferotemporal foveal edge',
        confidence: 89.8,
        significance: 'Signs of vascular fragility and fresh bleeding',
      },
    ],
    careOrders: [
      {
        id: 'ord-1892-1',
        orderNumber: 1,
        title: 'Intravitreal Anti VEGF Induction (Series 1/3)',
        description: 'Initiate monthly Anti VEGF therapy to regress neovascular membrane and dry subretinal space.',
        dueDate: 'within 48 to 72h',
        isUrgentDueDate: true,
        status: 'Scheduled',
        actionLabel: 'Schedule Injection 1',
        actionIcon: 'vaccines',
        toastFeedback: 'Anti VEGF loading cycle #1 confirmed for 30 Apr 2026.',
      },
    ],
    sha256Hash: '44120938471209384710293847e4a7f920bc881f5e8293910c89a7788102938',
  },
];
