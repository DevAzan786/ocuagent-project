import React from 'react';
import type { EhrPatientRecord, EhrBiomarker } from '../data/ehrPatientData';

interface BiomarkerTableProps {
  patient?: EhrPatientRecord;
}

const DEFAULT_BIOMARKERS: EhrBiomarker[] = [
  {
    id: 'od-1',
    eye: 'OD',
    biomarker: 'Intraretinal Microaneurysms',
    burden: 'Count: 42 lesions across 4 quadrants',
    confidence: 98.4,
    significance: 'Pathognomonic for active vascular leakage',
  },
  {
    id: 'od-2',
    eye: 'OD',
    biomarker: 'Hard Exudates (Lipid Deposition)',
    burden: 'Macular proximity (< 500µm from fovea)',
    confidence: 88.2,
    significance: 'High risk of Diabetic Macular Edema (DME)',
  },
  {
    id: 'od-3',
    eye: 'OD',
    biomarker: 'Venous Beading & Loops',
    burden: 'Present in 2 quadrants (superotemporal)',
    confidence: 91.5,
    significance: 'Fulfills 4-2-1 rule for severe NPDR',
  },
  {
    id: 'os-1',
    eye: 'OS',
    biomarker: 'Retinal Microvasculature',
    burden: 'Normal caliber, zero cotton wool spots',
    confidence: 96.1,
    significance: 'Stable baseline preservation',
  },
];

export const BiomarkerTable: React.FC<BiomarkerTableProps> = ({ patient }) => {
  const biomarkers = patient?.biomarkers || DEFAULT_BIOMARKERS;
  const odItems = biomarkers.filter((b) => b.eye === 'OD');
  const osItems = biomarkers.filter((b) => b.eye === 'OS');

  const getConfidenceStyle = (conf: number) => {
    if (conf >= 90) {
      return {
        barBg: 'bg-emerald-500',
        textColor: 'text-emerald-700',
        badgeBg: 'bg-emerald-50 border-emerald-200/80',
      };
    }
    if (conf >= 80) {
      return {
        barBg: 'bg-teal-600',
        textColor: 'text-teal-700',
        badgeBg: 'bg-teal-50 border-teal-200/80',
      };
    }
    return {
      barBg: 'bg-amber-500',
      textColor: 'text-amber-700',
      badgeBg: 'bg-amber-50 border-amber-200/80',
    };
  };

  const renderGroup = (items: EhrBiomarker[], groupTitle: string, groupEye: 'OD' | 'OS') => {
    if (items.length === 0) return null;
    const isOD = groupEye === 'OD';
    return (
      <React.Fragment key={groupEye}>
        {/* Subtle Group Subheader */}
        <tr className="bg-slate-50/70 border-y border-slate-200/80">
          <td colSpan={5} className="py-1.5 px-3.5">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isOD ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
              />
              <span className="text-[11px] font-semibold text-slate-700 tracking-wide">
                {groupTitle}
              </span>
            </div>
          </td>
        </tr>

        {items.map((row) => {
          const confStyle = getConfidenceStyle(row.confidence);
          return (
            <tr
              key={row.id}
              className="hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-b-0"
            >
              {/* Eye chip */}
              <td className="py-2.5 px-3.5 align-middle whitespace-nowrap">
                <span
                  className={`inline-flex items-center justify-center font-mono font-bold text-[10px] px-2 py-0.5 rounded ${
                    isOD
                      ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                      : 'bg-teal-50 text-teal-800 border border-teal-200/80'
                  }`}
                >
                  {row.eye}
                </span>
              </td>

              {/* Biomarker */}
              <td className="py-2.5 px-3.5 align-middle">
                <span className="font-medium text-slate-900 text-xs block">
                  {row.biomarker}
                </span>
              </td>

              {/* Burden */}
              <td className="py-2.5 px-3.5 align-middle text-slate-600 text-xs">
                {row.burden}
              </td>

              {/* Confidence: Thin bar + tabular-nums % */}
              <td className="py-2.5 px-3.5 align-middle whitespace-nowrap">
                <div className="flex items-center gap-2 min-w-[120px]">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${confStyle.barBg}`}
                      style={{ width: `${row.confidence}%` }}
                    />
                  </div>
                  <span
                    className={`font-mono font-semibold text-[11px] tabular-nums shrink-0 ${confStyle.textColor}`}
                  >
                    {row.confidence.toFixed(1)}%
                  </span>
                </div>
              </td>

              {/* Significance */}
              <td className="py-2.5 px-3.5 align-middle text-slate-600 text-xs">
                {row.significance}
              </td>
            </tr>
          );
        })}
      </React.Fragment>
    );
  };

  return (
    <section
      id="biomarkers"
      className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-4 print-break-avoid"
    >
      {/* Section Header with Consistent Style */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-baseline gap-1.5 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="w-5 h-5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex items-center justify-center shrink-0">
            3
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight leading-none">
              Quantitative Biomarker Extraction
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              AI Preliminary Model Confidence · Model v4.2 · Deep ResNet-50 Ensemble
            </p>
          </div>
        </div>

        <span className="text-[10px] text-slate-500 font-mono tracking-wide sm:text-right">
          ETDRS Validated Protocol
        </span>
      </div>

      {/* Horizontally Safe Aligned Table */}
      <div className="overflow-x-auto border border-slate-200/90 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/90 text-slate-600 border-b border-slate-200/90 text-[11px] font-semibold">
              <th className="py-2 px-3.5 w-14">Eye</th>
              <th className="py-2 px-3.5 min-w-[180px]">Biomarker Detected</th>
              <th className="py-2 px-3.5 min-w-[200px]">Quantitative Burden</th>
              <th className="py-2 px-3.5 min-w-[140px]">Confidence</th>
              <th className="py-2 px-3.5 min-w-[220px]">Clinical Significance</th>
            </tr>
          </thead>
          <tbody>
            {renderGroup(odItems, 'Right Eye (OD) · Quantitative Findings', 'OD')}
            {renderGroup(osItems, 'Left Eye (OS) · Quantitative Findings', 'OS')}
          </tbody>
        </table>
      </div>

      {/* Visible Neutral Disclaimer */}
      <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500">
        <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-slate-400 shrink-0">
          info
        </span>
        <p className="italic">
          AI generated findings, reviewed and signed by the attending ophthalmologist.
        </p>
      </div>
    </section>
  );
};
