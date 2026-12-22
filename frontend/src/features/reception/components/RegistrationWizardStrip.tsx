import React from 'react';

export interface RegistrationWizardStripProps {
  currentStep?: number;
}

/**
 * RegistrationWizardStrip — Workflow progression strip showing the 4 clinical intake stages.
 * Stage 1: Registration & Demographics (Active)
 * Stage 2: Symptom Interview (Pending)
 * Stage 3: Retinal Photography (Pending)
 * Stage 4: Route to Doctor (Pending)
 */
export const RegistrationWizardStrip: React.FC<RegistrationWizardStripProps> = ({ currentStep = 1 }) => {
  const steps = [
    { number: 1, title: 'Registration' },
    { number: 2, title: 'Interview' },
    { number: 3, title: 'Imaging' },
    { number: 4, title: 'Review' },
  ];

  return (
    <section className="w-full bg-white border-b border-[#E2E8F0] shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 overflow-x-auto">
        
        {/* Step Progression Indicators */}
        <div className="flex items-center space-x-2 sm:space-x-3 text-xs sm:text-sm">
          {steps.map((step, idx) => {
            const isActive = step.number === currentStep;
            const isCompleted = step.number < currentStep;

            return (
              <React.Fragment key={step.number}>
                <div
                  aria-current={isActive ? "step" : undefined}
                  className={`flex items-center shrink-0 space-x-1.5 sm:space-x-2 ${
                    isActive
                      ? 'text-primary font-semibold'
                      : isCompleted
                      ? 'text-[#0F766E] font-medium'
                      : 'text-[#475569] font-medium'
                  }`}
                >
                  <span
                    className={`w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full text-xs flex items-center justify-center font-semibold transition-all ${
                      isActive
                        ? 'bg-primary text-white shadow-2xs ring-2 ring-primary/20'
                        : isCompleted
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#F1F5F9] border border-[#CBD5E1] text-[#475569]'
                    }`}
                  >
                    {isCompleted ? (
                      <span aria-hidden="true" className="material-symbols-outlined text-[13px]">check</span>
                    ) : (
                      step.number
                    )}
                  </span>
                  <span className={`${isActive ? 'text-primary font-semibold' : 'text-[#475569]'} text-xs sm:text-sm`}>
                    {step.title}
                  </span>
                </div>

                {idx < steps.length - 1 && (
                  <span className="text-[#CBD5E1] font-light select-none text-xs">/</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Quiet Subtle Session Status */}
        <div className="hidden sm:flex items-center text-[11px] text-[#64748B] font-normal">
          <span>Session in progress</span>
        </div>

      </div>
    </section>
  );
};
