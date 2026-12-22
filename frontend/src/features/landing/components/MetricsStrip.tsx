import React from 'react';
const benefits = [
  ['Patient context, together', 'Bring history, imaging and clinical information into a single view.'],
  ['A focused review queue', 'Prioritise and manage cases with clarity across your clinic.'],
  ['Clinician led decisions', 'Support informed decisions, with the clinician in control at every step.'],
];
export const MetricsStrip: React.FC = () => (
  <section className="landing-container landing-benefits" aria-label="Platform benefits">
    {benefits.map(([title, description]) => <div key={title}><h2>{title}</h2><p>{description}</p></div>)}
  </section>
);
