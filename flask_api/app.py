from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import logging
import time
import sys

# ── Fix OpenBLAS memory allocation error ──────────────────────────────────────
# Must be set BEFORE importing numpy/sklearn/shap
os.environ['OPENBLAS_NUM_THREADS'] = '1'
os.environ['OMP_NUM_THREADS'] = '1'
os.environ['MKL_NUM_THREADS'] = '1'
os.environ['NUMEXPR_NUM_THREADS'] = '1'

import joblib
import json
import numpy as np
import pandas as pd
import shap

# Allow importing from ml/ folder
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'ml'))
from fraud_detection import FraudDetector
from liquidity_model import LiquidityPredictor
from volatility_model import VolatilityPredictor

# ── Custom JSON provider: handle NumPy types globally (Flask 3+) ────────────
import json as _json
from flask.json.provider import DefaultJSONProvider

class _NumpyEncoder(_json.JSONEncoder):
    def default(self, obj):
        t = type(obj).__name__
        if 'bool' in t: return bool(obj)
        if 'int' in t: return int(obj)
        if 'float' in t: return float(obj)
        if 'ndarray' in t: return obj.tolist()
        return super().default(obj)

class _NumpyJSONProvider(DefaultJSONProvider):
    def dumps(self, obj, **kwargs):
        kwargs.setdefault('cls', _NumpyEncoder)
        return _json.dumps(obj, **kwargs)
    def loads(self, s, **kwargs):
        return _json.loads(s, **kwargs)

class FlaskApp(Flask):
    json_provider_class = _NumpyJSONProvider

app = FlaskApp(__name__)
CORS(app)

# ── Force stdout to flush immediately (important on Windows) ─────────────────
sys.stdout.reconfigure(encoding='utf-8', line_buffering=True)

# ── Configure Werkzeug to always log requests ────────────────────────────────
logging.basicConfig(
    stream=sys.stdout,
    level=logging.INFO,
    format='%(message)s'
)
werkzeug_logger = logging.getLogger('werkzeug')
werkzeug_logger.setLevel(logging.INFO)

# ── ANSI colour helpers ───────────────────────────────────────────────────────
_C = {
    'RESET':   '\033[0m',
    'BOLD':    '\033[1m',
    'DIM':     '\033[2m',
    'GREEN':   '\033[32m',
    'YELLOW':  '\033[33m',
    'CYAN':    '\033[36m',
    'RED':     '\033[31m',
    'MAGENTA': '\033[35m',
    'WHITE':   '\033[37m',
}

def _method_col(m):
    return {'GET': _C['GREEN'], 'POST': _C['CYAN'],
            'PUT': _C['YELLOW'], 'DELETE': _C['RED'],
            'PATCH': _C['MAGENTA']}.get(m, '')

def _status_col(s):
    if s >= 500: return _C['RED']
    if s >= 400: return _C['YELLOW']
    if s >= 300: return _C['CYAN']
    return _C['GREEN']

# ── Store request start time ─────────────────────────────────────────────────
@app.before_request
def _before():
    request._start_time = time.time()

# ── Log every request/response ───────────────────────────────────────────────
@app.after_request
def _after(response):
    ms = int((time.time() - getattr(request, '_start_time', time.time())) * 1000)
    ts = time.strftime('%Y-%m-%d %H:%M:%S')
    status = response.status_code
    mc = _method_col(request.method)
    sc = _status_col(status)
    B  = _C['BOLD']; D = _C['DIM']; R = _C['RESET']; W = _C['WHITE']
    print(
        f"{D}[{ts}]{R} "
        f"{B}{mc}{request.method:<7}{R} "
        f"{W}{request.path}{R} "
        f"{B}{sc}{status}{R} "
        f"{D}{ms}ms{R}",
        flush=True
    )
    return response



# ── Load model, scaler, feature columns once at startup ──────────────────────
model   = joblib.load('../ml/loan_default_model.pkl')
scaler  = joblib.load('../ml/scaler.pkl')

with open('../ml/feature_columns.json', 'r') as f:
    feature_columns = json.load(f)

# ── Rebuild SHAP explainer ────────────────────────────────────────────────────
# We need a background dataset for the explainer
# Using zero array as background (fast and sufficient for LinearExplainer)
background = np.zeros((1, len(feature_columns)))
explainer  = shap.LinearExplainer(model, background)

