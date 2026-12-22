import React, { lazy, Suspense } from 'react';
import { FrontendDataBoundary } from './components/common/FrontendDataBoundary';
import { createBrowserRouter, RouterProvider, Routes, Route, Navigate } from 'react-router-dom';
import { DoctorRouteGuard } from './features/auth/DoctorRouteGuard';
import { ErrorBoundary } from './components/common/ErrorBoundary';

const LandingPage = lazy(() => import('./features/landing/LandingPage').then((page) => ({ default: page.LandingPage })));
const LoginPage = lazy(() => import('./features/auth/LoginPage').then((page) => ({ default: page.LoginPage })));
const PatientDirectoryPage = lazy(() => import('./features/reception/PatientDirectoryPage').then((page) => ({ default: page.PatientDirectoryPage })));
const PatientRegistrationPage = lazy(() => import('./features/reception/PatientRegistrationPage').then((page) => ({ default: page.PatientRegistrationPage })));
const IntakeChatPage = lazy(() => import('./features/reception/IntakeChatPage').then((page) => ({ default: page.IntakeChatPage })));
const FundusCapturePage = lazy(() => import('./features/reception/FundusCapturePage').then((page) => ({ default: page.FundusCapturePage })));
const ClinicianDashboardPage = lazy(() => import('./features/doctor/ClinicianDashboardPage').then((page) => ({ default: page.ClinicianDashboardPage })));
const ClinicalSignoffPage = lazy(() => import('./features/doctor/ClinicalSignoffPage').then((page) => ({ default: page.ClinicalSignoffPage })));
const PipelineExecutionPage = lazy(() => import('./features/pipeline/PipelineExecutionPage').then((page) => ({ default: page.PipelineExecutionPage })));
const LongitudinalTrackingPage = lazy(() => import('./features/tracking/LongitudinalTrackingPage').then((page) => ({ default: page.LongitudinalTrackingPage })));
const ClinicalSchedulePage = lazy(() => import('./features/schedule/ClinicalSchedulePage').then((page) => ({ default: page.ClinicalSchedulePage })));
const ClinicalWorklistPage = lazy(() => import('./features/worklist/ClinicalWorklistPage').then((page) => ({ default: page.ClinicalWorklistPage })));
const ClinicalDocumentViewerPage = lazy(() => import('./features/doctor/document/ClinicalDocumentViewerPage').then((page) => ({ default: page.ClinicalDocumentViewerPage })));

/**
 * App Router
 *
 * /           → Landing page (Screen 1)
 * /login      → Clinical Workstation Login (Screen 2)
 * /reception  → Patient Directory & Intake Hub (Screen 3)
 * /reception/new-patient → Patient Registration & Intake Wizard (Screen 4)
 * /reception/intake/:id  → Clinical AI Intake Chat & Consultation (Screen 5)
 * /reception/fundus      → Retinal Fundus Photography Preparation & Capture (Screen 6)
 * /pipeline   → Clinical Pipeline Execution & Progress (Screen 9)
 * /doctor     → Clinician Portal Dashboard (Screen 7)
 * /doctor/signoff → Clinical Report Sign-Off Workstation (Screen 8)
 * /doctor/patients → Patient Directory & Longitudinal Disease Tracking (Screen 10)
 * /doctor/schedule → Clinical Appointment Schedule & Patient Queue (Screen 11)
 * /doctor/worklist → Clinical Worklist & Triage Queue (Screen 12)
 * /doctor/document → Clinical Document Viewer & EHR Print Preview (Screen 13)
 * /doctor/diagnostics/:id → Clinical Report Sign-Off Workstation (Screen 8)
 * *           → Redirect to /
 */
const ApplicationRoutes: React.FC = () => {
  return (
    <ErrorBoundary>
      <>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <FrontendDataBoundary><Suspense fallback={<p role="status" className="p-6 text-sm text-slate-600">Loading workstation…</p>}><Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          {/* Reception module */}
          <Route path="/reception" element={<PatientDirectoryPage />} />
          <Route path="/reception/new-patient" element={<PatientRegistrationPage />} />
          <Route path="/reception/registration" element={<PatientRegistrationPage />} />
          <Route path="/reception/intake" element={<IntakeChatPage />} />
          <Route path="/reception/intake/:id" element={<IntakeChatPage />} />
          <Route path="/reception/triage" element={<IntakeChatPage />} />
          <Route path="/reception/fundus" element={<FundusCapturePage />} />
          <Route path="/reception/fundus-capture" element={<FundusCapturePage />} />
          <Route path="/reception/pipeline" element={<PipelineExecutionPage />} />
          <Route path="/reception/*" element={<PatientDirectoryPage />} />
          {/* Pipeline module */}
          <Route path="/pipeline" element={<PipelineExecutionPage />} />
          {/* Doctor module (Protected by DoctorRouteGuard — blocks Reception staff) */}
          <Route path="/doctor" element={<DoctorRouteGuard><ClinicianDashboardPage /></DoctorRouteGuard>} />
          <Route path="/doctor/dashboard" element={<DoctorRouteGuard><ClinicianDashboardPage /></DoctorRouteGuard>} />
          <Route path="/doctor/urgent" element={<DoctorRouteGuard><ClinicalWorklistPage /></DoctorRouteGuard>} />
          <Route path="/doctor/patients" element={<DoctorRouteGuard><LongitudinalTrackingPage /></DoctorRouteGuard>} />
          <Route path="/doctor/tracking" element={<DoctorRouteGuard><LongitudinalTrackingPage /></DoctorRouteGuard>} />
          <Route path="/doctor/worklist" element={<DoctorRouteGuard><ClinicalWorklistPage /></DoctorRouteGuard>} />
          <Route path="/doctor/triage" element={<DoctorRouteGuard><ClinicalWorklistPage /></DoctorRouteGuard>} />
          <Route path="/worklist" element={<DoctorRouteGuard><ClinicalWorklistPage /></DoctorRouteGuard>} />
          <Route path="/patients" element={<DoctorRouteGuard><LongitudinalTrackingPage /></DoctorRouteGuard>} />
          <Route path="/doctor/schedule" element={<DoctorRouteGuard><ClinicalSchedulePage /></DoctorRouteGuard>} />
          <Route path="/schedule" element={<DoctorRouteGuard><ClinicalSchedulePage /></DoctorRouteGuard>} />
          <Route path="/doctor/document" element={<DoctorRouteGuard><ClinicalDocumentViewerPage /></DoctorRouteGuard>} />
          <Route path="/doctor/ehr-preview" element={<DoctorRouteGuard><ClinicalDocumentViewerPage /></DoctorRouteGuard>} />
          <Route path="/doctor/print" element={<DoctorRouteGuard><ClinicalDocumentViewerPage /></DoctorRouteGuard>} />
          <Route path="/doctor/signoff" element={<DoctorRouteGuard><ClinicalSignoffPage /></DoctorRouteGuard>} />
          <Route path="/doctor/diagnostics" element={<DoctorRouteGuard><ClinicalSignoffPage /></DoctorRouteGuard>} />
          <Route path="/doctor/diagnostics/:id" element={<DoctorRouteGuard><ClinicalSignoffPage /></DoctorRouteGuard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes></Suspense></FrontendDataBoundary>
      </>
    </ErrorBoundary>
  );
};

const router = createBrowserRouter([{ path: '*', element: <ApplicationRoutes /> }]);
export const App = () => <RouterProvider router={router} />;
export default App;
