import { api } from '../../services/api/endpoints';

export type UserRole = 'reception' | 'ophthalmologist';

export interface UserSession {
  role: UserRole;
  staffId: string;
  name: string;
  title: string;
  department: string;
  loggedInAt: string;
  expiresAt?: string;
}

const STORAGE_KEY = 'ocuagent_user_session';
const ROLE_KEY = 'ocuagent_user_role';
const isDemoAdapter = import.meta.env.DEV && import.meta.env.VITE_DATA_ADAPTER === 'demo';

function removeStoredSession(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ROLE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem('ocuagent_csrf');
    window.dispatchEvent(new Event('ocuagent-auth-change'));
    return true;
  } catch (err) {
    console.error('Failed to clear auth session from storage', err);
    return false;
  }
}

export const getStoredSession = (): UserSession | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserSession>;
    if (!['reception', 'ophthalmologist'].includes(parsed.role ?? '') || typeof parsed.staffId !== 'string' || typeof parsed.name !== 'string' || !Number.isFinite(Date.parse(parsed.loggedInAt ?? ''))) return null;
    if (parsed.expiresAt && (!Number.isFinite(Date.parse(parsed.expiresAt)) || Date.parse(parsed.expiresAt) <= Date.now())) return null;
    return parsed as UserSession;
  } catch (err) {
    console.error('Failed to read auth session from storage', err);
  }
  return null;
};

export const setStoredSession = (role: UserRole, staffId: string, remember = false, name?: string): UserSession => {
  const normalizedStaffId = staffId.trim();
  if (!normalizedStaffId) throw new Error('A verified staff identity is required to open the workstation.');
  const session: UserSession = {
    role,
    staffId: normalizedStaffId,
    name: name?.trim() || normalizedStaffId,
    title: role === 'reception' ? 'Reception & Intake Specialist' : 'Consultant Ophthalmologist',
    department: role === 'reception' ? 'Outpatient Admissions Hub' : 'Eye OPD · Room 3',
    loggedInAt: new Date().toISOString(),
  };

  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    (remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event('ocuagent-auth-change'));
  } catch {
    throw new Error('Session storage is unavailable. Enable browser storage and retry.');
  }

  return session;
};

export const clearStoredSession = async (): Promise<boolean> => {
  if (!window.dispatchEvent(new Event('ocuagent-before-session-end', { cancelable: true }))) return false;
  if (!isDemoAdapter) {
    try {
      await api.logout();
    } catch {
      window.dispatchEvent(new CustomEvent('ocuagent-session-end-failed'));
      return false;
    }
  }
  return removeStoredSession();
};

export const expireStoredSession = (): boolean => {
  if (!isDemoAdapter) void api.logout().catch(() => undefined);
  return removeStoredSession();
};

export const isReceptionStaff = (): boolean => {
  const session = getStoredSession();
  return session?.role === 'reception';
};

export const isDoctor = (): boolean => {
  const session = getStoredSession();
  return session?.role === 'ophthalmologist';
};
