
export enum DiagnosisLabel {
  HEALTHY = 0,
  COLD_EXPOSURE = 1,
  SYSTEMIC_COLD = 2,
  HEAT_PATTERN = 3,
  UNKNOWN = -1
}

export interface AcupointData {
  tdLeft: number;    // Thái Dương Trái
  tdRight: number;   // Thái Dương Phải
  ptLeft: number;    // Phong Trì Trái
  ptRight: number;   // Phong Trì Phải
  pp: number;        // Phong Phủ
}

export interface PatientInfo {
  tMin: number;
  tMax: number;
  gender: 'Nam' | 'Nữ';
  symptoms: string[];
}

export interface DiagnosisResult {
  label: DiagnosisLabel;
  labelName: string;
  deltaHN: number;
  deltaAsym: number;
  pPosNeck: number;
  warnings: string[];
  recommendation: string;
}
