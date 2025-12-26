
import { GoogleGenAI, Type } from "@google/genai";
import { AcupointData, PatientInfo, DiagnosisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getAIDiagnosis(data: AcupointData, info: PatientInfo, calculation: Partial<DiagnosisResult>) {
  const prompt = `
    Dựa trên báo cáo kỹ thuật phân loại bệnh qua nhiệt độ huyệt đạo:
    - Thái Dương (Trái/Phải): ${data.tdLeft}°C / ${data.tdRight}°C
    - Phong Trì (Trái/Phải): ${data.ptLeft}°C / ${data.ptRight}°C
    - Phong Phủ: ${data.pp}°C
    - Thân nhiệt nền: T_min=${info.tMin}°C, T_max=${info.tMax}°C
    - Giới tính: ${info.gender}
    - Chỉ số tính toán: Delta(H-N)=${calculation.deltaHN}, Delta(Asym)=${calculation.deltaAsym}, P_pos(GB20)=${calculation.pPosNeck}

    Hãy đưa ra phân tích sâu hơn dựa trên logic:
    1. Label 0: Bình thường (34.8-36.2, Delta < 1.0)
    2. Label 1: Nhiễm lạnh cổ (< 34.6, Delta >= 1.5)
    3. Label 2: Hư hàn (Thấp đều, Delta < 0.8)
    4. Label 3: Nhiệt/Sốt (> 36.5 toàn bộ)

    Trả về kết quả dưới dạng JSON với các trường: analysis (chuẩn đoán chi tiết), recommendation (lời khuyên y học cổ truyền).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING },
            recommendation: { type: Type.STRING }
          },
          required: ["analysis", "recommendation"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
}
