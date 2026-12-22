import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClinicianShell } from './components/ClinicianShell';
import { ClinicianStatsStrip } from './components/ClinicianStatsStrip';
import { UrgentCaseCard } from './components/UrgentCaseCard';
import { TriageDistributionCard } from './components/TriageDistributionCard';
import { ClinicScheduleCard } from './components/ClinicScheduleCard';
import { DailyScheduleModal } from './components/DailyScheduleModal';
import { RetinalImagePreviewModal } from './components/RetinalImagePreviewModal';
import { clinicalService } from '../../services/clinicalService';
import { useDemoRevision } from '../../hooks/useDemoRevision';
import { UrgentCase } from './types/dashboard';

export const ClinicianDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  useDemoRevision();
  const rows = clinicalService.listWorklist();
  const URGENT_CASES = clinicalService.listUrgent();
  const INITIAL_CLINICIAN_STATS = { patientsToday: rows.length, urgentReview: URGENT_CASES.length, readyForSignoff: rows.filter(p => !p.isClosed).length, completedDischarged: rows.filter(p => clinicalService.getReview(p.id).status === 'approved').length };
  const count = (priority: string) => rows.filter(p => p.priority === priority).length;
  const INITIAL_TRIAGE_DISTRIBUTION = { totalScans: rows.length, urgentCount: count('URGENT'), urgentPercent: count('URGENT') / rows.length * 100, moderateCount: count('MODERATE'), moderatePercent: count('MODERATE') / rows.length * 100, normalCount: count('ROUTINE'), normalPercent: count('ROUTINE') / rows.length * 100 };
  const CLINIC_SCHEDULE_SLOTS = clinicalService.listSchedule().map(p => ({ id: p.id, mrn: p.mrn, patientName: p.patientName, time: p.timeStart, visitReason: p.reason, eye: 'OU' as const, status: p.status === 'Done' ? 'Done' as const : p.isCurrent ? 'NOW' as const : 'Upcoming' as const }));

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClinic, setSelectedClinic] = useState('All Clinics');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'diabetic_retinopathy' | 'glaucoma' | 'amd'>('all');
  const [statsFilter, setStatsFilter] = useState<string>('');
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

  // Image preview state
  const [imagePreview, setImagePreview] = useState<{
    isOpen: boolean;
    url: string;
    patientName: string;
  }>({
    isOpen: false,
    url: '',
    patientName: '',
  });

  // Filter urgent cases based on search & category
  const filteredCases = useMemo(() => {
    return URGENT_CASES.filter((c) => {
      // Category filter
      if (selectedCategory !== 'all' && c.category !== selectedCategory) {
        return false;
      }

      // Search query filter
      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      return (
        c.patientName.toLowerCase().includes(q) ||
        c.mrn.toLowerCase().includes(q) ||
        c.aiDiagnosis.toLowerCase().includes(q) ||
        c.triggerReason.toLowerCase().includes(q) ||
        c.laterality.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery, URGENT_CASES]);

  const handleOpenExamination = (urgentCase: UrgentCase) => {
    // Navigate to doctor diagnostic review screen
    navigate(`/doctor/signoff?mrn=${urgentCase.mrn}`);
  };

  const handleReviewUrgentClick = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    const urgentSection = document.getElementById('urgent-cases-section');
    if (urgentSection) {
      urgentSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <ClinicianShell
      currentTab="dashboard"
      pageTitle="Clinician Portal"
      pageSubtitle="Eye OPD · Room 3"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      selectedClinic={selectedClinic}
      onSelectClinic={setSelectedClinic}
      urgentCount={INITIAL_CLINICIAN_STATS.urgentReview}
      moderateCount={INITIAL_CLINICIAN_STATS.readyForSignoff}
      onReviewUrgentClick={handleReviewUrgentClick}
      contentClassName="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto space-y-6"
    >
      {/* Stat Cards Row */}
      <ClinicianStatsStrip
        stats={INITIAL_CLINICIAN_STATS}
        selectedFilter={statsFilter}
        onFilterSelect={(filter) => {
          setStatsFilter(filter);
          if (filter === 'urgent') handleReviewUrgentClick();
          else if (filter === 'all') navigate('/doctor/schedule');
          else if (filter === 'signoff') navigate('/doctor/signoff');
          else if (filter === 'completed') navigate('/doctor/document');
        }}
      />

      {/* MAIN CONTENT AREA: 12-col grid split (8 cols left, 4 cols right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT COLUMN: col-span-8 */}
              <div id="urgent-cases-section" className="lg:col-span-8 space-y-5">
                {/* Section Header with Integrated Minimalist Filter */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse shrink-0"></span>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                      Urgent Cases
                    </h2>
                    <span className="text-xs font-semibold px-2 py-0.5 bg-red-50 text-red-700 rounded-full border border-red-200 whitespace-nowrap shrink-0">
                      {filteredCases.length} Pending
                    </span>
                  </div>

                  {/* Inline Segmented Filter (SaaS level compact tabs) */}
                  <div className="flex items-center gap-1.5 overflow-x-auto text-xs no-scrollbar">
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className={`h-7 px-2.5 rounded-md text-xs font-semibold transition whitespace-nowrap ${
                        selectedCategory === 'all'
                          ? 'bg-slate-900 text-white shadow-2xs'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      All ({URGENT_CASES.length})
                    </button>
                    <button
                      onClick={() => setSelectedCategory('diabetic_retinopathy')}
                      className={`h-7 px-2.5 rounded-md text-xs font-semibold transition whitespace-nowrap ${
                        selectedCategory === 'diabetic_retinopathy'
                          ? 'bg-teal-700 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      DR ({URGENT_CASES.filter(c => c.category === 'diabetic_retinopathy').length})
                    </button>
                    <button
                      onClick={() => setSelectedCategory('glaucoma')}
                      className={`h-7 px-2.5 rounded-md text-xs font-semibold transition whitespace-nowrap ${
                        selectedCategory === 'glaucoma'
                          ? 'bg-teal-700 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Glaucoma ({URGENT_CASES.filter(c => c.category === 'glaucoma').length})
                    </button>
                    <button
                      onClick={() => setSelectedCategory('amd')}
                      className={`h-7 px-2.5 rounded-md text-xs font-semibold transition whitespace-nowrap ${
                        selectedCategory === 'amd'
                          ? 'bg-teal-700 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      AMD ({URGENT_CASES.filter(c => c.category === 'amd').length})
                    </button>
                  </div>
                </div>

                {/* Urgent Cards Stack */}
                <div className="space-y-4">
                  {filteredCases.length === 0 ? (
                    <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-slate-500">
                      <span aria-hidden="true" className="material-symbols-outlined text-4xl text-slate-300 mb-2">
                        check_circle
                      </span>
                      <p className="text-sm font-semibold text-slate-700">No urgent cases match your filter</p>
                      <button
                        onClick={() => {
                          setSelectedCategory('all');
                          setSearchQuery('');
                        }}
                        className="mt-3 text-xs text-teal-700 font-semibold hover:underline"
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    filteredCases.map((urgentCase) => (
                      <UrgentCaseCard
                        key={urgentCase.id}
                        urgentCase={urgentCase}
                        onOpenExamination={handleOpenExamination}
                        onInspectImage={(url, name) =>
                          setImagePreview({ isOpen: true, url, patientName: name })
                        }
                      />
                    ))
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: col-span-4 */}
              <div className="lg:col-span-4 space-y-6">
                {/* Card 1: Today's Triage Distribution */}
                <TriageDistributionCard
                  distribution={INITIAL_TRIAGE_DISTRIBUTION}
                  selectedCategory={undefined}
                  onSelectCategory={(cat) => {
                    navigate(`/doctor/worklist?filter=${cat}`);
                  }}
                />

                {/* Card 2: Today's Clinic Schedule */}
                <ClinicScheduleCard
                  slots={CLINIC_SCHEDULE_SLOTS}
                  onOpenFullSchedule={() => navigate('/doctor/schedule')}
                  onSelectSlot={(slot) => {
                    const match = URGENT_CASES.find((c) => c.mrn === slot.mrn);
                    if (match) {
                      handleOpenExamination(match);
                    } else {
                      navigate(`/doctor/schedule`);
                    }
                  }}
                />
              </div>
            </div>

            {/* 4. MINIMAL SUBORDINATE WORKSTATION FOOTER */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
              <div>© 2026 OcuAgent Healthcare Systems</div>
              <div className="flex items-center gap-3">
                <span className="text-teal-700 font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse"></span>
                  Clinician Protocol Active
                </span>
              </div>
            </div>

            {/* 5. MODALS */}
            <DailyScheduleModal
              isOpen={scheduleModalOpen}
              onClose={() => setScheduleModalOpen(false)}
              slots={CLINIC_SCHEDULE_SLOTS}
              onSelectSlotPatient={(slot) => {
                const match = URGENT_CASES.find((c) => c.mrn === slot.mrn);
                if (match) {
                  handleOpenExamination(match);
                }
              }}
            />

            <RetinalImagePreviewModal
              isOpen={imagePreview.isOpen}
              onClose={() => setImagePreview({ isOpen: false, url: '', patientName: '' })}
              imageUrl={imagePreview.url}
              patientName={imagePreview.patientName}
            />
    </ClinicianShell>
  );
};
