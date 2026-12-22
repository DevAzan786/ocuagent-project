import React, { useState } from 'react';

interface SignatureCertificationCardProps {
  hash?: string;
}

export const SignatureCertificationCard: React.FC<SignatureCertificationCardProps> = ({ hash }) => {
  const [copied, setCopied] = useState(false);
  const fullHash = hash || 'e4a7f920bc881f5e8293910c89a77198b25d08b39401bfd7ea368e734c5688ab';
  const truncatedHash = `SHA-256: ${fullHash.slice(0, 4)}...${fullHash.slice(-4)}`;

  const handleCopyHash = () => {
    navigator.clipboard.writeText(fullHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="sign-off"
      className="bg-white border border-slate-200/90 rounded-xl p-5 sm:p-6 shadow-2xs print-break-avoid"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Left Column: QR Code + Truncated Hash + Copy Button + Verification Line */}
        <div className="flex items-center gap-4 border-b md:border-b-0 md:border-r border-slate-100 pb-5 md:pb-0 md:pr-6">
          {/* High-contrast QR Code Container */}
          <div className="w-16 h-16 sm:w-18 sm:h-18 p-1.5 bg-white border border-slate-200 rounded-lg shrink-0 flex items-center justify-center shadow-2xs">
            <svg
              className="w-full h-full text-slate-800"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-label="Document Verification QR Code"
            >
              <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm14-2h4v2h-4v-2zm-4 0h2v4h-2v-4zm2 4h2v4h-2v-4zm2 2h4v2h-4v-2zm-6 2h2v2h-2v-2z" />
            </svg>
          </div>

          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              <span className="text-xs font-semibold text-slate-900">
                Cryptographically Sealed
              </span>
            </div>

            {/* Truncated Hash with copy action */}
            <div className="flex items-center gap-1.5">
              <span
                className="font-mono text-[11px] text-slate-600 bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded select-all"
                title={fullHash}
              >
                {truncatedHash}
              </span>
              <button
                type="button"
                onClick={handleCopyHash}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors no-print"
                title="Copy full cryptographic SHA-256 hash"
                aria-label="Copy document hash"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[15px]">
                  {copied ? 'check' : 'content_copy'}
                </span>
              </button>
              {copied && (
                <span className="text-[10px] text-emerald-700 font-semibold animate-fadeIn">
                  Copied!
                </span>
              )}
            </div>

            <p className="text-[11px] text-slate-500 leading-tight">
              HL7 FHIR R4 Bundle · Report bundle
            </p>
          </div>
        </div>

        {/* Right Column: Signature + Credentials + Electronic Sign-off line */}
        <div className="flex flex-col justify-center space-y-1 sm:pl-2">
          {/* Subtle handwriting signature */}
          <div className="h-10 flex items-center">
            <span
              style={{ fontFamily: "'Caveat', cursive" }}
              className="text-3xl text-teal-950 font-bold select-none tracking-wide"
            >
              Dr. Rehan Ahmed
            </span>
          </div>

          {/* Name & Credentials */}
          <div className="font-semibold text-slate-900 text-xs">
            Dr. Rehan Ahmed, MBBS, FCPS (Ophthalmology)
          </div>

          {/* License Details */}
          <div className="text-[11px] text-slate-500 font-normal">
            Senior Consultant Vitreoretinal Surgeon · GMC #7481902 · PMDC #44910 S
          </div>

          {/* Verification Timestamp */}
          <div className="pt-1 flex items-center gap-1 text-[11px] text-emerald-800 font-medium">
            <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-emerald-600">
              verified
            </span>
            <span>Electronic signature pending</span>
          </div>
        </div>
      </div>
    </section>
  );
};
