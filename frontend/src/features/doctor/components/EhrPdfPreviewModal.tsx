import { useDialog } from '../../../components/common/useDialog';
import React, { useEffect, useState } from 'react';
import { api } from '../../../services/api/endpoints';

interface EhrPdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: { name: string; mrn: string; encounterId: string };
}

export const EhrPdfPreviewModal: React.FC<EhrPdfPreviewModalProps> = ({ isOpen, onClose, patient }) => {
  const [pdfUrl, setPdfUrl] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dialog = useDialog(isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    let objectUrl: string | undefined;
    setPdfUrl(undefined);
    setError('');
    setLoading(true);
    void (async () => {
      try {
        const reports = await api.listReports();
        const report = reports.find(item => item.encounter_id === patient.encounterId && item.status === 'approved');
        if (!report) {
          setError('No approved report exists for this encounter yet. Finalize the clinician review before opening a report.');
          return;
        }
        const details = await api.getReportDetails(report.id);
        const response = await fetch(api.getReportPdfUrl(report.id), { credentials: 'include', signal: controller.signal });
        if (!response.ok) throw new Error(`Report download failed (${response.status}).`);
        const buffer = await response.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') throw new Error('The server returned an invalid PDF document.');
        const digest = await crypto.subtle.digest('SHA-256', buffer);
        const checksum = Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
        const serverChecksum = response.headers.get('X-Report-Checksum');
        if (checksum !== details.checksum_sha256 || serverChecksum !== details.checksum_sha256) {
          throw new Error('The report integrity check failed. Contact the clinic administrator.');
        }
        objectUrl = URL.createObjectURL(new Blob([buffer], { type: 'application/pdf' }));
        setPdfUrl(objectUrl);
      } catch (cause) {
        if (!controller.signal.aborted) setError((cause as Error).message || 'The approved report could not be loaded.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, patient.encounterId]);

  if (!isOpen) return null;
  return (
    <div {...dialog} aria-label="Approved clinical report" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}>
      <section className="bg-white rounded-2xl max-w-5xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col h-[90vh]" onClick={event => event.stopPropagation()}>
        <header className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Approved clinical report</h2>
            <p className="text-xs text-slate-600 mt-1">{patient.name} · {patient.mrn} · {patient.encounterId}</p>
          </div>
          <button type="button" aria-label="Close report" onClick={onClose} className="h-9 px-3 rounded-lg border border-slate-300 text-slate-700">Close</button>
        </header>
        <div className="flex-1 min-h-0 bg-slate-100">
          {loading && <p role="status" className="p-6 text-sm text-slate-700">Loading and verifying the approved report…</p>}
          {error && <p role="alert" className="m-6 p-4 rounded-lg border border-amber-300 bg-amber-50 text-sm text-amber-950">{error}</p>}
          {pdfUrl && <iframe title={`Approved clinical report for ${patient.name}`} src={pdfUrl} className="w-full h-full bg-white" />}
        </div>
      </section>
    </div>
  );
};
