import { useDialog } from '../../../components/common/useDialog';
import { clinicalService } from '../../../services/clinicalService';
import { PatientSignoffContext } from '../types/signoff';
interface Props { isOpen: boolean; onClose: () => void; patient: PatientSignoffContext; }
export function PatientDossierDrawer({ isOpen, onClose, patient }: Props) {
  const dialog = useDialog(isOpen, onClose);
  const record = clinicalService.listTracking().find(p => p.mrn === patient.mrn);
  if (!isOpen) return null;
  const facts = [['Patient identifier', patient.mrn], ['Encounter', patient.encounterId], ['Date of birth', record?.dob ?? 'Not recorded'], ['Age', `${patient.age} years`], ['Sex', patient.gender], ['Phone', record?.phone ?? 'Not recorded']];
  return <div {...dialog} aria-label="Patient Dossier" className="fixed inset-0 z-50 bg-slate-900/40 no-print" onClick={onClose}>
    <aside className="absolute right-0 inset-y-0 w-full max-w-lg bg-white shadow-xl flex flex-col" onClick={e => e.stopPropagation()}>
      <header className="p-5 border-b border-slate-200 flex items-center justify-between gap-3"><div><h2 className="font-semibold text-lg">{patient.name}</h2><p className="text-sm text-slate-500">Patient dossier</p></div><button onClick={onClose} aria-label="Close dialog" className="p-2 rounded-lg hover:bg-slate-100">Close</button></header>
      <div className="p-5 space-y-6 overflow-y-auto text-sm">
        <dl className="grid grid-cols-2 gap-4">{facts.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-slate-500 text-xs">{label}</dt><dd className="mt-1 font-medium break-words">{value}</dd></div>)}</dl>
        <section><h3 className="font-semibold mb-2">Presenting context</h3><p>{patient.chiefComplaint}</p></section>
        <section><h3 className="font-semibold mb-2">Recorded history</h3>{record ? <dl className="space-y-3">{[['Condition',record.condition], ['HbA1c',record.lastHbA1c], ['Blood pressure',record.bloodPressure], ['Allergies',record.allergies], ['Smoking status',record.smokerStatus]].map(([label,value]) => <div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd>{value}</dd></div>)}</dl> : <p className="text-slate-500">No history is available for this patient in the dataset.</p>}</section>
      </div>
    </aside>
  </div>;
}
