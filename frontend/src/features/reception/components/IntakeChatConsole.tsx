import React, { useState, useRef, useEffect } from 'react';
import { clinicalService } from '../../../services/clinicalService';
import { ChatMessage } from '../types/intakeChat';
import { useDemoRevision } from '../../../hooks/useDemoRevision';

interface IntakeChatConsoleProps {
  mrn: string;
  inputValue: string;
  onInputChange: (value: string, saved?: boolean) => void;
}

export const IntakeChatConsole: React.FC<IntakeChatConsoleProps> = ({
  mrn, inputValue, onInputChange,
}) => {
  const serviceRevision = useDemoRevision();
  const [messages, setMessages] = useState<ChatMessage[]>(() => clinicalService.getMessages(mrn));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const extraction = clinicalService.getIntakeSummary(mrn);
  const patient = clinicalService.getPatient(mrn);
  const isRecording = false;
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const summaryCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMessages(clinicalService.getMessages(mrn)); }, [mrn, serviceRevision]);

  // Auto-scroll to bottom / summary card on mount and updates
  useEffect(() => {
    const stream = messagesEndRef.current?.parentElement;
    if (stream) stream.scrollTop = stream.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isSaving) return;
    setIsSaving(true);
    setError('');
    const message: ChatMessage = {
      id: crypto.randomUUID(), sender: 'patient', text: inputValue.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      subtext: 'Facilitator Input',
      avatarText: patient.name.split(' ').map(part => part[0]).join('').slice(0, 2),
    };
    try {
      const next = [...messages, message];
      await clinicalService.saveMessages(mrn, next);
      setMessages(next);
      onInputChange('', true);
    } catch (reason) { setError((reason as Error).message); }
    finally { setIsSaving(false); }
  };

  const handleQuickInquiry = (promptText: string) => {
    onInputChange(inputValue ? `${inputValue}\n${promptText}` : promptText);
  };

  const toggleRecording = () => setError('Voice dictation is not connected yet. Enter the patient response below.');

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col min-h-[640px] overflow-hidden">
      
      {/* Console Header Bar */}
      <div className="px-4 sm:px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-2.5 bg-slate-50/80">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span aria-hidden="true" className="material-symbols-outlined text-primary text-[18px]">smart_toy</span>
          <h3 className="text-sm font-semibold text-slate-900 tracking-tight">Intake Agent</h3>
        </div>
      </div>

      {/* Dialogue Message Stream */}
      <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto flex-1 max-h-[560px] bg-slate-50/40 subtle-scroll">
        
        {messages.length === 0 && <p className="text-sm text-slate-500">Start the intake conversation by recording the patient response below.</p>}
        {messages.map((msg) => {
          const isAi = msg.sender === 'ai';

          if (isAi) {
            return (
              <div key={msg.id} className="flex items-start gap-2.5 max-w-[85%] sm:max-w-[70%]">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0 mt-0.5 shadow-2xs">
                  <span aria-hidden="true" className="material-symbols-outlined text-[15px]">smart_toy</span>
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="bg-white border border-slate-200 text-slate-900 px-3.5 py-2.5 sm:px-4 sm:py-2.5 rounded-xl shadow-2xs text-xs sm:text-[13.5px] leading-relaxed">
                    {msg.text}
                  </div>
                  <div className="text-[10px] text-slate-500 pl-1 font-normal">
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-start gap-2.5 max-w-[85%] sm:max-w-[70%] ml-auto justify-end group">
              <div className="space-y-1 min-w-0 text-right">
                <div className="bg-[#0E7490] text-white px-3.5 py-2.5 sm:px-4 sm:py-2.5 rounded-xl shadow-2xs text-xs sm:text-[13.5px] leading-relaxed text-left">
                  {msg.text}
                </div>
                <div className="text-[10px] text-slate-500 pr-1 flex items-center justify-end gap-1 font-normal">
                  <span>{msg.timestamp}</span>
                  {msg.subtext && (
                    <span className="hidden group-hover:inline text-slate-500">· {msg.subtext}</span>
                  )}
                  <span aria-hidden="true" className="material-symbols-outlined text-[12px] text-teal-600 font-bold">check</span>
                </div>
              </div>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-teal-800 text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                {msg.avatarText || 'PT'}
              </div>
            </div>
          );
        })}

        {/* Live Embedded "Patient Intake Summary" Box */}
        <div
          ref={summaryCardRef}
          className="bg-white rounded-xl border border-slate-200 shadow-2xs p-3.5 my-2.5"
        >
          <div className="flex items-center gap-1.5 pb-2.5 border-b border-slate-100">
            <span aria-hidden="true" className="material-symbols-outlined text-teal-700 text-[18px]">fact_check</span>
            <h4 className="text-xs sm:text-sm font-semibold text-slate-900">Patient Intake Summary</h4>
          </div>

          {extraction.unavailable && (
            <div role="status" className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
              <span>Automated intake summary is unavailable. No clinical facts were inferred.</span>
              <button
                type="button"
                className="font-semibold underline underline-offset-2"
                onClick={() => { void clinicalService.loadIntake(mrn).catch(reason => setError((reason as Error).message)); }}
              >
                Retry summary
              </button>
            </div>
          )}

          {/* Structured Extraction Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2.5">
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-500 uppercase font-medium block mb-0.5">Primary Symptom</span>
              <span className="text-xs text-slate-800 font-semibold">{extraction.primarySymptom}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-500 uppercase font-medium block mb-0.5">Progression</span>
              <span className="text-xs text-slate-800 font-semibold">{extraction.progression}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-500 uppercase font-medium block mb-0.5">Night Vision</span>
              <span className="text-xs text-slate-800 font-semibold">{extraction.nightVision}</span>
            </div>
            <div className="bg-rose-50/60 p-2.5 rounded-lg border border-rose-100">
              <span className="text-[10px] text-rose-700 uppercase font-medium block mb-0.5">Risk Class</span>
              <span className="text-xs text-rose-800 font-bold">{extraction.riskClass}</span>
            </div>
          </div>
        </div>

        <div ref={messagesEndRef} />
      </div>

      {/* Input & Facilitator Action Bar */}
      <div className="p-3.5 sm:p-4 border-t border-slate-200 bg-white space-y-2.5">
        
        {/* Preset Prompt Chips — Horizontally scrollable row with muted label */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-slate-500 custom-scroll">
          <span className="text-[11px] text-slate-500 font-medium shrink-0">Quick inquiries:</span>
          <button
            type="button"
            onClick={() => handleQuickInquiry('Check blood glucose levels and fasting status')}
            className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors shrink-0 whitespace-nowrap"
          >
            Blood glucose levels
          </button>
          <button
            type="button"
            onClick={() => handleQuickInquiry('Check eye pain, pressure, or headache')}
            className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors shrink-0 whitespace-nowrap"
          >
            Eye pain / pressure
          </button>
          <button
            type="button"
            onClick={() => handleQuickInquiry('Confirm diabetes and blood pressure medication adherence')}
            className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors shrink-0 whitespace-nowrap"
          >
            Medication adherence
          </button>
        </div>

        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
        {/* Input Bar */}
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <button
            type="button"
            onClick={toggleRecording}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg border flex items-center justify-center transition-colors shrink-0 ${
              isRecording
                ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse'
                : 'border-slate-300 hover:bg-slate-100 text-slate-600'
            }`}
            title={isRecording ? 'Stop Recording' : 'Voice Dictation'}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[19px]">mic</span>
          </button>

          <input
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            aria-label="Facilitator notes or patient response" placeholder="Facilitator notes or patient response..."
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-slate-400"
          />

          <button
            type="submit" disabled={isSaving || !inputValue.trim()} aria-label="Send Message"
            className="h-9 sm:h-10 px-3.5 sm:px-4 rounded-lg bg-primary hover:bg-[#004f49] text-white flex items-center justify-center transition-colors shrink-0 shadow-xs active:scale-95"
            title="Send Message"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">send</span>
          </button>
        </form>

      </div>

    </section>
  );
};
