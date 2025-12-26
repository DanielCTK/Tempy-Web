
import { AcupointData, PatientInfo, DiagnosisResult, DiagnosisLabel } from './types';
import { DIAGNOSIS_METADATA } from './constants';

export function calculateDiagnosis(data: AcupointData, info: PatientInfo): DiagnosisResult {
  const avgTD = (data.tdLeft + data.tdRight) / 2;
  const avgPT = (data.ptLeft + data.ptRight) / 2;
  
  // Formula 2: Gradient Đầu - Gáy
  const deltaHN = avgTD - avgPT;
  
  // Formula 3: Bất đối xứng
  const deltaAsym = Math.abs(data.ptLeft - data.ptRight);
  
  // Formula 1: Chuẩn hóa vị trí tương đối cho Phong Trì (GB20)
  // Sử dụng trung bình Phong Trì để đánh giá vùng gáy
  const pPosNeck = (avgPT - info.tMin) / (info.tMax - info.tMin);
  
  let label = DiagnosisLabel.UNKNOWN;
  const warnings: string[] = [];

  // Logic Gán Nhãn (Label Logic Matrix)
  
  // Check Label 3: Heat Pattern
  if (data.tdLeft > 36.5 && data.tdRight > 36.5 && data.ptLeft > 36.5 && data.ptRight > 36.5 && data.pp > 36.5) {
    label = DiagnosisLabel.HEAT_PATTERN;
  }
  // Check Label 1: Cold Exposure
  else if (avgPT < 34.6 && deltaHN >= 1.5) {
    label = DiagnosisLabel.COLD_EXPOSURE;
  }
  // Check Label 2: Systemic Cold
  else if (avgTD < 35.5 && avgPT < 35.5 && deltaHN < 0.8) {
    label = DiagnosisLabel.SYSTEMIC_COLD;
  }
  // Check Label 0: Healthy
  else if (avgPT >= 34.8 && avgPT <= 36.2 && deltaHN < 1.0) {
    label = DiagnosisLabel.HEALTHY;
  } else {
    // Fallback based on closest characteristics
    if (deltaHN > 1.2) label = DiagnosisLabel.COLD_EXPOSURE;
    else if (avgPT < 34.8) label = DiagnosisLabel.SYSTEMIC_COLD;
    else label = DiagnosisLabel.HEALTHY;
  }

  // Warning for Asymmetry (Formula 3)
  if (deltaAsym > 0.5) {
    warnings.push(`Cảnh báo lệch/Viêm một bên (ΔAsym = ${deltaAsym.toFixed(2)}°C > 0.5°C)`);
  }

  // P_pos Warning (Formula 1)
  if (pPosNeck < 0.1) {
    warnings.push("Huyệt gáy đang ở vùng lạnh nhất cơ thể (Nguy cơ nhiễm lạnh cao).");
  } else if (pPosNeck > 0.9) {
    warnings.push("Huyệt gáy đang ở vùng nóng nhất cơ thể (Nguy cơ viêm).");
  }

  return {
    label,
    labelName: DIAGNOSIS_METADATA[label as keyof typeof DIAGNOSIS_METADATA]?.title || "Chưa xác định",
    deltaHN,
    deltaAsym,
    pPosNeck,
    warnings,
    recommendation: "Vui lòng tham khảo ý kiến chuyên gia y tế."
  };
}
