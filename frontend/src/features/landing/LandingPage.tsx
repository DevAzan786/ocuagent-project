import React, { useState } from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { SiteFooter } from '../../components/layout/Footer';
import { HeroSection } from './components/HeroSection';
import { MetricsStrip } from './components/MetricsStrip';
import { PipelineFlow } from './components/PipelineFlow';
import { ComplianceSection } from './components/ComplianceSection';
import { PilotModal } from './components/PilotModal';
import { ImagingSection, CareTeamSection, ContinuitySection, LandingFAQ } from './components/ClinicalSections';
import './landing.css';

export const LandingPage: React.FC = () => {
  const [pilotModalOpen, setPilotModalOpen] = useState(false);
  const openPilot = () => setPilotModalOpen(true);
  return (
    <div className="landing-page">
      <Navbar onRequestTrial={openPilot} />
      <main id="main-content" tabIndex={-1}>
        <HeroSection onRequestTrial={openPilot} />
        <MetricsStrip />
        <PipelineFlow />
        <ImagingSection />
        <CareTeamSection />
        <ContinuitySection />
        <ComplianceSection />
        <LandingFAQ />
        <section className="landing-container landing-cta" aria-label="Request a pilot">
          <h2>See how OcuAgent fits your clinic.</h2>
          <button className="landing-button" onClick={openPilot}>Request a pilot <span aria-hidden="true" className="material-symbols-outlined">arrow_forward</span></button>
        </section>
      </main>
      <SiteFooter onContact={openPilot} />
      <PilotModal isOpen={pilotModalOpen} onClose={() => setPilotModalOpen(false)} />
    </div>
  );
};
