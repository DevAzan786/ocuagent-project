import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClinicianShell } from '../components/ClinicianShell';
import { EhrPdfPreviewModal } from '../components/EhrPdfPreviewModal';
import { ServiceState } from '../../../components/common/ServiceState';
import { api } from '../../../services/api/endpoints';
import { clinicalService } from '../../../services/clinicalService';
import type { ReportListItemDto } from '../../../services/api/endpoints';

export const ClinicalDocumentViewerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const mrnParam = searchParams.get('mrn');
  const [reports, setReports] = useState<ReportListItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ReportListItemDto>();
  const [isPdfOpen, setIsPdfOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    if (clinicalService.isDemoMode()) {
      setReports([]);
      setLoading(false);
      return () => controller.abort();
    }
    void api.listReports().then(items => {
      if (controller.signal.aborted) return;
      const approved = items.filter(item => item.status === 'approved');
      setReports(approved);
      if (mrnParam) setSelected(approved.find(item => item.mrn.toLowerCase() === mrnParam.toLowerCase()));
    }).catch(cause => {
      if (!controller.signal.aborted) setError((cause as Error).message || 'Approved reports could not be loaded.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [mrnParam]);

  const visible = useMemo(() => reports.filter(report => {
    const query = search.trim().toLowerCase();
    return !query || report.patient_name.toLowerCase().includes(query) || report.mrn.toLowerCase().includes(query);
  }), [reports, search]);

  if (loading) return <ServiceState title="Loading approved reports" message="Retrieving report metadata from the clinic server." />;
  if (error) return <ServiceState title="Reports unavailable" message={error} />;
  if (mrnParam && !selected) return <ServiceState title="Report not found" message="No approved report is available for this patient. No other patient record has been substituted." />;

  return (
    <ClinicianShell currentTab="document" pageTitle="Approved Reports" pageSubtitle="Verified, clinician-approved report archive" contentClassName="flex-1 w-full bg-slate-50 py-6 sm:py-8 px-3 sm:px-6">
      <main className="max-w-5xl mx-auto w-full space-y-5">
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <h1 className="text-xl font-bold text-slate-900">Approved clinical reports</h1>
          <p className="mt-2 text-sm text-slate-600">This archive contains server-approved report versions. Model outputs and unsigned drafts are not presented as clinical reports.</p>
          {selected ? (
            <div className="mt-5 p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{selected.patient_name}</p>
                <p className="text-xs text-slate-600 mt-1">{selected.mrn} · Version {selected.version} · Approved {new Date(selected.approved_at).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setSelected(undefined)} className="px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-700">Back to archive</button>
                <button type="button" onClick={() => setIsPdfOpen(true)} className="px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-sm font-semibold text-white">Open verified PDF</button>
              </div>
            </div>
          ) : (
            <>
              <label className="block mt-5 text-sm font-medium text-slate-700">Search by patient or MRN
                <input value={search} onChange={event => setSearch(event.target.value)} className="mt-1 w-full sm:max-w-md rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-600"><tr><th className="px-4 py-3">Patient</th><th className="px-4 py-3">MRN</th><th className="px-4 py-3">Version</th><th className="px-4 py-3">Approved</th><th className="px-4 py-3"><span className="sr-only">Action</span></th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {visible.map(report => <tr key={report.id} className="bg-white">
                      <td className="px-4 py-3 font-medium text-slate-900">{report.patient_name}</td>
                      <td className="px-4 py-3 font-mono text-slate-700">{report.mrn}</td>
                      <td className="px-4 py-3 text-slate-700">v{report.version}</td>
                      <td className="px-4 py-3 text-slate-700">{new Date(report.approved_at).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right"><button type="button" onClick={() => setSelected(report)} className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold">Open PDF</button></td>
                    </tr>)}
                    {!visible.length && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No approved reports match this search.</td></tr>}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-slate-500">{reports.length} approved report version{reports.length === 1 ? '' : 's'} available.</p>
            </>
          )}
        </section>
      </main>
      {selected && <EhrPdfPreviewModal
        isOpen={isPdfOpen}
        onClose={() => setIsPdfOpen(false)}
        patient={{ name: selected.patient_name, mrn: selected.mrn, encounterId: selected.encounter_id }}
      />}
    </ClinicianShell>
  );
};
