import { useDialog } from '../../../components/common/useDialog';
import React, { useState } from 'react';

/**
 * PilotModal — Hospital Trial Request modal.
 * Replaces the dead href="#governance" for "Request Hospital Trial" links.
 * Traps focus within the modal for accessibility.
 * Closes on Escape key and overlay click.
 */

interface PilotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormState {
  hospitalName: string;
  contactPerson: string;
  email: string;
  phone: string;
  monthlyVolume: string;
}

const INITIAL_FORM: FormState = {
  hospitalName: '',
  contactPerson: '',
  email: '',
  phone: '',
  monthlyVolume: '500 to 1,000 fundus exams',
};

export const PilotModal: React.FC<PilotModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);

  const dialog = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setFormData(INITIAL_FORM);
    onClose();
  };

  return (
    /* Overlay */
    <div {...dialog} aria-label="Pilot"
      
      
      aria-labelledby="pilot-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/40 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Modal Panel */}
      <div
        className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto w-full p-6 shadow-lg relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          type="button"
          aria-label="Close dialog"
          onClick={onClose}
          className="absolute top-4 right-4 text-outline hover:text-on-surface p-1 rounded hover:bg-surface-container-low transition-colors"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-xl">close</span>
        </button>

        {submitted ? (
          /* Success state */
          <div className="py-8 text-center space-y-4">
            <span aria-hidden="true" className="material-symbols-outlined text-5xl text-primary">check_circle</span>
            <h3 id="pilot-modal-title" className="text-headline-md font-headline-md text-on-surface">
              Pilot Request Preview
            </h3>
            <p className="text-body-sm font-body-sm text-on-surface-variant max-w-xs mx-auto leading-relaxed">
              Your details for <strong>{formData.hospitalName || 'your hospital'}</strong> are shown in this only. No request has been sent. Pilot submissions are not connected yet.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center px-5 py-2 bg-primary-container text-on-primary rounded-lg text-label-md font-label-md shadow-sm hover:opacity-95"
            >
              Close Window
            </button>
          </div>
        ) : (
          /* Form state */
          <div>
            {/* Header */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant text-primary text-label-sm font-label-sm mb-2">
              <span aria-hidden="true" className="material-symbols-outlined text-base">gavel</span>
              <span>HOSPITAL PILOT</span>
            </div>
            <h2 id="pilot-modal-title" className="text-headline-md font-headline-md text-on-surface mt-1">
              Request Hospital Pilot Evaluation
            </h2>
            <p className="text-body-sm font-body-sm text-on-surface-variant mt-1 mb-5">
              Tell us about your clinic. This preview form is not connected to a submission service.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Hospital Name */}
              <div>
                <label
                  htmlFor="pm-hospitalName"
                  className="block text-label-sm font-label-sm text-on-surface mb-1"
                >
                  Hospital / Eye Institute Name
                </label>
                <div className="relative">
                  <span aria-hidden="true" className="material-symbols-outlined text-outline absolute left-3 top-2.5 text-sm">
                    apartment
                  </span>
                  <input
                    id="pm-hospitalName"
                    name="hospitalName"
                    type="text"
                    required
                    value={formData.hospitalName}
                    onChange={handleChange}
                    placeholder="e.g. Al Shifa Trust Eye Hospital, Rawalpindi"
                    className="w-full pl-9 pr-3 py-2 text-body-sm font-body-sm rounded-lg border border-outline-variant bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
              </div>

              {/* Contact + Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="pm-contactPerson"
                    className="block text-label-sm font-label-sm text-on-surface mb-1"
                  >
                    Lead Clinician / Contact
                  </label>
                  <div className="relative">
                    <span aria-hidden="true" className="material-symbols-outlined text-outline absolute left-3 top-2.5 text-sm">
                      person
                    </span>
                    <input
                      id="pm-contactPerson"
                      name="contactPerson"
                      type="text"
                      required
                      value={formData.contactPerson}
                      onChange={handleChange}
                      placeholder="Dr. Tariq Mahmood"
                      className="w-full pl-9 pr-3 py-2 text-body-sm font-body-sm rounded-lg border border-outline-variant bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pm-email"
                    className="block text-label-sm font-label-sm text-on-surface mb-1"
                  >
                    Official Work Email
                  </label>
                  <div className="relative">
                    <span aria-hidden="true" className="material-symbols-outlined text-outline absolute left-3 top-2.5 text-sm">
                      mail
                    </span>
                    <input
                      id="pm-email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="tariq@hospital.org"
                      className="w-full pl-9 pr-3 py-2 text-body-sm font-body-sm rounded-lg border border-outline-variant bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Phone + Volume */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="pm-phone"
                    className="block text-label-sm font-label-sm text-on-surface mb-1"
                  >
                    Contact Phone
                  </label>
                  <div className="relative">
                    <span aria-hidden="true" className="material-symbols-outlined text-outline absolute left-3 top-2.5 text-sm">
                      phone
                    </span>
                    <input
                      id="pm-phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+92 300 1234567"
                      className="w-full pl-9 pr-3 py-2 text-body-sm font-body-sm rounded-lg border border-outline-variant bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pm-monthlyVolume"
                    className="block text-label-sm font-label-sm text-on-surface mb-1"
                  >
                    Monthly Fundus Exams
                  </label>
                  <select
                    id="pm-monthlyVolume"
                    name="monthlyVolume"
                    value={formData.monthlyVolume}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-body-sm font-body-sm rounded-lg border border-outline-variant bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  >
                    <option>&lt; 500 exams / month</option>
                    <option>500 to 1,000 fundus exams</option>
                    <option>1,000 to 3,000 exams / month</option>
                    <option>3,000+ high volume institute</option>
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-outline-variant/60">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-label-md font-label-md text-on-surface-variant hover:bg-surface-container-low rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-label-md font-label-md bg-primary-container text-on-primary rounded-lg shadow-sm hover:opacity-95 active:scale-95 transition-all"
                >
                  Preview pilot request
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
