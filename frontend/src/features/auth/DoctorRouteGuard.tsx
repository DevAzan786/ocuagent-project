import React from 'react';
import { useAuthSession } from './useAuthSession';
import { ClinicianAccessDenied } from './ClinicianAccessDenied';

interface DoctorRouteGuardProps {
  children: React.ReactNode;
}

/**
 * DoctorRouteGuard — Strictly prevents Reception staff from opening the Doctor Portal.
 *
 * If the current authenticated session is assigned the 'reception' role, this guard
 * blocks access and renders the clinical 403 ClinicianAccessDenied gate.
 */
export const DoctorRouteGuard: React.FC<DoctorRouteGuardProps> = ({ children }) => {
  const { isReception } = useAuthSession();

  if (isReception) {
    return <ClinicianAccessDenied />;
  }

  return <>{children}</>;
};
