import React from 'react';
import { AIFinding } from '../types/signoff';

interface PrimaryFindingCardProps {
  finding: AIFinding;
  onOpenInteractiveViewer: () => void;
}

export const PrimaryFindingCard: React.FC<PrimaryFindingCardProps> = ({
  finding,
  onOpenInteractiveViewer,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.04)]">
      {/* Standardized Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100 mb-5">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="material-symbols-outlined text-teal-700 text-[20px]">
            psychology
          </span>
          <h2 className="text-base font-semibold text-slate-900">
            Retinal model output
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium whitespace-nowrap">
          {finding.confidenceLabel}
        </span>
      </div>

      {/* Primary Diagnosis Headline & Standardized Pills */}
      <div className="mb-5">
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          {finding.diagnosisTitle}
        </h3>
        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          {finding.tags.map((tag) => {
            const variantClasses =
              tag.variant === 'teal'
                ? 'bg-teal-50 border-teal-200 text-teal-800'
                : tag.variant === 'amber'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : tag.variant === 'rose'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-slate-100 border-slate-200 text-slate-700';

            return (
              <span
                key={tag.label}
                className={`h-6 px-2.5 text-xs font-semibold rounded-full border inline-flex items-center whitespace-nowrap shrink-0 ${variantClasses}`}
              >
                {tag.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Retinal Image & Rationale */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start mb-5">
        {/* Thumbnail Snippet with Consistent Captions */}
        <div
          role={finding.thumbnailUrl ? 'button' : undefined}
          tabIndex={finding.thumbnailUrl ? 0 : undefined}
          onKeyDown={e => { if (finding.thumbnailUrl && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpenInteractiveViewer(); } }}
          onClick={finding.thumbnailUrl ? onOpenInteractiveViewer : undefined}
          className={`sm:col-span-4 relative rounded-lg overflow-hidden border border-slate-300 bg-black aspect-square shadow-xs group ${finding.thumbnailUrl ? 'cursor-pointer' : ''}`}
          title={finding.thumbnailUrl ? 'Open authenticated retinal image' : undefined}
        >
          <div className="absolute inset-0 flex items-center justify-center p-5 text-center text-xs text-slate-300">No authenticated retinal image is available for this encounter.</div>
          {finding.thumbnailUrl && <img
            alt="Uploaded retinal image"
            crossOrigin="use-credentials"
            className="relative w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-200"
            src={finding.thumbnailUrl}
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />}
          <div className="absolute bottom-2 left-2 bg-black/75 text-white text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded backdrop-blur-xs font-mono">
            {finding.lateralityLabel}
          </div>
          {finding.thumbnailUrl && <div className="absolute top-2 right-2 bg-slate-900/90 text-white text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded backdrop-blur-xs">Authenticated source image</div>}
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
            <span aria-hidden="true" className="material-symbols-outlined text-2xl">layers</span>
          </div>
        </div>

        {/* Explainable AI (XAI) Biomarker Rationale in Clean Bullets + Prominent Stat Blocks */}
        <div className="sm:col-span-8 flex flex-col gap-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 uppercase tracking-wider">
            <span aria-hidden="true" className="material-symbols-outlined text-teal-700 text-[18px]">
              biotech
            </span>
            <span>Model output context</span>
          </div>

          <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
            {finding.rationaleBullets.map((bullet, idx) => (
              <li key={idx}>{bullet}</li>
            ))}
          </ul>

        </div>
      </div>

      {/* Interactive Viewer Action */}
      <div className="flex items-center justify-end pt-3 border-t border-slate-100">
        {finding.thumbnailUrl && <button
          role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenInteractiveViewer(); } }}
          onClick={onOpenInteractiveViewer}
          className="h-8 px-3 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold text-xs whitespace-nowrap inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[15px]">layers</span>
          <span>{finding.overlayUrl ? 'Uploaded image and Grad-CAM overlay' : 'Review uploaded image'}</span>
        </button>
        }
      </div>
    </div>
  );
};
