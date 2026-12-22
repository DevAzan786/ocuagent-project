import React from 'react';

interface PatientContextStripProps {
  patientName?: string;
  demographics?: string;
  mrn?: string;
  indication?: string;
  cameraModel?: string;
}

export const PatientContextStrip: React.FC<PatientContextStripProps> = ({
  patientName = 'Patient',
  demographics,
  mrn,
  indication = 'Not recorded',
  cameraModel: _cameraModel,
}) => {
  return (
    <section className="w-full bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        
        {/* Patient Identity & Collapsed Indication */}
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
            {patientName}
          </h2>
          <p className="text-xs text-slate-600 mt-1">{demographics} <span className="font-mono">{mrn}</span></p>
          <p className="text-xs text-slate-600 max-w-xl mt-0.5">
            <span className="text-slate-500 font-medium">Primary Indication:</span> {indication}
          </p>
        </div>

        {/* Priority Flag & Camera Link */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span>Bilateral Imaging</span>
          </span>


        </div>

      </div>
    </section>
  );
};
