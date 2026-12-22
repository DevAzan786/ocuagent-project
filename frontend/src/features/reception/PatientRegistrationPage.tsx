import { clinicalService } from '../../services/clinicalService';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ReceptionNavbar } from './components/ReceptionNavbar';
import { RegistrationWizardStrip } from './components/RegistrationWizardStrip';
import { DemographicsFormSection } from './components/DemographicsFormSection';
import { ChiefComplaintSection } from './components/ChiefComplaintSection';
import { MedicalHistorySection } from './components/MedicalHistorySection';
import { LiveRegistrationSummaryCard } from './components/LiveRegistrationSummaryCard';
import { RegistrationActionDock } from './components/RegistrationActionDock';
import { PatientRegistrationFormState, RiskTag } from './types/registration';

const EMPTY_FORM: PatientRegistrationFormState = {
  fullName: '',
  age: '',
  gender: 'Female',
  phone: '',
  referringPhysician: '',
  symptomsDescription: '',
  duration: '1 to 2 Weeks',
  eyeAffected: 'OD',
  diabetesStatus: '',
  bloodPressure: '',
  eyeHistory: '',
};

export const PatientRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<PatientRegistrationFormState>(() => clinicalService.getRegistrationDraft() ?? EMPTY_FORM);
  const [savedForm, setSavedForm] = useState(JSON.stringify(form));
  const allowLeave = useUnsavedChanges(JSON.stringify(form) !== savedForm);
  const [errors, setErrors] = useState<Partial<Record<keyof PatientRegistrationFormState, string>>>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    void clinicalService.loadRegistrationDraft().then(() => {
      if (!active) return;
      const saved = clinicalService.getRegistrationDraft();
      if (saved) { setForm(saved); setSavedForm(JSON.stringify(saved)); }
    }).catch(error => {
      if (active) showToast((error as Error).message, 'error');
    });
    return () => { active = false; };
  }, []);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleFieldChange = (key: keyof PatientRegistrationFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  /** Dynamic Risk Indicator tags derived from medical history & complaints */
  const riskTags = useMemo<RiskTag[]>(() => {
    const tags: RiskTag[] = [];
    const diabetes = form.diabetesStatus.toLowerCase();
    const eyeHist = form.eyeHistory.toLowerCase();
    const symptoms = form.symptomsDescription.toLowerCase();

    if (diabetes.includes('type') || diabetes.includes('diabet')) {
      tags.push({
        id: 'diabetic',
        label: 'Diabetic',
        bg: 'bg-slate-100',
        text: 'text-slate-700',
        border: 'border-slate-200',
        dot: 'bg-slate-400',
      });
    }

    if (eyeHist.includes('dr') || eyeHist.includes('retinopathy')) {
      tags.push({
        id: 'previous-dr',
        label: 'Previous DR',
        bg: 'bg-slate-100',
        text: 'text-slate-700',
        border: 'border-slate-200',
        dot: 'bg-slate-400',
      });
    }

    if (eyeHist.includes('missed') || eyeHist.includes('follow-up')) {
      tags.push({
        id: 'missed-followup',
        label: 'Missed Follow-up',
        bg: 'bg-slate-100',
        text: 'text-slate-700',
        border: 'border-slate-200',
        dot: 'bg-slate-400',
      });
    }

    if (
      tags.length >= 2 ||
      symptoms.includes('sudden') ||
      symptoms.includes('dark spot') ||
      Number(form.age) > 60
    ) {
      tags.push({
        id: 'high-risk',
        label: 'High Risk',
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        border: 'border-rose-200',
        dot: 'bg-rose-500',
      });
    }

    return tags;
  }, [form.diabetesStatus, form.eyeHistory, form.symptomsDescription, form.age]);

  const handleClear = () => {
    if (!window.confirm('Clear the current registration form? Unsaved entries will be lost.')) return;
    setForm(EMPTY_FORM);
    setErrors({});
    showToast('Form fields cleared.', 'info');
  };

  const handleSaveDraft = async () => {
    if (!form.fullName.trim()) {
      showToast('Please enter at least a patient name to save a draft.', 'error');
      return;
    }
    try { await clinicalService.saveRegistrationDraft(form); setSavedForm(JSON.stringify(form)); showToast('Registration draft saved to the clinic server.', 'success'); } catch(e) { showToast((e as Error).message, 'error'); }
  };

  const handleSubmit = async () => {
    const newErrors: Partial<Record<keyof PatientRegistrationFormState, string>> = {};
    if (!form.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!form.age.trim()) newErrors.age = 'Age is required';
    else if (!Number.isInteger(Number(form.age)) || Number(form.age) < 1 || Number(form.age) > 120) newErrors.age = 'Enter a whole age from 1 to 120 years.';
    if (!form.phone.trim()) newErrors.phone = 'Contact number is required';
    if (!form.symptomsDescription.trim()) newErrors.symptomsDescription = 'Please provide presenting symptoms';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast('Please complete all required fields.', 'error');
      const fields = { fullName: 'reg-fullname', age: 'reg-age', phone: 'reg-phone', symptomsDescription: 'reg-symptoms' };
      const first = Object.keys(newErrors)[0] as keyof typeof fields;
      requestAnimationFrame(() => document.getElementById(fields[first])?.focus());
      return;
    }

    setIsSubmitting(true);
    try { const patient = await clinicalService.registerPatient(form); setSavedForm(JSON.stringify(form)); allowLeave(true); navigate(`/reception/intake/${patient.id}`); }
    catch(e) { showToast((e as Error).message, 'error'); }
    finally { setIsSubmitting(false); }

  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] antialiased">
      {/* Workstation Header with SaaS Sizing */}
      <ReceptionNavbar hideNewPatientButton={true} onNewPatient={() => setForm(EMPTY_FORM)} />

      {/* Workflow Step Wizard Strip */}
      <RegistrationWizardStrip currentStep={1} />

      {/* Main Workspace Layout (65% Form / 35% Live Summary) */}
      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        {/* Header & Breadcrumbs */}
        <div className="space-y-1 pb-4 mb-6 border-b border-[#E2E8F0]">
          <nav className="flex items-center space-x-1.5 text-xs font-medium text-[#64748B]">
            <Link
              to="/reception"
              className="hover:text-primary transition-colors flex items-center gap-1"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[14px]">arrow_back</span>
              <span>Patient Directory</span>
            </Link>
            <span aria-hidden="true" className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
            <span className="text-primary font-semibold">New Patient Intake</span>
          </nav>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            New Patient Clinical Intake &amp; Demographics
          </h1>
          <p className="text-xs sm:text-sm text-[#475569]">
            Enter presenting complaints and medical history to register the patient and begin intake.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Left Panel: Structured Clinical Intake Form (8 cols on lg) */}
          <section className="lg:col-span-8">
            {/* Form Sections (consistent 24px / space-y-6 rhythm) */}
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              {/* Card 1: Demographics */}
              <DemographicsFormSection
                form={form}
                onChange={handleFieldChange}
                errors={errors}
              />

              {/* Card 2: Chief Complaint */}
              <ChiefComplaintSection
                form={form}
                onChange={handleFieldChange}
                onEyeChange={(eye) => handleFieldChange('eyeAffected', eye)}
                errors={errors}
              />

              {/* Card 3: Medical History */}
              <MedicalHistorySection
                form={form}
                onChange={handleFieldChange}
                riskTags={riskTags}
              />
            </form>
          </section>

          {/* Right Panel: Live Registration Summary Card (4 cols on lg) */}
          <section className="lg:col-span-4">
            <LiveRegistrationSummaryCard form={form} riskTags={riskTags} />
          </section>

        </div>
      </main>

      {/* Bottom Sticky Action Dock */}
      <RegistrationActionDock
        onClear={handleClear}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      {/* Toast Feedback Notification */}
      {toast && (
        <div
          className={`fixed bottom-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg text-xs sm:text-sm font-medium transition-all ${
            toast.type === 'error'
              ? 'bg-rose-900 text-white'
              : toast.type === 'success'
              ? 'bg-primary text-white'
              : 'bg-on-surface text-surface'
          }`}
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
            {toast.type === 'error' ? 'error' : toast.type === 'success' ? 'check_circle' : 'info'}
          </span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};