# ── Load / train Fraud Detection model once at startup ───────────────────────
_fraud_detector = FraudDetector()
_fraud_model_dir = os.path.join(os.path.dirname(__file__), '..', 'ml', 'models')
_fraud_model_path = os.path.join(_fraud_model_dir, 'fraud_model.pkl')

if os.path.exists(_fraud_model_path):
    # Load pre-trained models
    _fraud_detector.model            = joblib.load(os.path.join(_fraud_model_dir, 'fraud_model.pkl'))
    _fraud_detector.scaler           = joblib.load(os.path.join(_fraud_model_dir, 'fraud_scaler.pkl'))
    _fraud_detector.anomaly_detector = joblib.load(os.path.join(_fraud_model_dir, 'fraud_anomaly.pkl'))
    _fraud_detector.feature_importance = joblib.load(os.path.join(_fraud_model_dir, 'fraud_features.pkl'))
    print('✅ Fraud Detection models loaded from disk')
else:
    # Train fresh and save
    print('⚙️  Training Fraud Detection model for first time...')
    # Override save path to ml/models/
    os.makedirs(_fraud_model_dir, exist_ok=True)
    _fraud_detector.train()
    # Move saved models to correct relative path
    import shutil
    local_models = os.path.join(os.path.dirname(__file__), 'models')
    if os.path.exists(local_models):
        for f in os.listdir(local_models):
            shutil.move(os.path.join(local_models, f), os.path.join(_fraud_model_dir, f))
        os.rmdir(local_models)
    print('✅ Fraud Detection model trained and saved')

# ── Load / train Liquidity Prediction model once at startup ──────────────────
_liquidity_predictor  = LiquidityPredictor()
_liq_model_path       = os.path.join(_fraud_model_dir, 'liquidity_model.pkl')

if os.path.exists(_liq_model_path):
    _liquidity_predictor.model            = joblib.load(os.path.join(_fraud_model_dir, 'liquidity_model.pkl'))
    _liquidity_predictor.scaler           = joblib.load(os.path.join(_fraud_model_dir, 'liquidity_scaler.pkl'))
    _liquidity_predictor.anomaly_detector = joblib.load(os.path.join(_fraud_model_dir, 'liquidity_anomaly.pkl'))
    print('✅ Liquidity Prediction model loaded from disk')
else:
    print('⚙️  Training Liquidity Prediction model for first time...')
    os.makedirs(_fraud_model_dir, exist_ok=True)
    _liquidity_predictor.train()
    # Move saved files from local models/ → ml/models/
    import shutil as _shutil
    _local_liq = os.path.join(os.path.dirname(__file__), 'models')
    if os.path.exists(_local_liq):
        for _f in os.listdir(_local_liq):
            _shutil.move(os.path.join(_local_liq, _f), os.path.join(_fraud_model_dir, _f))
        os.rmdir(_local_liq)
    print('✅ Liquidity Prediction model trained and saved')

# ── Load / train Volatility (GARCH) model once at startup ────────────────────
_vol_predictor    = VolatilityPredictor()
_vol_trend_path   = os.path.join(_fraud_model_dir, 'volatility_trend.pkl')

if os.path.exists(_vol_trend_path):
    _vol_predictor.trend_predictor = joblib.load(_vol_trend_path)
    # Re-train GARCH in-memory (GARCH results can't be fully serialised with joblib)
    # Training is fast (~5s) so we do it on every cold start
    print('⚙️  Re-fitting GARCH volatility models in-memory...')
    _vol_predictor.train_garch_models()
    print('✅ Volatility models ready')
else:
    print('⚙️  Training Volatility models for first time...')
    os.makedirs(_fraud_model_dir, exist_ok=True)
    _vol_predictor.train_garch_models()
    # Move saved trend model to ml/models/
    import shutil as _shutil2
    _local_vol = os.path.join(os.path.dirname(__file__), 'models', 'volatility_trend.pkl')
    if os.path.exists(_local_vol):
        _shutil2.move(_local_vol, _vol_trend_path)
    print('✅ Volatility models trained and saved')

