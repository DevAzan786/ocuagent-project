import React from 'react';

export const HeroSection: React.FC<{ onRequestTrial: () => void }> = ({ onRequestTrial }) => (
  <section id="hero-interface" className="landing-hero">
    <div className="landing-container landing-hero-grid">
      <div className="landing-hero-copy">
        <p className="landing-eyebrow">Ophthalmology <span aria-hidden="true">&middot;</span> Clinical decision support</p>
        <h1>A clearer view.<br />A coordinated<br />clinical workflow.</h1>
        <p className="landing-intro">Bring patient history, retinal imaging and clinical review into one connected workspace.</p>
        <div className="landing-hero-actions">
          <button className="landing-button" onClick={onRequestTrial}>Request a pilot <span aria-hidden="true" className="material-symbols-outlined">arrow_forward</span></button>
          <a className="landing-text-link" href="#pipeline">Explore the workflow</a>
        </div>
        <p className="landing-hero-note">Designed around clinician review and sign off.</p>
      </div>
      <figure className="landing-eye-figure">
        <div className="landing-eye-art">
          <img src="/images/ocuagent-eye.png" alt="Fine teal illustration of an eye" width="1440" height="1080" loading="eager" />
          <svg viewBox="0 0 600 450" aria-hidden="true" className="landing-eye-lines">
            <path d="M 135 55 L 250 145" /><circle cx="250" cy="145" r="3" />
            <path d="M 490 201 L 367 257" /><circle cx="367" cy="257" r="3" />
            <path d="M 484 364 L 352 328" /><circle cx="352" cy="328" r="3" />
          </svg>
          <div className="landing-eye-label eye-context"><span aria-hidden="true" className="material-symbols-outlined">description</span>Patient context</div>
          <div className="landing-eye-label eye-imaging"><span aria-hidden="true" className="material-symbols-outlined">image</span>Retinal imaging</div>
          <div className="landing-eye-label eye-review"><span aria-hidden="true" className="material-symbols-outlined">person</span>Clinician review</div>
        </div>
        <figcaption>Connected insight. Human oversight.</figcaption>
      </figure>
    </div>
  </section>
);
