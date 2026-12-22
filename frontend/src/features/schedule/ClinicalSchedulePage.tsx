import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClinicianShell } from '../doctor/components/ClinicianShell';
import { ScheduleToolbar } from './components/ScheduleToolbar';
import { AppointmentSlotRow } from './components/AppointmentSlotRow';
import { ActivePatientFocusCard } from './components/ActivePatientFocusCard';
import { RoomResourcesCard } from './components/RoomResourcesCard';
import { AddSlotModal } from './components/AddSlotModal';
import { PatientDossierDrawer } from '../doctor/components/PatientDossierDrawer';
import { PatientSignoffContext } from '../doctor/types/signoff';
import { clinicalService } from '../../services/clinicalService';
import { useDemoRevision } from '../../hooks/useDemoRevision';
import { AppointmentSlot, ActivePatientFocus, AvailabilitySlotInput } from './types/schedule';

export const ClinicalSchedulePage: React.FC = () => {
  const navigate = useNavigate();

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClinic, setSelectedClinic] = useState('Clinic');
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'resource'>('day');
  const [selectedFilter, setSelectedFilter] = useState('all');
  useDemoRevision();
  const slots = clinicalService.listSchedule();
  const MOCK_ROOM_RESOURCES = clinicalService.getRoomResources();
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [isAddSlotModalOpen, setIsAddSlotModalOpen] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentDateText = currentDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' });
  const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
  const datedSlots = slots.filter(slot => !slot.startsAt || new Date(slot.startsAt).toLocaleDateString() === currentDate.toLocaleDateString());
  useEffect(() => {
    if (!datedSlots.some(slot => slot.id === selectedSlotId)) setSelectedSlotId(datedSlots[0]?.id ?? '');
  }, [dateKey, slots, selectedSlotId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Shared Counts Derived from Single Store

  const counts = useMemo(() => {
    return {
      all: datedSlots.length,
      completed: datedSlots.filter((s) => s.status === 'Done').length,
      inConsultation: datedSlots.filter((s) => s.status === 'In Consultation').length,
      dilating: datedSlots.filter((s) => s.status === 'Dilating' || s.status === 'Lounge').length,
      upcoming: datedSlots.filter((s) => s.status === 'Upcoming' || s.status === 'Requested' || s.status === 'Available').length,
      needAttention: datedSlots.filter((s) => s.isUrgent || s.status === 'Priority 1').length,
      totalBookedSlots: datedSlots.filter(slot => slot.mrn && slot.status !== 'Cancelled').length,
      totalCapacitySlots: datedSlots.length,
    };
  }, [datedSlots]);

  // Find active patient focus data for right panel
  const activeFocus: ActivePatientFocus | null = useMemo(() => {
    const matchingSlot = datedSlots.find((s) => s.id === selectedSlotId && s.mrn);
    if (!matchingSlot) return null;
    const row = clinicalService.listWorklist().find(p => p.mrn === matchingSlot.mrn);
    return {
      name: matchingSlot.patientName, gender: matchingSlot.gender === 'M' ? 'Male' : 'Female', age: matchingSlot.age, mrn: matchingSlot.mrn,
      roomName: matchingSlot.locationDetails, capturedTime: matchingSlot.timeStart,
      aiDiagnosis: row?.aiAssessment ?? 'No model result recorded', eyeLabel: row?.eye ?? 'Not recorded',
    };
  }, [selectedSlotId, datedSlots]);

  const selectedSlot = slots.find((s) => s.id === selectedSlotId);

  // Filtered Slots
  const filteredSlots = useMemo(() => {
    return datedSlots.filter((slot) => {
      // Search match
      const query = searchQuery.toLowerCase().trim();
      if (query) {
        const matchesName = slot.patientName.toLowerCase().includes(query);
        const matchesMrn = slot.mrn.toLowerCase().includes(query);
        const matchesReason = slot.reason.toLowerCase().includes(query);
        const matchesLoc = slot.locationDetails.toLowerCase().includes(query);
        if (!matchesName && !matchesMrn && !matchesReason && !matchesLoc) {
          return false;
        }
      }

      // Filter status
      if (selectedFilter === 'all') return true;
      if (selectedFilter === 'completed') return slot.status === 'Done';
      if (selectedFilter === 'in_consultation') return slot.status === 'In Consultation';
      if (selectedFilter === 'dilating')
        return slot.status === 'Dilating' || slot.status === 'Lounge';
      if (selectedFilter === 'upcoming') return slot.status === 'Upcoming' || slot.status === 'Requested' || slot.status === 'Available';
      if (selectedFilter === 'need_attention')
        return slot.isUrgent || slot.status === 'Priority 1';

      return true;
    });
  }, [datedSlots, searchQuery, selectedFilter]);

  // Handlers
  const handlePrimaryAction = (slot: AppointmentSlot) => navigate(`/doctor/signoff?mrn=${slot.mrn}`);
  const handleAddSlot = async (newSlot: AvailabilitySlotInput) => {
    await clinicalService.addAvailabilitySlot(newSlot);
    showToast('Availability published. Patients can request this slot in the mobile portal.');
  };

  // Structured patient dossier context for slide-out profile drawer
  const dossierContext: PatientSignoffContext | undefined = useMemo(() => {
    if (!activeFocus) return undefined;
    const patient = clinicalService.findPatient(activeFocus.mrn);
    if (!patient) return undefined;
    return {
      name: patient.name, age: patient.age, gender: patient.gender, mrn: patient.mrn,
      dob: 'Not recorded', chiefComplaint: 'Not recorded', systemicHistory: 'Not recorded',
      encounterId: patient.encounterId, examDate: 'Not recorded', status: 'Awaiting Physician Signoff',
    };
  }, [activeFocus]);

  return (
    <ClinicianShell
      currentTab="schedule"
      hideUrgentButton={true}
      customHeader={({ onOpenMobileMenu }) => (
        <ScheduleToolbar
          currentDateText={currentDateText}
          onPrevDay={() => setCurrentDate(date => new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1))}
          onNextDay={() => setCurrentDate(date => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1))}
          onToday={() => setCurrentDate(new Date())}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          selectedFilter={selectedFilter}
          onFilterChange={setSelectedFilter}
          onAddSlot={() => setIsAddSlotModalOpen(true)}
          counts={counts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedClinic={selectedClinic}
          onSelectClinic={setSelectedClinic}
          onOpenMobileMenu={onOpenMobileMenu}
        />
      )}
      contentClassName="flex-1 flex flex-col p-0 max-w-none overflow-x-hidden bg-slate-50"
    >
      {/* Workspace Body: 12-Column Responsive Layout */}
      <div className="flex-1 p-4 sm:p-5 lg:p-6 max-w-[1700px] w-full mx-auto">
        <div className="grid grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left Column: Timeline Schedule Table (8 cols on xl) */}
          <div className="col-span-12 xl:col-span-8 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <div className="min-w-[700px]">
                {/* Column Headers */}
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 grid grid-cols-[110px_200px_1fr_135px_130px] items-center gap-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider select-none shrink-0">
                  <div className="text-left">Time</div>
                  <div>Patient</div>
                  <div>Reason &amp; Location</div>
                  <div>Status</div>
                  <div className="text-right pr-2">Action</div>
                </div>

                {/* Timeline Rows with "Now" Indicator */}
                <div className="divide-y divide-slate-100">
                  {filteredSlots.length > 0 ? (
                    filteredSlots.map((slot) => {
                      return (
                        <React.Fragment key={slot.id}>

                          <AppointmentSlotRow
                            slot={slot}
                            isSelected={slot.id === selectedSlotId}
                            onPrimaryAction={selected => {
                              if (selected.status === 'Requested' && selected.version) {
                                void clinicalService.confirmAppointment(selected.id, selected.version)
                                  .then(() => showToast('Patient booking confirmed.'))
                                  .catch(error => showToast((error as Error).message));
                              } else if (selected.mrn) handlePrimaryAction(selected);
                            }}
                            onCancelAppointment={selected => {
                              if (!selected.version) return;
                              void clinicalService.cancelAppointment(selected.id, selected.version)
                                .then(() => showToast('Appointment cancelled and its slot released.'))
                                .catch(error => showToast((error as Error).message));
                            }}
                            onSelectSlot={(selected) => setSelectedSlotId(selected.id)}
                          />
                        </React.Fragment>
                      );
                    })
                  ) : (
                    // Empty State
                    <div className="py-16 text-center text-slate-500 flex flex-col items-center justify-center">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 mb-3">
                        <span aria-hidden="true" className="material-symbols-outlined text-2xl">event_busy</span>
                      </div>
                      <p className="font-semibold text-slate-800 text-sm">
                        No appointments match this filter
                      </p>
                      <p className="text-xs text-slate-500 mt-1 max-w-xs">
                        Try resetting your search query or switching your status filter tab.
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedFilter('all');
                        }}
                        className="mt-3.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-teal-800 hover:bg-slate-50 transition-colors shadow-2xs"
                      >
                        Reset filters
                      </button>
                    </div>
                  )}
                </div>

                {/* Compact Info Footer Bar */}
                <div className="px-4 py-2.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                    <span>
                      Showing <strong className="text-slate-800 font-mono tabular-nums">{filteredSlots.length}</strong> of{' '}
                      <strong className="text-slate-800 font-mono tabular-nums">{counts.all}</strong> room appointments
                    </span>
                    <span className="text-slate-300">·</span>
  
                  </div>

                  <div className="text-[11px] text-slate-500 font-medium">
                    {counts.totalBookedSlots} / {counts.totalCapacitySlots} slots booked today
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Balanced "Selected Appointment" Panel & Collapsed Resources (4 cols on xl) */}
          <div className="col-span-12 xl:col-span-4 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto no-scrollbar space-y-4">
            {/* Active Selected Patient Card */}
            {activeFocus && filteredSlots.some(s => s.id === selectedSlotId) && <ActivePatientFocusCard
              focus={activeFocus}
              statusBadgeText={selectedSlot?.statusBadgeText || 'In consult'}
              isUrgent={Boolean(selectedSlot?.isUrgent || selectedSlot?.status === 'Priority 1')}
              onOpenReview={() => navigate(`/doctor/signoff?mrn=${activeFocus.mrn}`)}
              onOpenDossier={() => setIsDossierOpen(true)}
            />}

            {/* Room 3 Resources & Staff: Collapsed by Default with Manage Link */}
            <RoomResourcesCard
              resources={MOCK_ROOM_RESOURCES}
              roomNumber="Room 3"
              onManageStaff={() => showToast('Staff management is not connected. No changes were made.')}
            />
          </div>
        </div>
      </div>

      {/* Add Slot Modal */}
      <AddSlotModal
        isOpen={isAddSlotModalOpen}
        selectedDate={currentDate}
        onClose={() => setIsAddSlotModalOpen(false)}
        onAddSlot={handleAddSlot}
      />

      {/* Patient Dossier Slide-out Drawer */}
      {dossierContext && <PatientDossierDrawer
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        patient={dossierContext}
      />}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs flex items-center gap-2 border border-slate-700 animate-in fade-in duration-150">
          <span aria-hidden="true" className="material-symbols-outlined text-teal-400 text-[18px]">info</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </ClinicianShell>
  );
};