# ── Human readable labels ─────────────────────────────────────────────────────
rejection_labels = {
    'interest_rate':              'your interest rate is very high',
    'reputation_score':           'your reputation score is low',
    'credit_score':               'your credit score is low',
    'debt_to_income_ratio':       'your debt is too high compared to your income',
    'previous_defaults':          'you have previous loan defaults on record',
    'late_payments':              'you have a history of late payments',
    'annual_income':              'your annual income is insufficient',
    'loan_amount_requested':      'the loan amount requested is too high',
    'existing_loans':             'you already have too many active loans',
    'transaction_count':          'your transaction activity is low',
    'employment_years':           'your employment history is short',
    'kyc_verified_Yes':           'your KYC verification is incomplete',
    'employment_type_Student':    'your current student status',
    'employment_type_Retired':    'your retired status',
    'employment_type_Freelancer': 'your employment type as a freelancer',
    'loan_purpose_Debt Consolidation': 'existing debt consolidation needs',
}

approval_labels = {
    'interest_rate':              'your interest rate is favourable',
    'reputation_score':           'your reputation score is excellent',
    'credit_score':               'your credit score is strong',
    'debt_to_income_ratio':       'your debt to income ratio is healthy',
    'previous_defaults':          'you have no previous loan defaults',
    'late_payments':              'you have a clean repayment history',
    'annual_income':              'your annual income is strong',
    'loan_amount_requested':      'the loan amount requested is reasonable',
    'existing_loans':             'you have minimal existing loan obligations',
    'transaction_count':          'you have a healthy transaction history',
    'employment_years':           'you have a stable employment history',
    'kyc_verified_Yes':           'your KYC verification is complete',
    'employment_type_Salaried':   'your stable salaried employment',
    'employment_type_Government': 'your secure government employment',
    'employment_type_Self-Employed': 'your self-employment track record',
}

# ── Helper: build plain english explanation ───────────────────────────────────
def generate_explanation(prediction, probability, shap_series):

    if prediction == 1:  # REJECTED
        factors = shap_series[shap_series > 0].abs().sort_values(ascending=False)
        reasons = []
        for feature in factors.index:
            if feature in rejection_labels:
                reasons.append(rejection_labels[feature])
            if len(reasons) == 3:
                break
        if not reasons:
            reasons = ['high overall financial risk detected']

        if len(reasons) >= 3:
            reason_text = f"{reasons[0]}, {reasons[1]}, and {reasons[2]}"
        elif len(reasons) == 2:
            reason_text = f"{reasons[0]} and {reasons[1]}"
        else:
            reason_text = reasons[0]

        return (
            f"Your loan application has been REJECTED. "
            f"This decision was made because {reason_text}. "
            f"We recommend improving your credit score, reducing existing debts, "
            f"and maintaining a consistent repayment history before reapplying."
        )

    else:  # APPROVED
        factors = shap_series[shap_series < 0].abs().sort_values(ascending=False)
        strengths = []
        for feature in factors.index:
            if feature in approval_labels:
                strengths.append(approval_labels[feature])
            if len(strengths) == 3:
                break
        if not strengths:
            strengths = ['your overall financial profile is strong']

        if len(strengths) >= 3:
            strength_text = f"{strengths[0]}, {strengths[1]}, and {strengths[2]}"
        elif len(strengths) == 2:
            strength_text = f"{strengths[0]} and {strengths[1]}"
        else:
            strength_text = strengths[0]

        return (
            f"Congratulations! Your loan application has been APPROVED. "
            f"This decision was supported by {strength_text}. "
            f"Please ensure timely repayments to maintain your good standing."
        )

