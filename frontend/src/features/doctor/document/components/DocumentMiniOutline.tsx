import React, { useEffect, useState } from 'react';

interface OutlineItem {
  id: string;
  label: string;
  icon: string;
}

const SECTIONS: OutlineItem[] = [
  { id: 'summary', label: 'Summary', icon: 'flag' },
  { id: 'patient', label: 'Patient Info', icon: 'person' },
  { id: 'history', label: 'History', icon: 'history_edu' },
  { id: 'imaging', label: 'Imaging', icon: 'photo_camera' },
  { id: 'biomarkers', label: 'Biomarkers', icon: 'bar_chart' },
  { id: 'care-plan', label: 'Care Plan', icon: 'checklist' },
  { id: 'sign-off', label: 'Sign Off', icon: 'draw' },
];

export const DocumentMiniOutline: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('summary');

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;

      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const sectionEl = document.getElementById(SECTIONS[i].id);
        if (sectionEl) {
          const top = sectionEl.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(SECTIONS[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -70;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Document Outline"
      className="hidden xl:block w-36 shrink-0 sticky top-20 self-start no-print select-none text-xs"
    >
      <div className="text-[10px] uppercase font-bold tracking-wider text-slate-600 mb-2 px-2 flex items-center gap-1.5">
        <span aria-hidden="true" className="material-symbols-outlined text-[13px]">toc</span>
        <span>Outline</span>
      </div>

      <div className="space-y-0.5 border-l border-slate-200">
        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => scrollToSection(sec.id)}
              className={`w-full text-left pl-3 py-1.5 text-xs transition-colors flex items-center gap-2 relative -ml-px ${
                isActive
                  ? 'border-l-2 border-teal-700 text-teal-800 font-semibold bg-teal-50/50 rounded-r-md'
                  : 'text-slate-600 hover:text-slate-800 hover:border-l-2 hover:border-slate-300'
              }`}
            >
              <span aria-hidden="true"
                className={`material-symbols-outlined text-[14px] ${
                  isActive ? 'text-teal-700' : 'text-slate-400'
                }`}
              >
                {sec.icon}
              </span>
              <span className="truncate">{sec.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
