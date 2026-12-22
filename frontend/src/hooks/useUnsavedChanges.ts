import { useEffect, useRef } from 'react';
import { useBlocker } from 'react-router-dom';
/** Protect links, programmatic navigation, history, and tab closure. */
export function useUnsavedChanges(dirty: boolean) {
  const bypass = useRef(false);
  const blocker = useBlocker(() => {
    if (bypass.current) { bypass.current = false; return false; }
    return dirty;
  });
  useEffect(() => {
    if (blocker.state === 'blocked') {
      if (window.confirm('Leave without saving these changes?')) blocker.proceed();
      else blocker.reset();
    }
  }, [blocker]);
  useEffect(() => {
    if (!dirty) return;
    const unload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    const sessionEnd = (event: Event) => { if (!window.confirm('Sign out without saving these changes?')) event.preventDefault(); else bypass.current = true; };
    window.addEventListener('ocuagent-before-session-end', sessionEnd);
    window.addEventListener('beforeunload', unload);
    return () => { window.removeEventListener('beforeunload', unload); window.removeEventListener('ocuagent-before-session-end', sessionEnd); };
  }, [dirty]);
  return (saved = false) => {
    const allowed = saved || !dirty || window.confirm('Leave without saving these changes?');
    if (allowed) bypass.current = true;
    return allowed;
  };
}
