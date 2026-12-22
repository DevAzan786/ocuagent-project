import { useDialog } from '../../../components/common/useDialog';
import React, { useState } from 'react';
import { PatientSignoffContext } from '../types/signoff';

interface EmergencyReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientSignoffContext;
}

export const EmergencyReferralModal: React.FC<EmergencyReferralModalProps> = ({
  isOpen,
  onClose,
  patient,
}) => {
  const [urgency, setUrgency] = useState<'stat' | 'urgent' | 'routine'>('urgent');
  const [facility, setFacility] = useState<string>('moorfields');
  const [procedure, setProcedure] = useState<string>('anti_vegf');
  const [clinicalNotes, setClinicalNotes] = useState<string>(
    ''
  );
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [dispatchReceipt, setDispatchReceipt] = useState<{
    referenceId: string;
    timestamp: string;
    fhirStatus: string;
  } | null>(null);

  const dialog = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  const handleDispatch = () => {
    setIsDispatching(false);
    setDispatchReceipt(null);
    window.alert('Referral transmission is not connected. No referral was sent.');
  };

  const handleResetAndClose = () => {
    setDispatchReceipt(null);
    onClose();
  };

  return (
    <div {...dialog} aria-label="Emergency Referral"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-sm animate-fadeIn"
      onClick={handleResetAndClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto w-full flex flex-col shadow-2xl overflow-hidden text-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-rose-50 border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center shadow-xs">
              <span aria-hidden="true" className="material-symbols-outlined text-lg">local_hospital</span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-rose-950">
                Tertiary Hospital &amp; Vitreoretinal Referral Dispatcher
              </h2>
              <p className="text-[11px] text-rose-800">
                {patient.name} ({patient.mrn}) · Electronic HL7 FHIR ServiceRequest
              </p>
            </div>
          </div>

          <button
            aria-label="Close dialog" onClick={handleResetAndClose}
            className="w-7 h-7 flex items-center justify-center text-rose-400 hover:text-rose-700 hover:bg-rose-100 rounded-lg transition"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Dispatch Body */}
        {dispatchReceipt ? (
          /* Success Receipt View */
          <div className="p-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
              <span aria-hidden="true" className="material-symbols-outlined text-3xl">check_circle</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Referral Successfully Dispatched
              </h3>
              <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                Electronic referral bundled with DICOM series and AI decision support packet has been
                transmitted to the destination hospital triage queue.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs space-y-2 max-w-md mx-auto">
              <div className="flex justify-between">
                <span className="text-slate-500">Dispatch Reference:</span>
                <span className="font-mono font-bold text-teal-700">{dispatchReceipt.referenceId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transmission Time:</span>
                <span className="font-mono text-slate-700">{dispatchReceipt.timestamp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">HL7 FHIR Status:</span>
                <span className="text-emerald-700 font-semibold">{dispatchReceipt.fhirStatus}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="h-9 px-5 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs font-bold transition shadow-xs"
              >
                Close Dispatcher
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <div className="p-5 space-y-4 text-xs">
            {/* Urgency Level */}
            <div>
              <label className="font-bold text-slate-800 block mb-1.5 uppercase text-[10px] tracking-wider">
                Clinical Urgency Tier
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'stat', label: 'STAT (<24h)', sub: 'Surgical Emergency', border: 'border-red-400 bg-red-50 text-red-900' },
                  { id: 'urgent', label: 'Urgent (<72h)', sub: 'Anti VEGF / Laser', border: 'border-amber-400 bg-amber-50 text-amber-900' },
                  { id: 'routine', label: 'Routine (<2wks)', sub: 'Outpatient Clinic', border: 'border-slate-300 bg-slate-50 text-slate-800' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setUrgency(tier.id as typeof urgency)}
                    className={`p-2.5 rounded-lg border text-left transition ${
                      urgency === tier.id ? `${tier.border} ring-2 ring-teal-600 font-bold` : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold">{tier.label}</div>
                    <div className="text-[10px] text-slate-500">{tier.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Receiving Facility & Procedure */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-800 block mb-1 text-[11px]">
                  Receiving Specialty Eye Hospital
                </label>
                <select
                  value={facility}
                  onChange={(e) => setFacility(e.target.value)}
                  className="w-full h-9 bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-800 focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
                >
                  <option value="moorfields">Moorfields Eye Hospital (Vitreoretinal Hub)</option>
                  <option value="wills">Wills Eye Hospital (Retina Service)</option>
                  <option value="snec">Singapore National Eye Centre</option>
                  <option value="wilmer">Johns Hopkins Wilmer Eye Institute</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1 text-[11px]">
                  Requested Procedural Intervention
                </label>
                <select
                  value={procedure}
                  onChange={(e) => setProcedure(e.target.value)}
                  className="w-full h-9 bg-white border border-slate-300 rounded-lg px-2.5 text-xs text-slate-800 focus:border-teal-700 focus:ring-1 focus:ring-teal-700"
                >
                  <option value="anti_vegf">Intravitreal Anti VEGF (Aflibercept 2mg)</option>
                  <option value="vitrectomy">Pars Plana Vitrectomy (PPV) + Endolaser</option>
                  <option value="prp">Panretinal Photocoagulation (PRP)</option>
                  <option value="octa">Macular OCT Angiography &amp; FFA</option>
                </select>
              </div>
            </div>

            {/* Clinical Anamnesis Note */}
            <div>
              <label className="font-bold text-slate-800 block mb-1 text-[11px]">
                Attending Ophthalmologist Referral Directive
              </label>
              <textarea
                rows={3}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:border-teal-700 focus:ring-1 focus:ring-teal-700 resize-none"
              />
            </div>

            {/* Attached Telemetry Bundle Indicator */}
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-[11px] text-slate-600">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="material-symbols-outlined text-teal-600 text-base">attachment</span>
                <span>Attached: 2× Raw Fundus DICOMs · OcuAgent AI JSON · ETDRS Staging</span>
              </div>
              <span className="font-mono text-slate-500">28.4 MB</span>
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center justify-between border-t border-slate-200">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="h-9 px-3.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled title="Referral transmission requires the backend" onClick={handleDispatch}
                className="h-9 px-4 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-sm disabled:opacity-60"
              >
                {isDispatching ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Dispatching...</span>
                  </>
                ) : (
                  <>
                    <span aria-hidden="true" className="material-symbols-outlined text-[16px]">send</span>
                    <span>Dispatch Referral</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
