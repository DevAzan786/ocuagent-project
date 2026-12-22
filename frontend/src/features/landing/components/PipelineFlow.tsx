import React from 'react';
const steps = [['assignment', 'Intake'], ['person', 'Memory'], ['image', 'Imaging'], ['description', 'Diagnosis'], ['format_list_bulleted', 'Triage'], ['article', 'Report'], ['check', 'Doctor sign off']];
const details = [
  ['description', 'History alongside imaging', 'See relevant patient history alongside current and previous images.'],
  ['visibility', 'A clear path to review', 'Follow a structured workflow from intake to sign off, with everything in one place.'],
  ['article', 'Notes and reports in one place', 'Keep your review notes, image comparisons and reports together for a complete record.'],
];

export const PipelineFlow: React.FC = () => (
  <section id="pipeline" className="landing-container landing-workflow">
    <p className="landing-eyebrow">The clinical workflow</p>
    <h2 className="landing-section-title">From intake to sign off,<br />one continuous workspace.</h2>
    <ol className="landing-steps" aria-label="Clinical workflow stages">
      {steps.map(([icon, name]) => <li key={name}><span className="landing-step-icon material-symbols-outlined" aria-hidden="true">{icon}</span><span>{name}</span></li>)}
    </ol>
    <div className="landing-context-grid">
      <div className="landing-record-preview" role="img" aria-label="Patient record showing history alongside retinal images.">
        <div className="landing-preview-header"><span className="landing-preview-brand"><span aria-hidden="true" className="material-symbols-outlined">visibility</span>OcuAgent</span><strong>Patient record</strong></div>
        <div className="landing-preview-tabs" aria-hidden="true"><span>Overview</span><span>Imaging</span><span>History</span><span>Notes</span><span>Reports</span></div>
        <div className="landing-preview-body">
          <div className="landing-preview-history"><h3>Patient history</h3><ol>{[['Initial presentation', 'Routine eye exam'], ['Previous visit', 'Follow up review'], ['Imaging on file', 'Retinal imaging'], ['Latest visit', 'Review and assessment']].map(([title, subtitle]) => <li key={title}><strong>{title}</strong><span>{subtitle}</span></li>)}</ol></div>
          <div className="landing-preview-images"><h3>Image comparison <span>Both eyes</span></h3><div className="landing-scan-grid">{['Right eye', 'Left eye'].map(eye => <div key={eye}><strong>{eye}</strong><img src="/images/clean_retina_fundus.jpg" alt="" loading="lazy" width="180" height="150" /><span>Retinal image</span></div>)}</div><p>History and imaging, in context.</p></div>
        </div>
      </div>
      <div className="landing-context-copy"><h2>The context behind every review.</h2><div className="landing-detail-list">{details.map(([icon, title, description]) => <div key={title}><span aria-hidden="true" className="material-symbols-outlined">{icon}</span><div><h3>{title}</h3><p>{description}</p></div></div>)}</div></div>
    </div>
  </section>
);
