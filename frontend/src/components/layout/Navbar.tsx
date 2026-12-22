import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export const Navbar: React.FC<{ onRequestTrial: () => void }> = ({ onRequestTrial }) => {
  const [open, setOpen] = useState(false);
  const isHome = useLocation().pathname === '/';
  const links = [['#hero-interface', 'Platform'], ['#pipeline', 'Clinical workflow'], ['#governance', 'Governance']];
  return <header className="landing-nav">
    <div className="landing-container landing-nav-inner">
      <Link to="/" className="landing-brand"><img className="landing-brand-mark" src="/favicon.svg" alt="" aria-hidden="true" width="48" height="48" />OcuAgent</Link>
      <nav className="landing-desktop-nav" aria-label="Main navigation">{links.map(([href, label]) => <a href={`${isHome ? '' : '/'}${href}`} key={href}>{label}</a>)}</nav>
      <div className="landing-nav-actions"><Link to="/login" className="landing-text-link">Clinician login</Link><button className="landing-button" onClick={onRequestTrial}>Request a pilot <span aria-hidden="true" className="material-symbols-outlined">arrow_forward</span></button></div>
      <button className="landing-menu-toggle" aria-label="Toggle navigation menu" aria-expanded={open} aria-controls="landing-mobile-nav" onClick={() => setOpen(!open)} onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}><span aria-hidden="true" className="material-symbols-outlined">{open ? 'close' : 'menu'}</span></button>
    </div>
    {open && <nav id="landing-mobile-nav" className="landing-mobile-nav" aria-label="Mobile navigation" onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); document.querySelector<HTMLButtonElement>('.landing-menu-toggle')?.focus(); } }}>{links.map(([href, label]) => <a key={href} href={`${isHome ? '' : '/'}${href}`} onClick={() => setOpen(false)}>{label}</a>)}<Link to="/login">Clinician login</Link><button className="landing-button" onClick={() => { setOpen(false); onRequestTrial(); }}>Request a pilot <span aria-hidden="true" className="material-symbols-outlined">arrow_forward</span></button></nav>}
  </header>;
};
