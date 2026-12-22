import { useDialog } from '../../../components/common/useDialog';
import React, { useState } from 'react';

interface InteractiveViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  overlayUrl?: string;
  patientName: string;
}

export const InteractiveViewerModal: React.FC<InteractiveViewerModalProps> = ({
  isOpen, onClose, imageUrl, overlayUrl, patientName,
}) => {
  const [activeLayer, setActiveLayer] = useState<'image' | 'overlay'>('image');
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const dialog = useDialog(isOpen, onClose);
  if (!isOpen) return null;

  const showOverlay = activeLayer === 'overlay' && Boolean(overlayUrl);
  return (
    <div {...dialog} aria-label="Authenticated retinal image viewer" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-sm" onClick={onClose}>
      <section className="bg-slate-900 border border-slate-700 rounded-2xl max-w-5xl w-full flex flex-col max-h-[92vh] text-white shadow-2xl overflow-hidden" onClick={event => event.stopPropagation()}>
        <header className="px-5 py-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold">Retinal image review</h2>
            <p className="text-xs text-slate-400 mt-1">{patientName} · clinician workspace</p>
          </div>
          <button aria-label="Close viewer" onClick={onClose} className="w-9 h-9 rounded-lg text-slate-300 hover:bg-slate-800">✕</button>
        </header>

        <div className="px-5 py-3 bg-slate-950/70 border-b border-slate-800 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setActiveLayer('image')} className={`px-3 py-2 rounded-md border text-xs font-semibold ${!showOverlay ? 'bg-teal-700 border-teal-500' : 'bg-slate-800 border-slate-700'}`}>
            Uploaded image
          </button>
          {overlayUrl && <button type="button" onClick={() => setActiveLayer('overlay')} className={`px-3 py-2 rounded-md border text-xs font-semibold ${showOverlay ? 'bg-teal-700 border-teal-500' : 'bg-slate-800 border-slate-700'}`}>
            Stored Grad-CAM overlay
          </button>}
          <span className="text-xs text-slate-400 ml-auto">Overlays show model attention and do not mark confirmed lesions.</span>
        </div>

        <div className="flex-1 overflow-auto bg-black p-4 sm:p-8 flex items-center justify-center min-h-[300px]">
          {!imageUrl || imageUnavailable ? (
            <p role="status" className="text-slate-300 text-sm">The authenticated image asset is unavailable. No substitute image is displayed.</p>
          ) : (
            <img
              src={showOverlay ? overlayUrl : imageUrl}
              alt={showOverlay ? 'Stored Grad-CAM attention overlay' : 'Uploaded retinal image'}
              crossOrigin="use-credentials"
              className="max-h-[70vh] max-w-full object-contain rounded-lg"
              onError={() => setImageUnavailable(true)}
            />
          )}
        </div>

        <footer className="px-5 py-3 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>{showOverlay ? 'Server-generated attention overlay' : 'Original uploaded asset'}</span>
          <button type="button" onClick={onClose} className="h-9 px-4 bg-teal-700 hover:bg-teal-600 text-white rounded-lg font-semibold">Close</button>
        </footer>
      </section>
    </div>
  );
};
