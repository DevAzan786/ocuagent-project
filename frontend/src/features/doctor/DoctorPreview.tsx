import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { SiteFooter } from '../../components/layout/Footer';

/**
 * DoctorPreview — placeholder for the Clinician Workflow screens.
 * Will be replaced with the full Doctor Dashboard, Retinal Imaging Results,
 * and Doctor Sign-off screens once those Stitch designs are implemented.
 */
export const DoctorPreview: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface font-body-md">
      <Navbar onRequestTrial={() => undefined} />

      <main id="main-content" tabIndex={-1} className="flex-1 max-w-5xl mx-auto px-6 py-10 w-full">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-label-sm font-label-sm text-primary mb-6 hover:underline"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-base">arrow_back</span>
          Back to Platform Overview
        </Link>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl bg-surface-container-low flex items-center justify-center text-primary">
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">stethoscope</span>
            </div>
            <div>
              <span className="text-label-sm font-label-sm text-primary uppercase tracking-wider">
                MODULE 8 • CLINICIAN WORKFLOW
              </span>
              <h1 className="text-headline-md font-headline-md text-on-surface">
                Ophthalmologist Clinician Dashboard &amp; Signoff
              </h1>
            </div>
          </div>

          <p className="text-body-md font-body-md text-on-surface-variant max-w-2xl mb-8 leading-relaxed">
            This module provides the specialist ophthalmologist with daily case overview stats, urgent cases queue, dual eye fundus Grad CAM findings, differential diagnosis review, and the final physician signoff action center.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                icon: 'dashboard',
                label: 'Clinician Portal Dashboard',
                desc: 'Daily caseload stats, Urgent Need You alert panel, and today\'s schedule status.',
              },
              {
                icon: 'biotech',
                label: 'Retinal Imaging Results',
                desc: 'Side by Side OD/OS fundus review with Grad CAM overlays and progression tracking.',
              },
              {
                icon: 'how_to_reg',
                label: 'Clinical Report Signoff',
                desc: 'Human in the loop clinical report approval, prescription notes, and FHIR export.',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/60"
              >
                <div className="font-headline-sm text-headline-sm text-on-surface mb-1 flex items-center gap-2">
                  <span aria-hidden="true" className="material-symbols-outlined text-primary text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                <p className="text-body-sm font-body-sm text-on-surface-variant">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-outline-variant/60 flex items-center justify-between">
            <span className="text-caption font-caption text-outline">
              Screen 1 is live. Awaiting design handoff for Doctor workflow screens.
            </span>
            <Link
              to="/"
              className="px-4 py-2 bg-primary-container text-on-primary rounded-lg text-label-md font-label-md shadow-sm"
            >
              Return to Platform Home
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};
