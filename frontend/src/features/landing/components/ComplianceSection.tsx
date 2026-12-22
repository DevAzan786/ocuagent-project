import React from 'react';
const principles = [
  ['person', 'Human review', 'Keep each case available for clinician review and sign off.'],
  ['description', 'Clear patient context', 'Keep history, imaging and reports visible throughout the workflow.'],
  ['verified_user', 'Traceable workflow', 'Follow each stage from intake through to final sign off.'],
];
export const ComplianceSection: React.FC = () => (
  <section id="governance" className="landing-governance"><div className="landing-container landing-governance-grid">
    <div><h2 className="landing-section-title">Clinical oversight,<br />throughout the workflow.</h2><p>Keep review, notes and final sign off visible at every stage.</p></div>
    <div className="landing-detail-list">{principles.map(([icon, title, description]) => <div key={title}><span aria-hidden="true" className="material-symbols-outlined">{icon}</span><div><h3>{title}</h3><p>{description}</p></div></div>)}</div>
  </div></section>
);
