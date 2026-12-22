import React from 'react';
import { EyeScanData } from '../types/fundus';

interface BilateralScanCardProps {
  scan: EyeScanData;
  onInspectZoom: (scan: EyeScanData) => void;
  onRecapture: (scan: EyeScanData) => void;
}

export const BilateralScanCard: React.FC<BilateralScanCardProps> = ({
  scan,
  onInspectZoom,
  onRecapture,
}) => {
  return (
    <article className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
      <div>
        
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex items-center justify-center shadow-2xs">
              {scan.eye}
            </span>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              {scan.title} <span className="font-normal text-xs text-slate-500">({scan.latinName})</span>
            </h2>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${scan.statusBadge.bg} border ${scan.statusBadge.border} ${scan.statusBadge.text}`}
          >
            {scan.statusBadge.label}
          </span>
        </div>

        {/* Optical Viewport with fixed aspect ratio, dark padding, and cropped chrome */}
        <div className="mt-4 relative bg-[#0b0f19] rounded-xl p-4 flex items-center justify-center overflow-hidden border border-slate-900 shadow-inner group aspect-[4/3] sm:aspect-[16/10]">
          
          {/* Subtle Corner Polarity Tag */}
          <div className="absolute top-3 left-3 bg-slate-950/80 text-slate-300 text-xs font-mono font-semibold px-2 py-0.5 rounded border border-slate-800 z-10">
            {scan.eye}
          </div>

          {/* Single Zoom Icon Button on Image */}
          <button
            type="button"
            onClick={() => onInspectZoom(scan)}
            className="absolute bottom-3 right-3 p-2 bg-slate-900/80 hover:bg-slate-900 text-white rounded-lg border border-slate-700/80 shadow-md transition-all active:scale-95 z-10"
            title="Inspect Zoomed View"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">zoom_in</span>
          </button>

          {/* Centered Circular Retinal Viewport (Crops out UI chrome) */}
          <div className="relative w-60 h-60 sm:w-68 sm:h-68 rounded-full overflow-hidden bg-black flex items-center justify-center ring-2 ring-slate-800 shadow-2xl">
            <img
              src={scan.imageUrl}
              alt={`Clinical fundus photograph of ${scan.title}`}
              className="w-full h-full object-cover scale-110 select-none pointer-events-none"
              loading="lazy"
            />

            {/* Subtle Alignment Reticle */}
            <div className="absolute inset-0 pointer-events-none border border-teal-500/20 rounded-full flex items-center justify-center">
              <div className="w-16 h-16 border border-teal-400/30 rounded-full" />
              <div className="absolute w-full h-[1px] bg-teal-400/10" />
              <div className="absolute h-full w-[1px] bg-teal-400/10" />
            </div>
          </div>

        </div>

        {/* Simplified File Info Bar */}
        <p className="mt-3 text-xs text-slate-500 font-mono">
          {scan.fileName} · {scan.fileSize}
        </p>

        {/* Compact Merged Quality Section */}
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-semibold">
            <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-emerald-600">check_circle</span>
            <span>Optimal quality · {scan.gradabilityScore}% gradability</span>
          </div>

          {/* Inline Check Items */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-0.5">
            <div className="flex items-center gap-1">
              <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-emerald-600">check</span>
              <span>Illumination: {scan.illumination}</span>
            </div>
            <div className="flex items-center gap-1">
              <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-emerald-600">check</span>
              <span>Centration: {scan.macularCentration}</span>
            </div>
            <div className="flex items-center gap-1">
              <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-emerald-600">check</span>
              <span>Clarity: {scan.fieldClarity}%</span>
            </div>
          </div>
        </div>

      </div>

      {/* Card Action — Single Left-Aligned Re-capture Button */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-start">
        <button
          type="button"
          onClick={() => onRecapture(scan)}
          className="h-9 px-3.5 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition active:scale-[0.98] shadow-2xs inline-flex items-center gap-1.5"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">refresh</span>
          <span>Re-capture</span>
        </button>
      </div>
    </article>
  );
};
