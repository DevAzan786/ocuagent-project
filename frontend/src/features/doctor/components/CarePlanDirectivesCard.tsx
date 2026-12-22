import React, { useState } from 'react';
import { CarePlanDirective } from '../types/signoff';

interface CarePlanDirectivesCardProps {
  directives: CarePlanDirective[];
  onToggleDirective: (id: string) => void;
  onAddDirective?: (text: string) => void;
}

export const CarePlanDirectivesCard: React.FC<CarePlanDirectivesCardProps> = ({
  directives,
  onToggleDirective,
  onAddDirective,
}) => {
  const [newDirectiveText, setNewDirectiveText] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDirectiveText.trim() || !onAddDirective) return;
    onAddDirective(newDirectiveText.trim());
    setNewDirectiveText('');
    setShowAddInput(false);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="material-symbols-outlined text-teal-700 text-[20px]">
            event_note
          </span>
          <h2 className="text-base font-semibold text-slate-900">
            Care Plan &amp; Scheduling Directives
          </h2>
        </div>
        <span className="text-xs font-medium text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200 whitespace-nowrap shrink-0 inline-flex items-center">
          Draft
        </span>
      </div>

      <p className="text-xs text-slate-500 mb-3">
        Review and edit the proposed care directives.
      </p>

      {/* Checklist */}
      <div className="space-y-2">
        {directives.map((directive) => (
          <label
            key={directive.id}
            className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 cursor-pointer transition-colors"
          >
            <input
              type="checkbox"
              checked={directive.checked}
              onChange={() => onToggleDirective(directive.id)}
              className="mt-0.5 rounded text-teal-700 focus:ring-teal-600 h-4 w-4 border-slate-300 transition-colors"
            />
            <span
              className={`text-xs leading-snug transition-colors ${
                directive.checked ? 'text-slate-800' : 'text-slate-400 line-through'
              }`}
            >
              {directive.label}
            </span>
          </label>
        ))}
      </div>

      {/* Add Custom Directive Input / Trigger */}
      <div className="pt-2 mt-2 border-t border-slate-100">
        {showAddInput ? (
          <form onSubmit={handleAdd} className="flex items-center gap-2">
            <input
              type="text"
              value={newDirectiveText}
              onChange={(e) => setNewDirectiveText(e.target.value)}
              placeholder="e.g. Schedule intraocular pressure re-check in 7 days..."
              className="flex-1 text-xs bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
              autoFocus
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-teal-700 text-white rounded text-xs font-semibold hover:bg-teal-800"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowAddInput(false)}
              className="p-1.5 text-slate-400 hover:text-slate-600 text-xs"
            >
              Cancel
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddInput(true)}
            className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-sm">add</span>
            <span>Add Custom Clinical Directive</span>
          </button>
        )}
      </div>
    </div>
  );
};
