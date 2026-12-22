export type EyeLateralPolarity = 'OD' | 'OS';

export interface EyeScanData {
  eye: EyeLateralPolarity;
  title: string;
  latinName: string;
  statusBadge: {
    label: string;
    bg: string;
    border: string;
    text: string;
  };
  imageUrl: string;
  fileName: string;
  fileSize: string;
  viewAngle: string;
  polarityTag: string;
  gradabilityScore: number;
  confidenceBadge: string;
  illumination: 'Pass' | 'Fail';
  macularCentration: 'Pass' | 'Fail';
  fieldClarity: number;
}
