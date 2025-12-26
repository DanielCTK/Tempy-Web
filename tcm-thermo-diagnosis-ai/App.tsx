import React, { useState, useMemo } from 'react';
import { AcupointData, PatientInfo } from './types';
import { calculateDiagnosis } from './logic';
import { Icons, DIAGNOSIS_METADATA } from './constants';

const App: React.FC = () => {
  const [acupointData, setAcupointData] = useState<AcupointData>({
    tdLeft: 36.5, tdRight: 36.5, ptLeft: 34.0, ptRight: 34.0, pp: 34.2
  });

  const [patientInfo, setPatientInfo] = useState<PatientInfo>({
    tMin: 33.5, tMax: 36.8, gender: 'Nam', symptoms: []
  });

  const [pklResult, setPklResult] = useState<{ label: number; probability?: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const diagnosis = useMemo(() => calculateDiagnosis(acupointData, patientInfo), [acupointData, patientInfo]);

  const handleInputChange = (field: keyof AcupointData, value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num)) setAcupointData(prev => ({ ...prev, [field]: num }));
  };

  const triggerModelDiagnosis = async () => {
  setIsLoading(true);
  setError(null);
  
  try {
    const genderValue = patientInfo.gender === 'Nam' ? 1 : 0;

    // PHẢI GỬI ĐỦ 11 CỘT VÀ ĐÚNG THỨ TỰ CỦA FEATURE_NAMES
    const featureVector = [
      acupointData.tdLeft,    // 1. T1_TD_L
      acupointData.tdRight,   // 2. T2_TD_R
      acupointData.ptLeft,    // 3. T3_PT_L
      acupointData.ptRight,   // 4. T4_PT_R
      acupointData.pp,        // 5. T5_PP
      diagnosis.deltaHN,      // 6. Delta_HN
      diagnosis.deltaAsym,    // 7. Delta_Asym
      30,                     // 8. Age (GIÁ TRỊ MẶC ĐỊNH)
      0,                      // 9. Chronic (GIÁ TRỊ MẶC ĐỊNH)
      genderValue,            // 10. Gender_Num
      diagnosis.pPosNeck      // 11. P_pos_Neck
    ];

    const response = await fetch('http://localhost:5000/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ features: featureVector }),
    });

    if (!response.ok) throw new Error("Server Python không phản hồi (Port 5000)");

    const result = await response.json();
    
    if (result.success) {
      setPklResult({ label: result.label, probability: result.probability });
    } else {
      setError(result.error);
    }
  } catch (err: any) {
    setError("Lỗi: " + err.message);
  } finally {
    setIsLoading(false);
  }
};

  const activeLabel = pklResult !== null ? pklResult.label : -1;
  const metadata = DIAGNOSIS_METADATA[activeLabel as keyof typeof DIAGNOSIS_METADATA];

  return (
    <div className="min-h-screen p-4 md:p-8 bg-slate-50 text-slate-900">
      <header className="max-w-6xl mx-auto mb-8 text-center">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-3">
          <Icons.Activity className="text-emerald-600 w-8 h-8" />
          TCM ML-Diagnosis AI
        </h1>
        <p className="text-slate-500 mt-2 text-sm uppercase tracking-widest font-semibold italic">
          Model: yhct_model.pkl (11 Features)
        </p>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* INPUTS */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 border-b pb-2">
              <Icons.Thermometer className="text-emerald-500" /> Cảm biến nhiệt độ
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {Object.keys(acupointData).map((key) => (
                <div key={key} className={key === 'pp' ? 'col-span-2' : ''}>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{key}</label>
                  <input 
                    type="number" step="0.1" 
                    value={(acupointData as any)[key]} 
                    onChange={(e) => handleInputChange(key as keyof AcupointData, e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" 
                  />
                </div>
              ))}
            </div>
          </section>

          <button 
            onClick={triggerModelDiagnosis}
            disabled={isLoading}
            className={`w-full py-4 text-white font-bold rounded-xl transition-all shadow-lg ${
              isLoading ? 'bg-slate-400' : 'bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-emerald-100'
            }`}
          >
            {isLoading ? 'ĐANG DỰ ĐOÁN...' : 'CHẨN ĐOÁN NGAY'}
          </button>
          
          {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs border border-red-100 font-medium">⚠️ {error}</div>}
        </div>

        {/* RESULTS */}
        <div className="lg:col-span-7">
          <section className="bg-white p-8 rounded-3xl shadow-md border border-slate-100 min-h-[450px]">
            <h2 className="text-xl font-bold mb-6 text-slate-700">Báo cáo chẩn đoán</h2>

            {activeLabel !== -1 ? (
              <div className={`p-6 rounded-2xl mb-8 border-l-8 animate-in fade-in duration-500 ${metadata?.color || 'bg-slate-100'}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-black mb-2">{metadata?.title || `Kết quả: Nhãn ${activeLabel}`}</h3>
                    <p className="text-sm leading-relaxed text-slate-700">{metadata?.description || "Chưa có dữ liệu mô tả cho nhãn này trong constants.ts"}</p>
                    {pklResult?.probability !== undefined && (
                      <div className="mt-4 inline-block px-3 py-1 bg-white/50 rounded-full text-[10px] font-bold uppercase">
                        Độ chính xác: {(pklResult.probability * 100).toFixed(1)}%
                      </div>
                    )}
                  </div>
                  <div className="text-5xl font-black opacity-10">0{activeLabel}</div>
                </div>
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl text-slate-300">
                <Icons.Activity className="w-12 h-12 mb-2 opacity-20" />
                <p className="font-medium">Nhấn chẩn đoán để xem kết quả</p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="bg-slate-50 p-3 rounded-lg text-center">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Delta HN</div>
                <div className="text-lg font-bold">{diagnosis.deltaHN.toFixed(2)}</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg text-center">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Asymmetry</div>
                <div className="text-lg font-bold">{diagnosis.deltaAsym.toFixed(2)}</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg text-center">
                <div className="text-[10px] text-slate-400 font-bold uppercase">P-Pos</div>
                <div className="text-lg font-bold">{diagnosis.pPosNeck.toFixed(2)}</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg text-center">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Giới tính</div>
                <div className="text-lg font-bold">{patientInfo.gender}</div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;