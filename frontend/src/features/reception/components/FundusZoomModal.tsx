import { useDialog } from '../../../components/common/useDialog';
import React, { useState } from 'react';
import { EyeScanData } from '../types/fundus';

interface FundusZoomModalProps {
  scan: EyeScanData | null;
  onClose: () => void;
}

export const FundusZoomModal: React.FC<FundusZoomModalProps> = ({ scan, onClose }) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showReticle, setShowReticle] = useState<boolean>(true);

  const dialog = useDialog(Boolean(scan), onClose);

  if (!scan) return null;

  return (
    <div {...dialog} aria-label="Fundus Zoom" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 text-white">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-md bg-teal-500/20 text-teal-400 font-bold text-xs flex items-center justify-center">
              {scan.eye}
            </span>
            <div>
              <h3 className="text-sm font-bold">{scan.title} — High Resolution Review</h3>
              <p className="text-[11px] text-slate-500 font-mono">{scan.fileName} · Gradability {scan.gradabilityScore}%</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Zoom Controls */}
            <div className="flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700 text-xs">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(1, z - 0.25))}
                className="px-2 py-1 text-slate-300 hover:text-white rounded"
                title="Zoom Out"
              >
                -
              </button>
              <span className="px-2 font-mono text-teal-400 font-semibold">{Math.round(zoomLevel * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                className="px-2 py-1 text-slate-300 hover:text-white rounded"
                title="Zoom In"
              >
                +
              </button>
            </div>

            {/* Toggle Reticle */}
            <button
              type="button"
              onClick={() => setShowReticle((r) => !r)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors ${
                showReticle
                  ? 'bg-teal-500/20 border-teal-500/40 text-teal-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[15px]">filter_center_focus</span>
              <span className="hidden sm:inline">Reticle</span>
            </button>

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              aria-label="Close review"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Viewport Display */}
        <div className="flex-1 bg-black p-6 flex items-center justify-center overflow-auto min-h-[420px]">
          <div
            className="relative rounded-full overflow-hidden transition-transform duration-200"
            style={{
              width: '420px',
              height: '420px',
              transform: `scale(${zoomLevel})`,
            }}
          >
            <img
              src={scan.imageUrl}
              alt="High-resolution retinal scan"
              className="w-full h-full object-cover select-none"
            />

            {showReticle && (
              <div className="absolute inset-0 pointer-events-none border border-teal-400/30 rounded-full flex items-center justify-center">
                <div className="w-24 h-24 border border-teal-400/40 rounded-full" />
                <div className="absolute w-full h-[1px] bg-teal-400/20" />
                <div className="absolute h-full w-[1px] bg-teal-400/20" />
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer info */}
        <div className="px-5 py-3 border-t border-slate-800 text-xs text-slate-500 flex items-center justify-between bg-slate-950">
          <span>Macula Centered · Posterior Pole View · Optical FOV 45°</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition"
          >
            Close Inspector
          </button>
        </div>

      </div>
    </div>
  );
};
