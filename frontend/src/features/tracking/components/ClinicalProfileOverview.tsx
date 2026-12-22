import React from 'react';
import { PatientRosterItem } from '../types/tracking';

interface ClinicalProfileOverviewProps {
  patient: PatientRosterItem;
}

export const ClinicalProfileOverview: React.FC<ClinicalProfileOverviewProps> = ({ patient }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
      {/* 1. Demographics & Encounter Details */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-teal-700">badge</span>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Encounter &amp; Demographics
            </h3>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
            {patient.mrn}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Full Name</span>
            <span className="font-bold text-slate-900">{patient.name}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Age / Sex</span>
            <span className="text-slate-800">{patient.age}y · {patient.gender}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Date of Birth</span>
            <span className="text-slate-800">{patient.dob}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Contact Phone</span>
            <span className="text-slate-800 font-mono">{patient.phone}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Attending Doctor</span>
            <span className="text-slate-800 font-medium">Dr. Rehan Ahmed</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Encounter Status</span>
            <span className="text-teal-800 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Active Follow up
            </span>
          </div>
        </div>
      </div>

      {/* 2. Vitals & Glycemic Biomarkers */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-teal-700">vital_signs</span>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Vitals &amp; Biomarkers
            </h3>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
            Metabolic Risk High
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Blood Pressure</span>
            <span className="font-bold text-slate-900">{patient.bloodPressure} mmHg</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Latest HbA1c</span>
            <span className="font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 inline-block mt-0.5">
              {patient.lastHbA1c} (Elevated)
            </span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Estimated Plasma Glucose</span>
            <span className="text-slate-800">172 mg/dL</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Body Mass Index (BMI)</span>
            <span className="text-slate-800">27.4 kg/m² (Overweight)</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Heart Rate</span>
            <span className="text-slate-800">76 bpm · Regular</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Smoking Status</span>
            <span className="text-slate-800 font-medium">{patient.smokerStatus}</span>
          </div>
        </div>
      </div>

      {/* 3. Ocular Examination & Acuity */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-teal-700">visibility</span>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Ocular Status &amp; Acuity
            </h3>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
            {patient.currentDiagnosis}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Primary Diagnosis</span>
            <span className="font-bold text-slate-900">{patient.condition}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Visual Acuity (OD)</span>
            <span className="font-semibold text-slate-900">20/40 (Snellen)</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Visual Acuity (OS)</span>
            <span className="font-semibold text-slate-900">20/20 (Snellen)</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Intraocular Pressure (IOP)</span>
            <span className="text-slate-800">OD: 16 mmHg · OS: 15 mmHg</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Pupil Diameter</span>
            <span className="text-slate-800">6.2 mm (Dilated with Tropicamide 1%)</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Progression Velocity</span>
            <span className="text-rose-700 font-bold">{patient.progressionVelocity}</span>
          </div>
        </div>
      </div>

      {/* 4. Medical History & Prescriptions */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-teal-700">medical_services</span>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              History &amp; Pharmacotherapy
            </h3>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
            2 Active Prescriptions
          </span>
        </div>
        <div className="space-y-2 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Systemic Conditions</span>
            <span className="text-slate-800">Type 2 Diabetes Mellitus (12 yrs duration) · Hypertension (6 yrs)</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Documented Allergies</span>
            <span className="text-emerald-800 font-semibold">{patient.allergies}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Active Medications</span>
            <div className="flex flex-wrap gap-1.5 mt-1">
              <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                Metformin 1000mg BID
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                Lisinopril 20mg QD
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
