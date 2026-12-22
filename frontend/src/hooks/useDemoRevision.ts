import { useSyncExternalStore } from 'react';
import { clinicalService } from '../services/clinicalService';
export const useDemoRevision = () => useSyncExternalStore(clinicalService.subscribe, clinicalService.getRevision);
