import { useDialog } from '../../../components/common/useDialog';
import React, { useEffect, useState } from 'react';
import type { AvailabilitySlotInput } from '../types/schedule';

interface AddSlotModalProps {
  isOpen: boolean;
  selectedDate: Date;
  onClose: () => void;
  onAddSlot: (slot: AvailabilitySlotInput) => void | Promise<void>;
}

function localInputValue(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export const AddSlotModal: React.FC<AddSlotModalProps> = ({ isOpen, selectedDate, onClose, onAddSlot }) => {
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [resource, setResource] = useState('Retina clinic');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const dialog = useDialog(isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;
    const start = new Date(selectedDate);
    start.setHours(9, 0, 0, 0);
    const now = new Date();
    if (start.toDateString() === now.toDateString() && start <= now) {
      const nextQuarter = new Date(now);
      nextQuarter.setMinutes(Math.ceil((now.getMinutes() + 1) / 15) * 15, 0, 0);
      start.setTime(nextQuarter.getTime());
    }
    const end = new Date(start.getTime() + 20 * 60_000);
    setStartTime(localInputValue(start));
    setEndTime(localInputValue(end));
    setError('');
  }, [isOpen, selectedDate]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const start = new Date(startTime);
    const end = new Date(endTime);
    if (!resource.trim()) { setError('Enter the room or clinician resource.'); return; }
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start <= new Date() || end <= start) {
      setError('Choose a future start time and an end time after it.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onAddSlot({ resource: resource.trim(), startTime: start.toISOString(), endTime: end.toISOString() });
      onClose();
    } catch (cause) {
      setError((cause as Error).message || 'The availability could not be published.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div {...dialog} aria-label="Publish appointment availability" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <section className="bg-white w-full max-w-lg rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <header className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Publish appointment availability</h2>
            <p className="text-xs text-slate-600 mt-1">Patients can request an open slot from the mobile portal.</p>
          </div>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-100">×</button>
        </header>
        <form aria-busy={saving} onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-3">{error}</p>}
          <label className="block text-sm font-medium text-slate-700">
            Room or clinician
            <input value={resource} onChange={event => setResource(event.target.value)} maxLength={100} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-sm font-medium text-slate-700">
              Starts
              <input type="datetime-local" value={startTime} onChange={event => setStartTime(event.target.value)} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Ends
              <input type="datetime-local" value={endTime} onChange={event => setEndTime(event.target.value)} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
          </div>
          <p className="text-xs text-slate-500">Times use this device’s local timezone. Overlapping bookings or availability are rejected.</p>
          <footer className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-semibold">
              {saving ? 'Publishing…' : 'Publish availability'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
};
