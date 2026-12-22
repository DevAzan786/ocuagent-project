import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ReceptionNavbar } from './components/ReceptionNavbar';
import { RegistrationWizardStrip } from './components/RegistrationWizardStrip';
import { PatientContextStrip } from './components/PatientContextStrip';
import { EyeUploadCard } from './components/EyeUploadCard';
import { clinicalService } from '../../services/clinicalService';
import { ServiceState } from '../../components/common/ServiceState';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { uploadFundusImage } from '../../services/imageService';
import type { PreparedImage } from '../../services/imageService';
import './fundus.css';

type Eye = 'OD' | 'OS';

export const FundusCapturePage: React.FC = () => {
  const navigate = useNavigate();
  const [query] = useSearchParams();
  const ref = query.get('patient');
  const patient = ref ? clinicalService.findPatient(ref) : undefined;
  const isDemo = clinicalService.isDemoMode();
  const [ready, setReady] = useState<Record<Eye, boolean>>({ OD: false, OS: false });
  const [selected, setSelected] = useState<Record<Eye, boolean>>({ OD: false, OS: false });
  const [prepared, setPrepared] = useState<Record<Eye, PreparedImage | undefined>>({ OD: undefined, OS: undefined });
  const [uploaded, setUploaded] = useState<Record<Eye, boolean>>({ OD: false, OS: false });
  const [uploading, setUploading] = useState(false);
  const [activeEye, setActiveEye] = useState<Eye>();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadError, setUploadError] = useState(false);
  const uploadController = useRef<AbortController>();
  const count = Number(ready.OD) + Number(ready.OS);
  const remaining = count === 0
    ? 'Select an image for each eye to continue.'
    : count === 1
      ? `Add the ${ready.OD ? 'left' : 'right'} eye image to continue.`
      : 'Both eye images are selected.';
  const confirmLeave = useUnsavedChanges(selected.OD || selected.OS);

  useEffect(() => () => uploadController.current?.abort(), []);

  const handleImageChange = (eye: Eye, imageReady: boolean, hasFile: boolean, image?: PreparedImage) => {
    setReady(previous => ({ ...previous, [eye]: imageReady }));
    setSelected(previous => ({ ...previous, [eye]: hasFile }));
    setPrepared(previous => ({ ...previous, [eye]: image }));
  };

  const continueToPipeline = async () => {
    if (!patient || count !== 2) return;
    if (isDemo) {
      if (window.confirm('Open the local pipeline preview? Images remain in this browser and are not uploaded or analyzed.')) {
        if (confirmLeave(true)) navigate(`/pipeline?patient=${patient.id}`);
      }
      return;
    }

    const controller = new AbortController();
    uploadController.current = controller;
    setUploading(true);
    setUploadError(false);
    setUploadMessage('');
    try {
      for (const eye of ['OD', 'OS'] as const) {
        if (uploaded[eye]) continue;
        const image = prepared[eye];
        if (!image) throw new Error(`Select a valid ${eye === 'OD' ? 'right' : 'left'} eye image before uploading.`);
        setActiveEye(eye);
        setUploadProgress(0);
        const saved = await uploadFundusImage(
          patient.encounterId,
          eye,
          image,
          controller.signal,
          setUploadProgress,
        );
        if (saved.status !== 'valid') throw new Error(`${eye} image was uploaded but not verified. Retry before continuing.`);
        setUploaded(previous => ({ ...previous, [eye]: true }));
        setSelected(previous => ({ ...previous, [eye]: false }));
      }
      setUploadMessage('Both eye images are stored and verified against this encounter.');
      if (confirmLeave(true)) navigate(`/pipeline?patient=${patient.id}`);
    } catch (error) {
      setUploadError(true);
      setUploadMessage((error as Error).name === 'AbortError'
        ? 'Upload cancelled. Any image already stored remains attached; retry to finish the other eye.'
        : (error as Error).message || 'The image upload failed. Your selected files remain available to retry.');
    } finally {
      uploadController.current = undefined;
      setUploading(false);
      setActiveEye(undefined);
    }
  };

  if (!patient) return <ServiceState title="Select a patient first" message="Open an intake record before selecting eye images. Files are never assigned to a default patient." />;

  return (
    <div className="min-h-screen bg-slate-50">
      <ReceptionNavbar hideNewPatientButton onNewPatient={() => { if (confirmLeave()) navigate('/reception/new-patient'); }} />
      <RegistrationWizardStrip currentStep={3} />
      <PatientContextStrip
        patientName={patient.name}
        demographics={`${patient.gender}, ${patient.age}`}
        mrn={patient.mrn}
        indication={clinicalService.getRegistration(patient.id)?.symptomsDescription || clinicalService.listWorklist().find(row => row.mrn === patient.mrn)?.presentingComplaint || 'Not recorded'}
      />
      <main id="main-content" tabIndex={-1} className="fundus-workspace max-w-7xl mx-auto px-4 sm:px-6">
        <header className="fundus-page-heading">
          <div>
            <p className="fundus-eyebrow">Imaging preparation</p>
            <h1>Retinal fundus images</h1>
            <p>Add a photograph for each eye, then preview the images before continuing.</p>
          </div>
          <div className="fundus-completion" role="status">
            <span className="material-symbols-outlined" aria-hidden="true">{count === 2 ? 'check_circle' : 'photo_library'}</span>
            <div><strong>{count} of 2 images selected</strong><span>Right eye · Left eye</span></div>
          </div>
        </header>

        <div className="fundus-eye-grid">
          {(['OD', 'OS'] as const).map(eye => (
            <EyeUploadCard
              key={eye}
              eye={eye}
              locked={uploading || uploaded[eye]}
              uploaded={uploaded[eye]}
              onChange={(imageReady, hasFile, image) => handleImageChange(eye, imageReady, hasFile, image)}
            />
          ))}
        </div>

        <div className="fundus-preparation-note">
          <span className="material-symbols-outlined" aria-hidden="true">info</span>
          <p>{isDemo
            ? 'Local preview mode keeps images in this browser. It does not upload, assess image quality, or run diagnostic analysis.'
            : 'Images are attached to this encounter and checked for format, integrity, and dimensions before analysis. This step does not assess clinical image quality.'}</p>
        </div>

        <footer className="fundus-action-bar">
          <button className="fundus-back" onClick={() => { if (confirmLeave()) navigate(`/reception/intake/${patient.id}`); }}>
            <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>Back to intake
          </button>
          <div className="fundus-next">
            {uploading && activeEye && (
              <div role="status" className="mb-2 text-sm text-slate-700">
                Uploading {activeEye === 'OD' ? 'right' : 'left'} eye ({uploadProgress}%)
                <progress className="block w-full mt-1" aria-label={`${activeEye} image upload progress`} max={100} value={uploadProgress} />
              </div>
            )}
            {uploadMessage && <p role={uploadError ? 'alert' : 'status'} className={`mb-2 text-sm ${uploadError ? 'text-rose-700' : 'text-emerald-800'}`}>{uploadMessage}</p>}
            <p id="fundus-next-help">{remaining}</p>
            {uploading ? (
              <button className="fundus-primary-button" onClick={() => uploadController.current?.abort()}>
                Cancel upload<span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            ) : (
              <button className="fundus-primary-button" aria-describedby="fundus-next-help" disabled={count !== 2} onClick={() => void continueToPipeline()}>
                {isDemo ? 'View pipeline preview' : uploaded.OD || uploaded.OS ? 'Retry remaining upload' : 'Upload images and continue'}
                <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
              </button>
            )}
          </div>
        </footer>
      </main>
    </div>
  );
};
