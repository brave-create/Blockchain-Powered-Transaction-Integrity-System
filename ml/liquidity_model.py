import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import joblib
import os

class LiquidityPredictor:
    def __init__(self):
        self.model = None
        self.anomaly_detector = None
        self.scaler = None
        
    def generate_sophisticated_data(self):
        """Generate realistic liquidity scenarios including crisis periods"""
        np.random.seed(42)
        n_samples = 3000
        
        # Base normal conditions (70% of data)
        n_normal = int(n_samples * 0.7)
        n_crisis = n_samples - n_normal
        
        # Normal conditions
        normal_data = {
            'total_reserves': np.random.uniform(500000, 2000000, n_normal),
            'pending_loans': np.random.poisson(30, n_normal),
            'active_loans': np.random.poisson(150, n_normal),
            'expected_repayments_today': np.random.uniform(20000, 80000, n_normal),
            'default_rate_7d': np.random.uniform(0.01, 0.08, n_normal),
            'avg_loan_amount': np.random.uniform(5000, 30000, n_normal),
            'utilization_ratio': np.random.uniform(0.3, 0.7, n_normal),
            'inflow_rate': np.random.uniform(30000, 120000, n_normal),
            'withdrawal_pressure': np.random.uniform(0, 0.3, n_normal),
            'market_sentiment': np.random.uniform(0.4, 0.8, n_normal),
        }
        
        # Crisis conditions (liquidity crunch)
        crisis_data = {
            'total_reserves': np.random.uniform(50000, 200000, n_crisis),
            'pending_loans': np.random.poisson(80, n_crisis),
            'active_loans': np.random.poisson(250, n_crisis),
            'expected_repayments_today': np.random.uniform(5000, 15000, n_crisis),
            'default_rate_7d': np.random.uniform(0.15, 0.35, n_crisis),
            'avg_loan_amount': np.random.uniform(30000, 80000, n_crisis),
            'utilization_ratio': np.random.uniform(0.8, 0.98, n_crisis),
            'inflow_rate': np.random.uniform(5000, 20000, n_crisis),
            'withdrawal_pressure': np.random.uniform(0.7, 1.0, n_crisis),
            'market_sentiment': np.random.uniform(0.1, 0.3, n_crisis),
        }
        
        normal_df = pd.DataFrame(normal_data)
        crisis_df = pd.DataFrame(crisis_data)
        df = pd.concat([normal_df, crisis_df], ignore_index=True)
        
        # Calculate sophisticated liquidity score
        df['liquidity_score'] = (
            (df['total_reserves'] / (df['pending_loans'] * df['avg_loan_amount']).clip(lower=1)) * 30 +
            (df['expected_repayments_today'] / df['pending_loans'].clip(lower=1) / 1000) * 20 +
            (1 - df['default_rate_7d']) * 20 +
            (1 - df['utilization_ratio']) * 15 +
            (1 - df['withdrawal_pressure']) * 10 +
            df['market_sentiment'] * 5
        ).clip(0, 100)
        
        # Add risk categories
        df['risk_level'] = pd.cut(df['liquidity_score'], 
                                   bins=[0, 25, 50, 75, 101], 
                                   labels=['Critical', 'High', 'Moderate', 'Healthy'])
        
        return df
    
    def train(self):
        print("Training Liquidity Prediction Model...")
        df = self.generate_sophisticated_data()
        
        features = ['total_reserves', 'pending_loans', 'active_loans', 
                   'expected_repayments_today', 'default_rate_7d', 
                   'avg_loan_amount', 'utilization_ratio', 'inflow_rate',
                   'withdrawal_pressure', 'market_sentiment']
        
        X = df[features]
        y = df['liquidity_score']
        
        # Train/Test split
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Scale features
        self.scaler = StandardScaler()
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train Random Forest
        self.model = RandomForestRegressor(n_estimators=50, max_depth=12, random_state=42)
        self.model.fit(X_train_scaled, y_train)
        
        # Train anomaly detector for crisis detection
        self.anomaly_detector = IsolationForest(contamination=0.1, random_state=42)
        self.anomaly_detector.fit(X_train_scaled)
        
        # Calculate metrics
        train_score = self.model.score(X_train_scaled, y_train)
        test_score = self.model.score(X_test_scaled, y_test)
        
        print(f"Liquidity Model - Train R²: {train_score:.4f}, Test R²: {test_score:.4f}")
        
        # Save models
        os.makedirs('models', exist_ok=True)
        joblib.dump(self.model, 'models/liquidity_model.pkl')
        joblib.dump(self.scaler, 'models/liquidity_scaler.pkl')
        joblib.dump(self.anomaly_detector, 'models/liquidity_anomaly.pkl')
        
        return test_score
    
    def predict(self, features):
        """Predict liquidity score and risk assessment"""
        feature_names = ['total_reserves', 'pending_loans', 'active_loans', 
                        'expected_repayments_today', 'default_rate_7d', 
                        'avg_loan_amount', 'utilization_ratio', 'inflow_rate',
                        'withdrawal_pressure', 'market_sentiment']
        
        # Ensure all features present
        feature_vector = [float(features.get(f) or 0.0) for f in feature_names]
        features_scaled = self.scaler.transform([feature_vector])
        
        # Predict score
        score = self.model.predict(features_scaled)[0]
        
        # Detect anomaly (potential crisis)
        is_anomaly = self.anomaly_detector.predict(features_scaled)[0] == -1
        
        # Determine status
        if score >= 75:
            status = "HEALTHY"
            color = "green"
            action = "Normal lending operations"
            max_loan = 100000
        elif score >= 50:
            status = "MODERATE"
            color = "yellow"
            action = "Reduce loan amounts by 30%"
            max_loan = 50000
        elif score >= 25:
            status = "HIGH RISK"
            color = "orange"
            action = "Emergency - Reduce exposure"
            max_loan = 10000
        else:
            status = "CRITICAL"
            color = "red"
            action = "HALT ALL NEW LOANS"
            max_loan = 0
        
        # Calculate liquidity runway (days until depletion)
        daily_burn = features.get('pending_loans', 50) * features.get('avg_loan_amount', 15000)
        runway_days = features.get('total_reserves', 500000) / daily_burn if daily_burn > 0 else 999
        
        return {
            'liquidity_score': round(float(score), 2),
            'risk_level': status,
            'color': color,
            'recommended_action': action,
            'max_loan_amount': int(max_loan),
            'runway_days': round(float(runway_days), 1),
            'is_crisis_mode': bool(is_anomaly) or float(score) < 30,
            'anomaly_detected': bool(is_anomaly)
        }

# Initialize and train
if __name__ == "__main__":
    predictor = LiquidityPredictor()
    predictor.train()