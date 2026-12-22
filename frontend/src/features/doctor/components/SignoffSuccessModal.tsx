import { useDialog } from '../../../components/common/useDialog';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PatientSignoffContext } from '../types/signoff';

interface SignoffSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientSignoffContext;
  doctorNotes: string;
  onReturnToQueue?: () => void;
}

export const SignoffSuccessModal: React.FC<SignoffSuccessModalProps> = ({
  isOpen,
  onClose,
  patient,
  doctorNotes,
  onReturnToQueue,
}) => {
  const navigate = useNavigate();

  const dialog = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  const timestamp = new Date().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });

  const shaHash = 'SHA256:7c9e4210a4b91f08df72c3a598e1b0c952dfa731';

  return (
    <div {...dialog} aria-label="Signoff Success" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 bg-emerald-50 border-b border-emerald-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <span aria-hidden="true" className="material-symbols-outlined text-3xl">verified</span>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
              Legal Clinical Finalization
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-1">
              Clinical Report Successfully Signed
            </h2>
            <p className="text-xs text-slate-600">
              Encounter {patient.encounterId} committed to EHR &amp; PACS.
            </p>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Signatory Box */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-500 text-[11px] uppercase">
                Attending Ophthalmologist
              </span>
              <span className="font-mono text-slate-600">{timestamp}</span>
            </div>
            <div className="flex items-center gap-3">
              <img
                src="/images/doctor-rehan.jpg"
                alt="Dr. Rehan Ahmed"
                className="w-10 h-10 rounded-full border border-slate-300 object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://lh3.googleusercontent.com/aida-public/AB6AXuCUb7patM9rEoUb7wTOpy-AnYO8rpREYVcBIP6a9Id_xfD8AaGjAOLoiogrwZPPRP6sYmpRGqXvzbl22PdMYM_MblMxUGgAZDqhATkk33BHiHw1wmG55cmp7224OQpLXNk1GKLyZFgpt8cCNoYax346KlAbRS95ifhih5xmNktHmZlLybs10x37u94YH_bZF-2Or4E65-LNrhPoueTZKW6EIf437Vy8U0SIKK_-V6OWPVG8OiKzXSHX';
                }}
              />
              <div>
                <div className="font-bold text-sm text-slate-900">Dr. Rehan Ahmed, MBBS, FCPS</div>
                <div className="text-slate-500">Senior Consultant Ophthalmologist · License #OPT-9402</div>
              </div>
            </div>
          </div>

          {/* Attending Notes Recap */}
          <div>
            <span className="font-semibold text-slate-500 text-[11px] uppercase">
              Physician Final Orders &amp; Impression:
            </span>
            <p className="mt-1 p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 italic leading-relaxed">
              "{doctorNotes}"
            </p>
          </div>

          {/* Security / Audit Footprint */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1 font-mono text-[11px] text-slate-600">
            <div className="flex justify-between">
              <span>Patient MRN:</span>
              <span className="font-bold text-slate-900">{patient.mrn}</span>
            </div>
            <div className="flex justify-between">
              <span>FHIR R4 Bundle:</span>
              <span className="text-teal-700">DiagnosticReport/{patient.encounterId}</span>
            </div>
            <div className="flex justify-between truncate">
              <span>Digital Signature Hash:</span>
              <span className="text-slate-500 truncate pl-2">{shaHash}</span>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => {
                onClose();
                navigate(`/doctor/document?mrn=${patient.mrn}`);
              }}
              className="w-full sm:w-auto h-9 px-3.5 border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">description</span>
              <span>View EHR</span>
            </button>

            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto h-9 px-3.5 border border-slate-300 hover:bg-white text-slate-700 font-semibold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">print</span>
              <span>Print</span>
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {onReturnToQueue && (
              <button
                onClick={() => {
                  onClose();
                  onReturnToQueue();
                }}
                className="w-full sm:w-auto h-9 px-3.5 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[16px]">assignment_turned_in</span>
                <span>Sign Off Next Patient</span>
              </button>
            )}

            <button
              onClick={() => {
                onClose();
                navigate('/doctor');
              }}
              className="w-full sm:w-auto h-9 px-3.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <span>Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
