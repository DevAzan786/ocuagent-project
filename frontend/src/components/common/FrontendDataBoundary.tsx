import React, { useEffect, useState } from 'react';
import { useAuthSession } from '../../features/auth/useAuthSession';
import { Navigate, useLocation } from 'react-router-dom';
import { clinicalService } from '../../services/clinicalService';
import { ServiceState } from './ServiceState';
import { expireStoredSession } from '../../features/auth/authStore';
export function FrontendDataBoundary({ children }: { children: React.ReactNode }) {
  const { session } = useAuthSession();
  const { pathname, search } = useLocation(); const publicPage = pathname === '/' || pathname === '/login';
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading'); const [attempt, setAttempt] = useState(0);
  const [sessionEndFailed, setSessionEndFailed] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => { const update = () => setOffline(!navigator.onLine); window.addEventListener('online', update); window.addEventListener('offline', update); return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); }; }, []);
  useEffect(() => {
    const showFailure = () => setSessionEndFailed(true);
    window.addEventListener('ocuagent-session-end-failed', showFailure);
    return () => window.removeEventListener('ocuagent-session-end-failed', showFailure);
  }, []);
  useEffect(() => {
    const endExpiredSession = () => { expireStoredSession(); };
    window.addEventListener('ocuagent-auth-expired', endExpiredSession);
    return () => window.removeEventListener('ocuagent-auth-expired', endExpiredSession);
  }, []);
  useEffect(() => {
    let active = true;
    if (publicPage || !session) {
      setState('ready');
      return () => { active = false; };
    }
    setState('loading');
    clinicalService.initialize()
      .then(() => { if (active) setState('ready'); })
      .catch(() => { if (active) setState('error'); });
    return () => { active = false; };
  }, [attempt, publicPage, session]);
  if (publicPage) return <>{sessionEndFailed && <div role="alert" className="fixed top-3 left-3 right-3 z-[100] mx-auto max-w-xl rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-950 shadow-lg">Sign out could not be confirmed by the server. Check your connection and try again.</div>}{children}</>;
  if (!session) return <Navigate to={`/login?returnTo=${encodeURIComponent(pathname + search)}`} replace />;
  if (state === 'loading') return <ServiceState title="Loading records" message="Preparing the shared clinical workspace." />;
  if (state === 'error') return <ServiceState title="Records unavailable" message="Reconnect and retry. No patient has been substituted." onRetry={() => setAttempt(n => n + 1)} />;
  return <>{sessionEndFailed && <div role="alert" className="fixed top-3 left-3 right-3 z-[100] mx-auto max-w-xl rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-950 shadow-lg">Sign out could not be confirmed by the server. Check your connection and try again.</div>}{offline && <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-950 lg:pl-72" role="status">Offline. Reconnect before saving changes.</div>}{children}</>;
}
