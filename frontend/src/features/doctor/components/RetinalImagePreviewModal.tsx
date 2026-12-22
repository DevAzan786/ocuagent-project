import { useDialog } from '../../../components/common/useDialog';
import React from 'react';

interface RetinalImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  patientName: string;
}

export const RetinalImagePreviewModal: React.FC<RetinalImagePreviewModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  patientName,
}) => {
  const dialog = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div {...dialog} aria-label="Retinal Image Preview"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto w-full p-4 text-white shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="material-symbols-outlined text-teal-400">visibility</span>
            <span className="text-sm font-semibold">Retinal Photography · {patientName}</span>
          </div>
          <button
            aria-label="Close dialog" onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <div className="my-4 aspect-square max-h-[60vh] mx-auto rounded-xl overflow-hidden bg-black flex items-center justify-center border border-slate-800 shadow-inner">
          <img
            src={imageUrl}
            alt={patientName}
            className="w-full h-full object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/images/hero-fundus.jpg';
            }}
          />
        </div>

        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>Topcon TRC-NW400 Digital Optical Capture · 45° Non Mydriatic Field</span>
          <button
            aria-label="Close dialog" onClick={onClose}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
