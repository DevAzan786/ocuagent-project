import { useState, useEffect } from 'react';
import { getStoredSession, UserSession } from './authStore';

export const useAuthSession = () => {
  const [session, setSession] = useState<UserSession | null>(() => getStoredSession());

  useEffect(() => {
    const handleAuthChange = () => {
      setSession(getStoredSession());
    };

    const timer = window.setInterval(handleAuthChange, 30000);
    window.addEventListener('focus', handleAuthChange);
    window.addEventListener('ocuagent-auth-change', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', handleAuthChange);
      window.removeEventListener('ocuagent-auth-change', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, []);

  return {
    session,
    role: session?.role ?? null,
    isReception: session?.role === 'reception',
    isDoctor: session?.role === 'ophthalmologist',
  };
};
