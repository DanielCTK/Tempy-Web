
import React from 'react';

export const DIAGNOSIS_METADATA = {
  0: {
    title: "Bình Thường (Healthy)",
    color: "bg-green-100 text-green-800 border-green-200",
    description: "Các chỉ số nhiệt độ nằm trong ngưỡng an toàn. Lưu thông khí huyết ổn định."
  },
  1: {
    title: "Nhiễm Lạnh Cổ (Cold Exposure)",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Vùng gáy giảm nhiệt sâu. Có dấu hiệu đau cứng cổ gáy cấp hoặc khó quay đầu."
  },
  2: {
    title: "Hư Hàn (Systemic Cold)",
    color: "bg-cyan-100 text-cyan-800 border-cyan-200",
    description: "Thân nhiệt thấp toàn diện. Cần chú ý bồi bổ nội tạng và giữ ấm cơ thể."
  },
  3: {
    title: "Nhiệt / Sốt (Heat Pattern)",
    color: "bg-red-100 text-red-800 border-red-200",
    description: "Nhiệt độ các huyệt đạo cao bất thường. Biểu hiện của tình trạng viêm hoặc sốt."
  }
};

export const Icons = {
  Thermometer: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/></svg>
  ),
  Alert: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
  ),
  Activity: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
  ),
  ChevronRight: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="9 18 15 12 9 6"/></svg>
  )
};