# ── Helper: build input vector from raw request ───────────────────────────────
def build_input_vector(data):
    # Start with all zeros
    input_dict = {col: 0 for col in feature_columns}

    # Fill numeric fields directly
    numeric_fields = [
        'age', 'employment_years', 'annual_income', 'credit_score',
        'existing_loans', 'loan_amount_requested', 'interest_rate',
        'debt_to_income_ratio', 'previous_defaults', 'transaction_count',
        'late_payments', 'reputation_score'
    ]
    for field in numeric_fields:
        if field in data:
            input_dict[field] = float(data[field])

    # Encode gender
    gender = data.get('gender', '')
    if f'gender_{gender}' in input_dict:
        input_dict[f'gender_{gender}'] = 1

    # Encode country
    country = data.get('country', '')
    if f'country_{country}' in input_dict:
        input_dict[f'country_{country}'] = 1

    # Encode kyc
    if data.get('kyc_verified') == 'Yes':
        input_dict['kyc_verified_Yes'] = 1

    # Encode employment type
    emp = data.get('employment_type', '')
    if f'employment_type_{emp}' in input_dict:
        input_dict[f'employment_type_{emp}'] = 1

    # Encode loan purpose
    purpose = data.get('loan_purpose', '')
    if f'loan_purpose_{purpose}' in input_dict:
        input_dict[f'loan_purpose_{purpose}'] = 1

    return pd.DataFrame([input_dict])


# ── ROUTES ────────────────────────────────────────────────────────────────────

@app.route('/', methods=['GET'])
def health():
    return jsonify({'status': 'Flask ML API is running ✅'})


