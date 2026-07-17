import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
import joblib
import os

class FraudDetector:
    def __init__(self):
        self.model = None
        self.anomaly_detector = None
        self.scaler = None
        self.feature_importance = None
        
    def generate_fraud_patterns(self):
        """Generate realistic fraud patterns with multiple attack vectors"""
        np.random.seed(42)
        n_total = 5000
        n_fraud = int(n_total * 0.08)  # 8% fraud rate
        
        # Normal patterns
        n_normal = n_total - n_fraud
        
        # Sophisticated fraud patterns
        fraud_types = {
            'identity_theft': 0.3,
            'synthetic_identity': 0.25,
            'income_fabrication': 0.2,
            'collusion': 0.15,
            'money_laundering': 0.1
        }
        
        # Normal data
        normal_data = {
            'loan_amount': np.random.normal(15000, 5000, n_normal),
            'annual_income': np.random.normal(60000, 20000, n_normal),
            'debt_to_income': np.random.normal(0.25, 0.1, n_normal),
            'credit_score': np.random.normal(720, 50, n_normal),
            'employment_years': np.random.exponential(5, n_normal),
            'previous_defaults': np.random.poisson(0.1, n_normal),
            'application_hour': np.random.choice(range(9, 18), n_normal),
            'device_risk_score': np.random.uniform(0, 30, n_normal),
            'ip_risk_score': np.random.uniform(0, 25, n_normal),
            'velocity_score': np.random.uniform(0, 20, n_normal),
            'documents_quality': np.random.uniform(0.8, 1.0, n_normal),
            'behavioral_score': np.random.uniform(0.7, 1.0, n_normal),
            'location_consistency': np.random.uniform(0.8, 1.0, n_normal),
            'email_risk': np.random.uniform(0, 20, n_normal),
            'phone_risk': np.random.uniform(0, 20, n_normal),
        }
        
        # Fraud data with patterns
        fraud_data = {
            'loan_amount': [],
            'annual_income': [],
            'debt_to_income': [],
            'credit_score': [],
            'employment_years': [],
            'previous_defaults': [],
            'application_hour': [],
            'device_risk_score': [],
            'ip_risk_score': [],
            'velocity_score': [],
            'documents_quality': [],
            'behavioral_score': [],
            'location_consistency': [],
            'email_risk': [],
            'phone_risk': [],
        }
        
        # Generate different fraud types
        for fraud_type, proportion in fraud_types.items():
            n_type = int(n_fraud * proportion)
            
            # Base normal data for the fraud segment (to guarantee equal lengths for all arrays)
            chunk_data = {
                'loan_amount': np.random.normal(15000, 5000, n_type),
                'annual_income': np.random.normal(60000, 20000, n_type),
                'debt_to_income': np.random.normal(0.25, 0.1, n_type),
                'credit_score': np.random.normal(720, 50, n_type),
                'employment_years': np.random.exponential(5, n_type),
                'previous_defaults': np.random.poisson(0.1, n_type),
                'application_hour': np.random.choice(range(9, 18), n_type),
                'device_risk_score': np.random.uniform(0, 30, n_type),
                'ip_risk_score': np.random.uniform(0, 25, n_type),
                'velocity_score': np.random.uniform(0, 20, n_type),
                'documents_quality': np.random.uniform(0.8, 1.0, n_type),
                'behavioral_score': np.random.uniform(0.7, 1.0, n_type),
                'location_consistency': np.random.uniform(0.8, 1.0, n_type),
                'email_risk': np.random.uniform(0, 20, n_type),
                'phone_risk': np.random.uniform(0, 20, n_type)
            }
            
            if fraud_type == 'identity_theft':
                chunk_data['loan_amount'] = np.random.normal(50000, 15000, n_type)
                chunk_data['annual_income'] = np.random.normal(40000, 15000, n_type)
                chunk_data['debt_to_income'] = np.random.normal(0.6, 0.2, n_type)
                chunk_data['credit_score'] = np.random.normal(650, 40, n_type)
                chunk_data['device_risk_score'] = np.random.uniform(70, 100, n_type)
                chunk_data['ip_risk_score'] = np.random.uniform(60, 95, n_type)
                
            elif fraud_type == 'synthetic_identity':
                chunk_data['loan_amount'] = np.random.normal(35000, 10000, n_type)
                chunk_data['annual_income'] = np.random.normal(80000, 20000, n_type)
                chunk_data['debt_to_income'] = np.random.normal(0.15, 0.08, n_type)
                chunk_data['credit_score'] = np.random.normal(750, 30, n_type)
                chunk_data['employment_years'] = np.random.uniform(5, 15, n_type)
                chunk_data['documents_quality'] = np.random.uniform(0.3, 0.6, n_type)
                chunk_data['behavioral_score'] = np.random.uniform(0.2, 0.5, n_type)
                
            elif fraud_type == 'income_fabrication':
                chunk_data['loan_amount'] = np.random.normal(60000, 20000, n_type)
                chunk_data['annual_income'] = np.random.normal(150000, 30000, n_type)
                chunk_data['debt_to_income'] = np.random.normal(0.05, 0.03, n_type)
                chunk_data['documents_quality'] = np.random.uniform(0.5, 0.8, n_type)
                chunk_data['email_risk'] = np.random.uniform(50, 90, n_type)
                
            else:  # collusion and money laundering
                chunk_data['loan_amount'] = np.random.normal(25000, 8000, n_type)
                chunk_data['velocity_score'] = np.random.uniform(60, 100, n_type)
                chunk_data['ip_risk_score'] = np.random.uniform(70, 100, n_type)
                chunk_data['location_consistency'] = np.random.uniform(0.1, 0.4, n_type)
                chunk_data['phone_risk'] = np.random.uniform(60, 95, n_type)
            
            # Common fraud patterns
            chunk_data['application_hour'] = np.random.choice([0,1,2,3,4,23], n_type)
            chunk_data['previous_defaults'] = np.random.poisson(2, n_type)
            
            # Append everything to fraud_data
            for key in chunk_data:
                fraud_data[key].extend(chunk_data[key])

        
        # Convert to DataFrames
        normal_df = pd.DataFrame(normal_data)
        fraud_df = pd.DataFrame(fraud_data)
        
        # Add missing columns to fraud_df
        for col in normal_df.columns:
            if col not in fraud_df:
                if col in ['employment_years', 'credit_score']:
                    fraud_df[col] = np.random.normal(2, 1, len(fraud_df))
                else:
                    fraud_df[col] = np.random.uniform(0, 1, len(fraud_df))
        
        # Add labels
        normal_df['is_fraud'] = 0
        fraud_df['is_fraud'] = 1
        
        return pd.concat([normal_df, fraud_df], ignore_index=True)
    
    def train(self, data_path=None):
        print("Training Fraud Detection Model...")
        if data_path and os.path.exists(data_path):
            print(f"Loading custom dataset from {data_path}")
            df = pd.read_csv(data_path)
        else:
            df = self.generate_fraud_patterns()
        
        features = ['loan_amount', 'annual_income', 'debt_to_income', 'credit_score',
                   'employment_years', 'previous_defaults', 'application_hour',
                   'device_risk_score', 'ip_risk_score', 'velocity_score',
                   'documents_quality', 'behavioral_score', 'location_consistency',
                   'email_risk', 'phone_risk']
        
        X = df[features]
        y = df['is_fraud']
        
        # Scale features
        self.scaler = StandardScaler()
        X_scaled = self.scaler.fit_transform(X)
        
        # Train/Test split
        X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)
        
        # Train Random Forest
        self.model = RandomForestClassifier(
            n_estimators=50,
            max_depth=15,
            min_samples_split=5,
            class_weight='balanced',
            random_state=42
        )
        self.model.fit(X_train, y_train)
        
        # Train anomaly detector
        self.anomaly_detector = IsolationForest(contamination=0.1, random_state=42)
        self.anomaly_detector.fit(X_train)
        
        # Get feature importance
        self.feature_importance = dict(zip(features, self.model.feature_importances_))
        
        # Evaluate
        y_pred = self.model.predict(X_test)
        y_proba = self.model.predict_proba(X_test)[:, 1]
        
        metrics = {
            'accuracy': accuracy_score(y_test, y_pred),
            'precision': precision_score(y_test, y_pred),
            'recall': recall_score(y_test, y_pred),
            'f1': f1_score(y_test, y_pred),
            'roc_auc': roc_auc_score(y_test, y_proba)
        }
        
        print(f"Fraud Detection Metrics: {metrics}")
        
        # Save models
        os.makedirs('models', exist_ok=True)
        joblib.dump(self.model, 'models/fraud_model.pkl')
        joblib.dump(self.scaler, 'models/fraud_scaler.pkl')
        joblib.dump(self.anomaly_detector, 'models/fraud_anomaly.pkl')
        joblib.dump(self.feature_importance, 'models/fraud_features.pkl')
        
        return metrics
    
    def detect_fraud(self, application):
        """Detect fraud with detailed explanation"""
        features = [
            application.get('loan_amount', 0),
            application.get('annual_income', 0),
            application.get('debt_to_income', 0.3),
            application.get('credit_score', 700),
            application.get('employment_years', 3),
            application.get('previous_defaults', 0),
            application.get('application_hour', 12),
            application.get('device_risk_score', 20),
            application.get('ip_risk_score', 20),
            application.get('velocity_score', 10),
            application.get('documents_quality', 0.9),
            application.get('behavioral_score', 0.8),
            application.get('location_consistency', 0.9),
            application.get('email_risk', 10),
            application.get('phone_risk', 10)
        ]
        
        features_scaled = self.scaler.transform([features])
        
        # Get predictions
        fraud_prob = self.model.predict_proba(features_scaled)[0][1]
        is_anomaly = self.anomaly_detector.predict(features_scaled)[0] == -1
        
        # Identify top risk factors
        risk_factors = []
        for feature, importance in sorted(self.feature_importance.items(), key=lambda x: x[1], reverse=True)[:5]:
            value = application.get(feature.replace('_', ' ').title(), 0)
            risk_factors.append({
                'factor': feature,
                'importance': round(importance, 3),
                'value': value
            })
        
        # Specific fraud indicators
        fraud_indicators = []
        
        if application.get('loan_amount', 0) > application.get('annual_income', 1) * 0.5:
            fraud_indicators.append("Loan amount exceeds 50% of annual income")
        
        if application.get('debt_to_income', 0) > 0.5:
            fraud_indicators.append("High debt-to-income ratio")
        
        if application.get('application_hour', 12) < 6 or application.get('application_hour', 12) > 22:
            fraud_indicators.append("Suspicious application time")
        
        if application.get('velocity_score', 0) > 70:
            fraud_indicators.append("Multiple applications in short timeframe")
        
        if application.get('device_risk_score', 0) > 70:
            fraud_indicators.append("High-risk device fingerprint")
        
        if application.get('documents_quality', 1) < 0.6:
            fraud_indicators.append("Poor document quality")
        
        # Final decision
        if fraud_prob > 0.7 or (is_anomaly and fraud_prob > 0.4):
            decision = "REJECT"
            confidence = "HIGH"
        elif fraud_prob > 0.4 or is_anomaly:
            decision = "MANUAL_REVIEW"
            confidence = "MEDIUM"
        else:
            decision = "APPROVE"
            confidence = "LOW"
        
        return {
            'is_fraud': bool(fraud_prob > 0.5),
            'fraud_probability': round(float(fraud_prob), 3),
            'anomaly_detected': bool(is_anomaly),
            'decision': decision,
            'confidence': confidence,
            'risk_factors': [
                {
                    'factor': r['factor'],
                    'importance': float(r['importance']),
                    'value': r['value']
                }
                for r in risk_factors
            ],
            'fraud_indicators': fraud_indicators,
            'top_risk_factors': [r['factor'] for r in risk_factors[:3]],
            'primary_fraud_type': decision if decision != 'APPROVE' else 'Clean Profile',
            'risk_level': 'High' if fraud_prob > 0.7 else 'Medium' if fraud_prob > 0.4 else 'Low',
            'recommendation': f"Fraud probability {float(fraud_prob):.1%}. {decision} recommended."
        }

if __name__ == "__main__":
    detector = FraudDetector()
    detector.train()