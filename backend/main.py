from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np

app = Flask(__name__)
CORS(app)

# Load model
MODEL_PATH = r'C:\Tempy\backend\model\yhct_model.pkl'
model = joblib.load(MODEL_PATH)

MODEL_COLUMNS = [
    'T1_TD_L', 'T2_TD_R', 'T3_PT_L', 'T4_PT_R', 'T5_PP', 
    'Age', 'Chronic', 'Delta_HN', 'Delta_Asym', 'T_min', 'T_max'
]

def expert_rules_override(t_min, t_max, delta_hn, delta_asym):
    """
    Hàm áp dụng luật cứng từ Báo cáo kỹ thuật (Page 1 PDF)
    Trả về: Label (int) hoặc None (nếu để AI quyết định)
    """
    # LUẬT 1: Sốt cao (Heat Pattern) - Label 3
    # Nếu tất cả huyệt đều > 37.0 (Ngưỡng sốt an toàn)
    if t_min > 36.8:
        return 3, "Luật chuyên gia: Sốt nhiệt (T > 36.8)"

    # LUẬT 2: Hư hàn (Systemic Cold) - Label 2
    # Nếu nhiệt độ cao nhất vẫn thấp hơn 35.5
    if t_max < 35.5:
        return 2, "Luật chuyên gia: Hư hàn (T < 35.5)"

    # LUẬT 3: Nhiễm lạnh Cổ (Cold Exposure) - Label 1
    # Chênh lệch Đầu - Gáy lớn (>= 1.5)
    if delta_hn >= 1.5:
        return 1, "Luật chuyên gia: Nhiễm lạnh Cổ (Delta HN >= 1.5)"
    
    # LUẬT 4: Cảnh báo lệch/Viêm (Dựa trên Asym - Page 3 PDF)
    # Cái này có thể trả về Label 1 hoặc warning riêng, ở đây ta ưu tiên AI
    
    return None, None

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json.get('features')
        
        # 1. Trích xuất dữ liệu
        t1, t2, t3, t4, t5 = data[0], data[1], data[2], data[3], data[4]
        delta_hn = data[5]
        delta_asym = data[6]
        age = data[7]
        chronic = data[8]
        
        # 2. Tính toán
        temps = [t1, t2, t3, t4, t5]
        t_min = min(temps)
        t_max = max(temps)
        
        # ---------------------------------------------------------
        # BƯỚC KIỂM TRA LUẬT CHUYÊN GIA (OVERRIDES AI)
        # ---------------------------------------------------------
        override_label, reason = expert_rules_override(t_min, t_max, delta_hn, delta_asym)
        
        if override_label is not None:
            return jsonify({
                'success': True,
                'label': override_label,
                'probability': 1.0, # Luật cứng thì chắc chắn 100%
                'note': reason
            })
        # ---------------------------------------------------------

        # 3. Nếu không phạm luật cứng, dùng AI dự đoán
        input_data = {
            'T1_TD_L': [t1], 'T2_TD_R': [t2],
            'T3_PT_L': [t3], 'T4_PT_R': [t4],
            'T5_PP':   [t5],
            'Age':     [age],
            'Chronic': [chronic],
            'Delta_HN': [delta_hn],
            'Delta_Asym': [delta_asym],
            'T_min':   [t_min],
            'T_max':   [t_max]
        }
        
        input_df = pd.DataFrame(input_data)
        input_df = input_df[MODEL_COLUMNS]
        
        prediction = model.predict(input_df)
        prob = float(np.max(model.predict_proba(input_df)))
            
        return jsonify({
            'success': True,
            'label': int(prediction[0]),
            'probability': prob,
            'note': "Dự đoán bởi AI Random Forest"
        })
        
    except Exception as e:
        print(f"Lỗi: {e}")
        return jsonify({'success': False, 'error': str(e)})

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)