@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'No input data provided'}), 400

        # Build input vector
        input_df     = build_input_vector(data)
        input_scaled = scaler.transform(input_df)

        # Predict
        prediction  = model.predict(input_scaled)[0]
        probability = model.predict_proba(input_scaled)[0]

        # SHAP
        shap_values  = explainer.shap_values(input_scaled)
        shap_series  = pd.Series(shap_values[0], index=feature_columns)

        # Top 3 SHAP features
        top_features = shap_series.abs().sort_values(ascending=False).head(3)
        shap_output  = {feat: round(float(val), 4) for feat, val in top_features.items()}

        # Explanation
        explanation = generate_explanation(prediction, probability, shap_series)

        return jsonify({
            'decision':        'Default' if prediction == 1 else 'Repaid',
            'approved':        bool(prediction == 0),
            'default_prob':    round(float(probability[1]) * 100, 2),
            'repay_prob':      round(float(probability[0]) * 100, 2),
            'explanation':     explanation,
            'top_shap_features': shap_output
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ── FRAUD DETECTION ──────────────────────────────────────────────────────────

@app.route('/fraud-detect', methods=['POST'])
def fraud_detect():
    """
    Accepts loan application data and returns a fraud risk assessment.
    Expected fields (all optional — sensible defaults applied):
        loan_amount, annual_income, debt_to_income, credit_score,
        employment_years, previous_defaults, application_hour,
        device_risk_score, ip_risk_score, velocity_score,
        documents_quality, behavioral_score, location_consistency,
        email_risk, phone_risk
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No input data provided'}), 400

        result = _fraud_detector.detect_fraud(data)
        # Use manual serialization to ensure NumPy types are handled
        from flask import make_response
        response_body = _json.dumps(result, cls=_NumpyEncoder)
        resp = make_response(response_body, 200)
        resp.headers['Content-Type'] = 'application/json'
        return resp

    except Exception as e:
        import traceback
        traceback.print_exc()
        try:
            print("=== TYPES IN RESULT ===", flush=True)
            for k, v in result.items():
                print(f"{k}: {type(v).__name__} = {v}", flush=True)
                if isinstance(v, list):
                    for i, item in enumerate(v):
                        print(f"  {k}[{i}]: {type(item).__name__}", flush=True)
                        if isinstance(item, dict):
                            for ik, iv in item.items():
                                print(f"    {ik}: {type(iv).__name__} = {iv}", flush=True)
        except Exception as e2:
            print("Failed to print types:", e2, flush=True)
        return jsonify({'error': str(e)}), 500


# ── LIQUIDITY PREDICTION ──────────────────────────────────────────────────────

@app.route('/liquidity-predict', methods=['POST'])
def liquidity_predict():
    """
    Accepts portfolio-level metrics computed from the loan DB and returns
    an ML-driven liquidity score with factors and recommendations.

    Expected fields (all optional — sensible defaults applied):
        total_reserves          float  — total funds in reserve (USD)
        pending_loans           int    — loans awaiting disbursement
        active_loans            int    — currently active loans
        expected_repayments_today float — expected repayment inflow today
        default_rate_7d         float  — 7-day rolling default rate (0..1)
        avg_loan_amount         float  — average loan size (USD)
        utilization_ratio       float  — capital utilisation (0..1)
        inflow_rate             float  — daily cash inflow (USD)
        withdrawal_pressure     float  — withdrawal demand pressure (0..1)
        market_sentiment        float  — sentiment index (0..1)
    """
    try:
        data = request.get_json() or {}

        # Apply sensible defaults so partial payloads still work
        # Apply sensible defaults so partial payloads still work
        features = {
            'total_reserves':             float(data.get('total_reserves')           or 800000.0),
            'pending_loans':              float(data.get('pending_loans')            or 30.0),
            'active_loans':               float(data.get('active_loans')             or 150.0),
            'expected_repayments_today':  float(data.get('expected_repayments_today') or 40000.0),
            'default_rate_7d':            float(data.get('default_rate_7d')          or 0.05),
            'avg_loan_amount':            float(data.get('avg_loan_amount')          or 15000.0),
            'utilization_ratio':          float(data.get('utilization_ratio')        or 0.5),
            'inflow_rate':                float(data.get('inflow_rate')              or 60000.0),
            'withdrawal_pressure':        float(data.get('withdrawal_pressure')      or 0.2),
            'market_sentiment':           float(data.get('market_sentiment')         or 0.65),
        }

        result = _liquidity_predictor.predict(features)

        # ── Build human-readable factor analysis ──────────────────────────
        factor_labels = {
            'utilization_ratio':          ('Capital Utilisation',      'high_is_bad'),
            'default_rate_7d':            ('7-Day Default Rate',       'high_is_bad'),
            'withdrawal_pressure':        ('Withdrawal Pressure',      'high_is_bad'),
            'total_reserves':             ('Total Reserves',           'high_is_good'),
            'inflow_rate':                ('Daily Inflow Rate',        'high_is_good'),
            'expected_repayments_today':  ('Expected Repayments Today','high_is_good'),
            'market_sentiment':           ('Market Sentiment',         'high_is_good'),
            'pending_loans':              ('Pending Loans',            'high_is_bad'),
        }

        factors = []
        for key, (label, direction) in factor_labels.items():
            val = features[key]
            if direction == 'high_is_bad':
                impact = 'Negative' if val > 0.5 else 'Positive'
            else:
                impact = 'Positive' if val > 0 else 'Negative'
            factors.append({
                'name':      label,
                'value':     round(val, 4),
                'impact':    impact,
                'direction': direction,
            })

        result['factors'] = factors
        return jsonify(result), 200

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


# ── EXCHANGE RATE VOLATILITY ──────────────────────────────────────────────────

@app.route('/volatility-predict', methods=['POST'])
def volatility_predict():
    """
    Accepts a list of currency pairs and returns GARCH-based volatility
    forecasts with risk metrics for each pair.

    Body (optional):
        { "pairs": ["USD/INR", "USD/GBP", "USD/EUR"] }
    If omitted, all 9 trained pairs are returned.
    """
    try:
        data  = request.get_json() or {}
        pairs = data.get('pairs', list(_vol_predictor.garch_models.keys()))

        results = {}
        for pair in pairs:
            results[pair] = _vol_predictor.predict_volatility(currency_pair=pair)

        # Summary across all pairs
        risk_scores   = [v.get('risk_score', 0) for v in results.values()]
        avg_risk      = round(sum(risk_scores) / max(len(risk_scores), 1), 1)
        highest_risk  = max(results.items(), key=lambda x: x[1].get('risk_score', 0))
        lowest_risk   = min(results.items(), key=lambda x: x[1].get('risk_score', 0))

        return jsonify({
            'pairs':        results,
            'summary': {
                'avg_risk_score':      avg_risk,
                'highest_risk_pair':   highest_risk[0],
                'highest_risk_score':  highest_risk[1].get('risk_score'),
                'lowest_risk_pair':    lowest_risk[0],
                'lowest_risk_score':   lowest_risk[1].get('risk_score'),
                'total_pairs_analysed': len(results),
            },
            'timestamp': pd.Timestamp.now().isoformat()
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ── RUN ───────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    port = int(os.environ.get('FLASK_RUN_PORT', 5000))
    print(f'\033[1m\033[36m[Flask] Starting on http://127.0.0.1:{port} — request log active\033[0m', flush=True)
    app.run(debug=True, port=port, use_reloader=False)
