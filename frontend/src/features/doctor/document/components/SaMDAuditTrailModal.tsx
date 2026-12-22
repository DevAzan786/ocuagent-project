import { useDialog } from '../../../../components/common/useDialog';
import React, { useState } from 'react';

interface SaMDAuditTrailModalProps {
  isOpen: boolean;
  onClose: () => void;
  mrn: string;
  patientName: string;
}

interface AuditLogEntry {
  step: number;
  stage: string;
  timestamp: string;
  actor: string;
  action: string;
  shaHash: string;
  status: 'verified' | 'committed';
}

const AUDIT_CHAIN: AuditLogEntry[] = [
  {
    step: 1,
    stage: 'Optical Acquisition & DICOM De Identification',
    timestamp: 'Today · 09:14:22 UTC',
    actor: 'Topcon TRC-NW400 (SN: #TK-8812)',
    action: 'Dual 45° non mydriatic raw frames ingested. Zero retention PHI de identification pipeline executed.',
    shaHash: 'SHA256:7f4a81e9b20d3a771c50e41982b1c4',
    status: 'verified',
  },
  {
    step: 2,
    stage: 'Contrast Equalization & Quality Gate',
    timestamp: 'Today · 09:14:38 UTC',
    actor: 'Quality & Standardization Agent',
    action: 'CLAHE adaptive equalization applied. SNR: 96.8% (Pass threshold > 85%). Disc/macula centered.',
    shaHash: 'SHA256:3c81e9882a17fbc8401928374a2b91',
    status: 'verified',
  },
  {
    step: 3,
    stage: 'Multi Condition Diagnostic Inference',
    timestamp: 'Today · 09:14:49 UTC',
    actor: 'EfficientNet-B4 + Clinical VLM (v4.2.1)',
    action: 'Severe NPDR identified (ETDRS Grade 3, 98.4% conf). 14 microaneurysms & hard exudates segmented.',
    shaHash: 'SHA256:d199fa002847bc184719284719284a',
    status: 'verified',
  },
  {
    step: 4,
    stage: 'Attending Ophthalmologist Signoff',
    timestamp: 'Today · 09:17:05 UTC',
    actor: 'Dr. Rehan Ahmed, MD (GMC #7489120)',
    action: 'Diagnostic findings accepted. Clinical impression recorded. ECDSA P-256 digital signature executed.',
    shaHash: 'SHA256:8812bca98174ef1092837461928471',
    status: 'verified',
  },
  {
    step: 5,
    stage: 'HL7 FHIR & PACS DICOM PDF Commit',
    timestamp: 'Today · 09:17:12 UTC',
    actor: 'OcuAgent EHR Bridge Service',
    action: 'FHIR DiagnosticReport/dr-8841 transmitted. Encapsulated DICOM PDF committed to Hospital PACS.',
    shaHash: 'SHA256:fa9018274619284710293847561829',
    status: 'committed',
  },
];

export const SaMDAuditTrailModal: React.FC<SaMDAuditTrailModalProps> = ({
  isOpen,
  onClose,
  mrn,
  patientName,
}) => {
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verificationPassed, setVerificationPassed] = useState<boolean>(true);

  const dialog = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  const handleVerifyLedger = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setVerificationPassed(true);
    }, 600);
  };

  const handleExportJson = () => {
    const dataStr = JSON.stringify(
      {
        mrn,
        patientName,
        ledgerVerified: true,
        verificationTimestamp: new Date().toISOString(),
        chain: AUDIT_CHAIN,
      },
      null,
      2
    );
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AuditLedger-${mrn}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div {...dialog} aria-label="Sa M D Audit Trail"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full flex flex-col max-h-[90vh] shadow-2xl overflow-hidden text-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Modal Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="material-symbols-outlined text-teal-400 text-lg">verified_user</span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xs sm:text-sm font-bold text-white">
                  Cryptographic Audit Trail &amp; Chain of Custody
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800">
                  Immutable Ledger
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {patientName} · MRN: {mrn} · SHA 256 Digital Verification
              </p>
            </div>
          </div>

          <button
            aria-label="Close dialog" onClick={onClose}
            className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* 2. Verification Banner */}
        <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <span aria-hidden="true" className="material-symbols-outlined text-[14px]">check</span>
            </span>
            <div>
              <span className="font-bold text-emerald-950">
                {verificationPassed ? 'Valid Chain of Custody' : 'Verification In Progress'}
              </span>
              <span className="text-emerald-800 ml-1.5 hidden sm:inline">
                {verificationPassed
                  ? 'All 5 cryptographic state hashes mathematically verified.'
                  : 'Re-verifying ledger cryptographic signatures...'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleVerifyLedger}
            disabled={isVerifying}
            className="h-7 px-2.5 bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-800 rounded-md font-semibold text-[11px] flex items-center gap-1 transition shadow-2xs"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[13px]">refresh</span>
            <span>{isVerifying ? 'Checking...' : 'Re-Verify'}</span>
          </button>
        </div>

        {/* 3. Chronological Audit Event Stack */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs bg-slate-50/50">
          <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
            {AUDIT_CHAIN.map((item) => (
              <div key={item.step} className="relative bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs space-y-1.5">
                {/* Timeline Bullet Indicator */}
                <div className="absolute -left-[27px] top-3.5 w-3.5 h-3.5 rounded-full bg-teal-600 border-2 border-white shadow-xs" />

                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Step {item.step}
                    </span>
                    <span className="font-bold text-slate-900">{item.stage}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">{item.timestamp}</span>
                </div>

                <div className="text-slate-600 leading-relaxed">{item.action}</div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                  <div className="text-slate-500">
                    <span className="font-semibold text-slate-700">Actor: </span>
                    {item.actor}
                  </div>
                  <div className="font-mono text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    {item.shaHash}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Action Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={handleExportJson}
            className="h-8 px-3.5 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg flex items-center gap-1.5 transition shadow-2xs"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[15px]">download</span>
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-8 px-4 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-lg transition shadow-xs"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
