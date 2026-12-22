import { useDialog } from '../../../components/common/useDialog';
import React from 'react';

interface LongitudinalDeltaModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientName?: string;
  mrn?: string;
}

export const LongitudinalDeltaModal: React.FC<LongitudinalDeltaModalProps> = ({ isOpen, onClose, patientName = 'Selected patient', mrn = 'Not recorded' }) => {
  const dialog = useDialog(isOpen, onClose);
  if (!isOpen) return null;
  return (
    <div {...dialog} aria-label="Longitudinal image comparison" className="fixed inset-0 z-50 bg-slate-950/80 grid place-items-center p-4" onClick={onClose}>
      <section className="bg-white rounded-xl p-6 max-w-lg w-full text-slate-900 shadow-2xl" onClick={event => event.stopPropagation()}>
        <h2 className="font-semibold">Paired retinal images unavailable</h2>
        <p className="my-3 text-sm text-slate-600">{patientName} ({mrn}) does not have two verified encounter images linked for comparison. The viewer needs matched source images before it can show change over time.</p>
        <button type="button" className="text-teal-800 underline" onClick={onClose}>Close</button>
      </section>
    </div>
  );
};
