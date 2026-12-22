import React from 'react';

interface AttendingPhysicianImpressionCardProps {
  doctorNotes: string;
  onNotesChange: (notes: string) => void;
}

export const AttendingPhysicianImpressionCard: React.FC<AttendingPhysicianImpressionCardProps> = ({
  doctorNotes,
  onNotesChange,
}) => {
  const clinicalSnippets = [
    'Clinical impression: ',
    'Findings reviewed: ',
    'Follow up plan: ',
    'Referral notes: ',
  ];

  const handleAppendSnippet = (snippet: string) => {
    if (!doctorNotes.trim()) {
      onNotesChange(snippet + '.');
    } else if (!doctorNotes.includes(snippet)) {
      onNotesChange(doctorNotes.trim() + `\n• ${snippet}.`);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-2xs space-y-3.5">
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
            <span aria-hidden="true" className="material-symbols-outlined text-[20px]">edit_note</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Attending Physician Clinical Impression &amp; Orders
              </h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                Review notes
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Clinical Snippets */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs text-slate-500 font-medium mr-1 select-none flex items-center gap-1">
          <span aria-hidden="true" className="material-symbols-outlined text-[15px] text-slate-400">bolt</span>
          <span>Quick insert:</span>
        </span>
        {clinicalSnippets.map((snippet) => (
          <button
            key={snippet}
            type="button"
            onClick={() => handleAppendSnippet(snippet)}
            className="text-xs font-medium text-slate-600 hover:text-teal-800 bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 rounded-md px-2.5 py-1 transition-colors cursor-pointer shadow-2xs"
            title={`Append "${snippet}" to impression notes`}
          >
            + {snippet}
          </button>
        ))}
      </div>

      {/* Main Textarea */}
      <div className="space-y-1.5">
        <label htmlFor="attending_notes" className="sr-only">
          Attending Physician Notes
        </label>
        <textarea
          id="attending_notes"
          rows={3}
          value={doctorNotes}
          onChange={(e) => onNotesChange(e.target.value)}
          className="w-full min-h-[80px] max-h-48 text-xs sm:text-sm text-slate-900 bg-slate-50/50 border border-slate-300 rounded-lg p-3 focus:bg-white focus:border-teal-700 focus:ring-1 focus:ring-teal-700 resize-y leading-relaxed transition-colors placeholder:text-slate-400"
          placeholder="Document clinical impression, diagnostic confirmation, laser/anti VEGF orders, or bespoke referral directives..."
        />
      </div>
    </div>
  );
};
