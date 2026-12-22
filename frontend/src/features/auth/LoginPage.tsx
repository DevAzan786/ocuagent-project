import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { setStoredSession } from './authStore';
import { api } from '../../services/api/endpoints';

/**
 * LoginPage — "OcuAgent Clinical Workstation Login"
 *
 * Exact match to Stitch screen e2a985f818d147ce89cc856fa2e49736.
 * The selected station is a routing hint in demo mode; the authenticated server role
 * determines the destination for real accounts.
 * This screen has its own minimal header/footer (no shared site Navbar).
 */

type Role = 'reception' | 'ophthalmologist';
const isDemoAdapter = import.meta.env.DEV && import.meta.env.VITE_DATA_ADAPTER === 'demo';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState<Role>('ophthalmologist');
  const [staffId, setStaffId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberTerminal, setRememberTerminal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  /** Role selection is a UI hint only; the server-provisioned role is authoritative. */
  const handleRoleChange = (newRole: Role) => {
    setRole(newRole);
    setError('');
  };

  /** Navigation fix: route based on selected role */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!staffId.trim() || !password) {
      setError('Please enter your Staff ID / Email and password.');
      return;
    }
    setIsLoading(true);
    let serverSessionStarted = false;
    try {
      let destinationRole = role;
      if (!isDemoAdapter) {
        await api.login(staffId.trim(), password);
        serverSessionStarted = true;
        const session = await api.getSession();
        if (session.role !== 'RECEPTION' && session.role !== 'OPHTHALMOLOGIST') {
          throw new Error('This account does not have a clinical workstation role.');
        }
        const actualRole = session.role === 'RECEPTION' ? 'reception' : 'ophthalmologist';
        destinationRole = actualRole;
        setStoredSession(actualRole, session.email, rememberTerminal, session.name);
      } else {
        setStoredSession(role, staffId, rememberTerminal);
      }
      serverSessionStarted = false;
      const target = params.get('returnTo');
      const allowed = target?.startsWith('/') && !target.startsWith('//') && !target.includes('\\') && !target.startsWith('/login');
      navigate(allowed && target ? target : destinationRole === 'ophthalmologist' ? '/doctor' : '/reception', { replace: true });
    } catch (err) {
      let message = (err as Error).message;
      if (serverSessionStarted) {
        try {
          await api.logout();
        } catch {
          message = 'Sign-in could not be completed, and the server session could not be revoked. Check your connection before trying again.';
        }
      }
      setError(message);
    }
    finally { setIsLoading(false); }
  };

  const handleSSO = () => {
    setError(
      'Hospital single sign-on is not configured. Use your provisioned staff account.',
    );
  };

  /* ─── Tab classes ─────────────────────────────────────────────── */
  const activeTab =
    'py-2 px-3 text-center rounded bg-surface-container-lowest text-primary-container font-label-md text-label-md font-semibold border border-[#CBD5E1] shadow-sm transition-all duration-150 min-w-0';
  const inactiveTab =
    'py-2 px-3 text-center rounded text-on-surface-variant font-label-md text-label-md hover:text-on-surface transition-all duration-150 min-w-0';

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center antialiased selection:bg-primary-fixed selection:text-on-primary-fixed"
      style={{ backgroundColor: '#F8FAFC', color: '#131b2e' }}
    >

      {/* ── Authentication Card ──────────────────────────────────── */}
      <main id="main-content" tabIndex={-1} className="w-full max-w-[520px] px-4 py-8">
        <div className="bg-surface-container-lowest border border-[#E2E8F0] rounded-xl shadow-sm p-5 sm:p-8 transition-shadow">

            {/* Header Branding */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-12 h-12 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] flex items-center justify-center text-primary-container mb-3">
                <span aria-hidden="true"
                  className="material-symbols-outlined text-[28px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  shield_with_heart
                </span>
              </div>
              <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight">
                OcuAgent
              </h1>
              <p className="font-label-lg text-label-lg text-on-surface-variant font-medium mt-0.5 tracking-wide">
                Hospital Clinical Workstation
              </p>
              {isDemoAdapter && (
                <p role="status" className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-left text-xs leading-relaxed text-amber-950">
                  Demonstration mode uses sample data only. Do not enter real patient information.
                </p>
              )}
            </div>

            {/* Role Segmented Control */}
            <div className="mb-6">
              <label className="block font-label-md text-label-md text-on-surface-variant mb-1.5 font-medium">
                Select Station Duty
              </label>
              <div
                className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] rounded-lg border border-[#E2E8F0] overflow-hidden"
                role="tablist"
              >
                <button
                  id="tab-reception"
                  role="tab"
                  type="button"
                  aria-selected={role === 'reception'}
                  onClick={() => handleRoleChange('reception')}
                  className={role === 'reception' ? activeTab : inactiveTab}
                >
                  Reception / Intake Desk
                </button>
                <button
                  id="tab-ophthalmologist"
                  role="tab"
                  type="button"
                  aria-selected={role === 'ophthalmologist'}
                  onClick={() => handleRoleChange('ophthalmologist')}
                  className={role === 'ophthalmologist' ? activeTab : inactiveTab}
                >
                  Consultant Ophthalmologist
                </button>
              </div>
            </div>

            {/* Authentication Form */}
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>

              {/* Staff Credential Field */}
              <div>
                <label
                  htmlFor="staff-id"
                  className="block font-label-lg text-label-lg text-on-surface font-semibold mb-1"
                >
                  Hospital Staff ID / Email
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                    <span aria-hidden="true" className="material-symbols-outlined text-[18px]">badge</span>
                  </div>
                  <input
                    id="staff-id"
                    name="staff-id"
                    type="text"
                    required
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                  placeholder="Your hospital email address"
                    autoComplete="username"
                    className="block w-full pl-10 pr-3 py-2.5 bg-surface-container-lowest border border-[#CBD5E1] rounded-lg text-on-surface font-body-md text-body-md focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors outline-none"
                  />
                </div>

              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="password"
                  className="block font-label-lg text-label-lg text-on-surface font-semibold mb-1"
                >
                  Password
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                    <span aria-hidden="true" className="material-symbols-outlined text-[18px]">key</span>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    className="block w-full pl-10 pr-10 py-2.5 bg-surface-container-lowest border border-[#CBD5E1] rounded-lg text-on-surface font-body-md text-body-md focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-on-surface-variant hover:text-on-surface transition-colors focus:outline-none"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Terminal Options Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberTerminal}
                    onChange={(e) => setRememberTerminal(e.target.checked)}
                    className="w-4 h-4 rounded text-primary-container border-[#94A3B8] focus:ring-primary-container focus:ring-offset-0 transition"
                  />
                  <span className="font-body-sm text-body-sm text-on-surface">
                    Remember this workstation
                  </span>
                </label>
                {/* FIX: button instead of dead href="#it-support" */}
                <button
                  type="button"
                  onClick={() => setError('Account recovery is not connected yet.')}
                  className="font-label-md text-label-md text-primary-container hover:underline font-medium transition-colors"
                >
                  IT Support / Reset
                </button>
              </div>

              {/* Error Message */}
              {error && (
                <div role="alert" className="flex items-start gap-2 p-3 rounded-lg bg-error-container border border-error/20 text-on-error-container">
                  <span aria-hidden="true" className="material-symbols-outlined text-[16px] mt-0.5 shrink-0">error</span>
                  <p className="font-body-sm text-body-sm leading-relaxed">{error}</p>
                </div>
              )}

              {/* Primary Access Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 bg-primary-container hover:bg-[#115E59] active:bg-[#0d4f4a] text-on-primary font-label-lg text-label-lg font-semibold py-3 px-4 rounded-lg shadow-sm transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <span aria-hidden="true"
                        className="material-symbols-outlined text-[18px] animate-spin"
                        style={{ animationDuration: '0.8s' }}
                      >
                        progress_activity
                      </span>
                      <span>Opening workstation…</span>
                    </>
                  ) : (
                    <>
                      <span>Access Workstation</span>
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </>
                  )}
                </button>
              </div>

              {/* Divider */}
              <div className="relative my-4">
                <div aria-hidden="true" className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E2E8F0]"></div>
                </div>
                <div className="relative flex justify-center text-center">
                  <span className="bg-surface-container-lowest px-3 font-caption text-caption uppercase text-on-surface-variant tracking-wider font-semibold">
                    OR CONTINUE WITH
                  </span>
                </div>
              </div>

              {/* Enterprise SSO Secondary Action */}
              <div>
                <button
                  type="button"
                  onClick={handleSSO}
                  className="w-full flex items-center justify-center gap-2.5 bg-surface-container-lowest hover:bg-[#F8FAFC] active:bg-[#F1F5F9] border border-[#CBD5E1] text-on-surface font-label-lg text-label-lg font-medium py-2.5 px-4 rounded-lg transition-colors duration-150"
                >
                  <span aria-hidden="true"
                    className="material-symbols-outlined text-[18px] text-primary"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    domain_verification
                  </span>
                  <span>Hospital Single Sign-On (not configured)</span>
                </button>
              </div>

            </form>
        </div>
      </main>
    </div>
  );
};
