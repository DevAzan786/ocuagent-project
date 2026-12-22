import React from 'react';
import { Link } from 'react-router-dom';
export const SiteFooter: React.FC<{ onContact?: () => void }> = ({ onContact }) => (
  <footer className="landing-footer landing-container">
    <Link to="/" className="landing-brand"><span aria-hidden="true" className="material-symbols-outlined">visibility</span>OcuAgent</Link>
    <nav aria-label="Footer navigation"><a href="/#hero-interface">Platform</a><a href="/#pipeline">Clinical workflow</a>{onContact && <button onClick={onContact}>Contact</button>}</nav>
    <p>Clinical decision support. Final decisions remain with the clinician.</p>
  </footer>
);
