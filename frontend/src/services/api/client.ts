import { ServiceError } from '../../domain/clinical';

export interface ProblemDetailResponse {
  type: string;
  title: string;
  status: number;
  code: 'VALIDATION' | 'NOT_FOUND' | 'CONFLICT' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'UNAVAILABLE' | 'INTERNAL_ERROR';
  detail?: string;
  request_id?: string;
  current_version?: number;
}

const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();
export const API_BASE = configuredApiBase ? `${configuredApiBase.replace(/\/$/, '')}/api/v1` : '/api/v1';
let csrfToken: string | undefined = typeof sessionStorage === 'undefined' ? undefined : sessionStorage.getItem('ocuagent_csrf') ?? undefined;
let authExpiryNotified = false;

export function resetAuthExpiryNotification() {
  authExpiryNotified = false;
}

export function setCsrfToken(token?: string) {
  csrfToken = token;
  if (typeof sessionStorage !== 'undefined') {
    if (token) sessionStorage.setItem('ocuagent_csrf', token);
    else sessionStorage.removeItem('ocuagent_csrf');
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new ServiceError(
      'OFFLINE',
      'You are offline. Reconnect and retry. No action was submitted.'
    );
  }

  if (!endpoint.startsWith('/') || endpoint.startsWith('//') || endpoint.includes('\\')) {
    throw new ServiceError('VALIDATION', 'Invalid API route.');
  }
  const baseUrl = new URL(API_BASE, window.location.origin);
  if (import.meta.env.PROD && baseUrl.protocol !== 'https:') {
    throw new ServiceError('UNAVAILABLE', 'The clinical API requires HTTPS.');
  }
  const url = new URL(`${baseUrl.pathname}${endpoint}`, baseUrl.origin);
  if (url.origin !== baseUrl.origin || !url.pathname.startsWith(`${baseUrl.pathname}/`)) {
    throw new ServiceError('VALIDATION', 'Invalid API route.');
  }
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData) && !(options.body instanceof Blob)) {
    headers.set('Content-Type', 'application/json');
  }

  if (csrfToken && !['GET', 'HEAD', 'OPTIONS'].includes((options.method ?? 'GET').toUpperCase())) {
    headers.set('X-CSRF-Token', csrfToken);
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: options.credentials || 'include',
      redirect: 'error',
      cache: 'no-store',
    });

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    if (!response.ok) {
      const requestPath = endpoint.split('?')[0];
      if (response.status === 401 && !requestPath.endsWith('/login') && !requestPath.endsWith('/logout') && !authExpiryNotified) {
        authExpiryNotified = true;
        window.dispatchEvent(new Event('ocuagent-auth-expired'));
      }
      if (isJson) {
        const errorData: ProblemDetailResponse = await response.json();
        const codeMap: Record<string, 'NOT_FOUND' | 'OFFLINE' | 'CONFLICT' | 'UNAVAILABLE' | 'VALIDATION' | 'UNAUTHORIZED' | 'FORBIDDEN'> = {
          NOT_FOUND: 'NOT_FOUND',
          CONFLICT: 'CONFLICT',
          VALIDATION: 'VALIDATION',
          UNAUTHORIZED: 'UNAUTHORIZED',
          FORBIDDEN: 'FORBIDDEN',
          UNAVAILABLE: 'UNAVAILABLE',
          OFFLINE: 'OFFLINE',
        };
        const mappedCode = codeMap[errorData.code] ?? (response.status === 401 ? 'UNAUTHORIZED' : response.status === 403 ? 'FORBIDDEN' : response.status === 409 ? 'CONFLICT' : response.status === 404 ? 'NOT_FOUND' : 'UNAVAILABLE');
        const err = new ServiceError(mappedCode, errorData.detail || errorData.title || `API error ${response.status}`);
        throw err;
      }
      throw new ServiceError('UNAVAILABLE', `Server returned status ${response.status}`);
    }

    if (isJson) {
      return (await response.json()) as T;
    }
    return (await response.text()) as unknown as T;
  } catch (err) {
    if (err instanceof ServiceError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ServiceError(
      'UNAVAILABLE',
      err instanceof Error ? err.message : 'Network request failed'
    );
  }
}

