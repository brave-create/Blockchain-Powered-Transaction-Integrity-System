import numpy as np
import pandas as pd
from arch import arch_model
from sklearn.ensemble import GradientBoostingRegressor
import joblib
import requests
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

class VolatilityPredictor:
    def __init__(self):
        self.currencies = ['USD', 'EUR', 'GBP', 'INR', 'AED', 'SGD', 'CAD', 'AUD', 'JPY', 'CHF']
        self.garch_models = {}
        self.trend_predictor = None
        
    def fetch_realistic_data(self, days=500):
        """Generate sophisticated synthetic data with GARCH patterns"""
        np.random.seed(42)
        
        # Base volatility patterns for different currency pairs
        volatility_base = {
            'USD/EUR': 0.008,
            'USD/GBP': 0.009,
            'USD/INR': 0.012,
            'USD/AED': 0.005,
            'USD/SGD': 0.007,
            'USD/CAD': 0.008,
            'USD/AUD': 0.010,
            'USD/JPY': 0.009,
            'USD/CHF': 0.008,
        }
        
        returns_data = {}
        common_index = pd.date_range(end=datetime.now().replace(hour=0, minute=0, second=0, microsecond=0), periods=days, freq='D')
        
        for pair, base_vol in volatility_base.items():
            # Create GARCH-like volatility clustering
            returns = np.zeros(days)
            vol = base_vol
            
            for i in range(1, days):
                # Add volatility persistence
                if np.random.random() < 0.05:  # Shock events
                    vol = vol * (1 + np.random.uniform(0.5, 1.5))
                else:
                    vol = 0.85 * vol + 0.15 * base_vol
                
                vol = np.clip(vol, 0.002, 0.05)
                returns[i] = np.random.normal(0, vol)
            
            # Add crisis period (last 50 days for some pairs)
            if pair in ['USD/INR', 'USD/GBP']:
                crisis_start = days - 50
                returns[crisis_start:] *= np.random.uniform(2, 3)
            
            returns_data[pair] = pd.Series(returns, index=common_index)
        
        return pd.DataFrame(returns_data)
    
    def train_garch_models(self):
        """Train GARCH models for each currency pair"""
        print("Training Volatility Models...")
        returns_df = self.fetch_realistic_data()
        
        for pair in returns_df.columns:
            try:
                # Fit GARCH(1,1) model
                model = arch_model(returns_df[pair] * 100, vol='Garch', p=1, q=1, dist='normal')
                fitted = model.fit(update_freq=5, disp='off')
                self.garch_models[pair] = fitted
                print(f"  Trained GARCH for {pair}")
            except Exception as e:
                print(f"  Failed for {pair}: {e}")
        
        # Train trend predictor using historical patterns
        self.train_trend_predictor(returns_df)
        
    def train_trend_predictor(self, returns_df):
        """Train ML model to predict volatility trends"""
        # Create features from historical returns
        X = []
        y = []
        
        for pair in returns_df.columns:
            returns = returns_df[pair].values
            for i in range(30, len(returns) - 5):
                features = [
                    np.std(returns[i-30:i]),  # 30-day volatility
                    np.mean(returns[i-30:i]),  # mean return
                    np.max(returns[i-30:i]),   # max drawup
                    np.min(returns[i-30:i]),   # max drawdown
                    np.percentile(returns[i-30:i], 95),  # VaR
                    np.percentile(returns[i-30:i], 5),   # CVaR
                    np.sum(returns[i-30:i] > 0) / 30,  # positive days ratio
                ]
                X.append(features)
                y.append(np.std(returns[i:i+5]))  # future volatility
        
        self.trend_predictor = GradientBoostingRegressor(n_estimators=100, random_state=42)
        self.trend_predictor.fit(X, y)
        
        # Save model
        import joblib
        import os
        os.makedirs('models', exist_ok=True)
        joblib.dump(self.trend_predictor, 'models/volatility_trend.pkl')
    
    def predict_volatility(self, currency_pair='USD/INR', horizon=7):
        """Predict volatility with comprehensive risk metrics"""
        
        if currency_pair not in self.garch_models:
            # Find closest match
            for key in self.garch_models.keys():
                if currency_pair.replace('/', '') in key.replace('/', ''):
                    currency_pair = key
                    break
            else:
                currency_pair = list(self.garch_models.keys())[0]
        
        try:
            # GARCH forecast
            forecast = self.garch_models[currency_pair].forecast(horizon=horizon)
            predicted_vol = np.sqrt(forecast.variance.iloc[-1]) / 100
            
            # Historical analysis
            returns_df = self.fetch_realistic_data()
            historical_returns = returns_df[currency_pair].dropna()
            
            # Calculate various risk metrics
            var_95 = np.percentile(historical_returns.tail(252), 5)
            var_99 = np.percentile(historical_returns.tail(252), 1)
            cvar_95 = historical_returns[historical_returns <= var_95].mean()
            
            # Expected Shortfall
            expected_shortfall = cvar_95
            
            # Volatility regime detection
            current_vol = predicted_vol.mean()
            historical_vol_mean = historical_returns.std()
            historical_vol_std = historical_returns.rolling(30).std().std()
            
            if current_vol > historical_vol_mean + 2 * historical_vol_std:
                regime = "EXTREME VOLATILITY"
                risk_multiplier = 2.5
            elif current_vol > historical_vol_mean + historical_vol_std:
                regime = "HIGH VOLATILITY"
                risk_multiplier = 1.5
            elif current_vol > historical_vol_mean:
                regime = "ELEVATED VOLATILITY"
                risk_multiplier = 1.2
            else:
                regime = "NORMAL"
                risk_multiplier = 1.0
            
            # Annualized volatility
            annualized_vol = current_vol * np.sqrt(252)
            
            # Risk score (0-100)
            risk_score = min(100, annualized_vol * 500)
            
            # Recommendation based on risk
            if risk_score > 70:
                recommendation = "HALT NEW LOANS in this currency"
                collateral_multiplier = 2.0
            elif risk_score > 40:
                recommendation = "Increase collateral by 50%"
                collateral_multiplier = 1.5
            elif risk_score > 20:
                recommendation = "Normal operations with monitoring"
                collateral_multiplier = 1.0
            else:
                recommendation = "Favorable conditions for lending"
                collateral_multiplier = 0.8
            
            return {
                'currency_pair': currency_pair,
                'predicted_volatility': round(current_vol, 4),
                'annualized_volatility': round(annualized_vol, 4),
                'value_at_risk_95': round(var_95, 4),
                'value_at_risk_99': round(var_99, 4),
                'expected_shortfall': round(expected_shortfall, 4),
                'volatility_regime': regime,
                'risk_score': round(risk_score, 1),
                'risk_level': 'HIGH' if risk_score > 50 else 'MEDIUM' if risk_score > 25 else 'LOW',
                'recommendation': recommendation,
                'collateral_multiplier': collateral_multiplier,
                'forecast_7d': [round(v, 4) for v in predicted_vol],
                'timestamp': datetime.now().isoformat()
            }
        except Exception as e:
            return self.get_fallback_prediction(currency_pair)
    
    def get_fallback_prediction(self, currency_pair):
        """Fallback prediction when GARCH fails"""
        return {
            'currency_pair': currency_pair,
            'predicted_volatility': 0.025,
            'annualized_volatility': 0.397,
            'value_at_risk_95': -0.035,
            'value_at_risk_99': -0.052,
            'expected_shortfall': -0.048,
            'volatility_regime': "UNKNOWN",
            'risk_score': 50,
            'risk_level': "MEDIUM",
            'recommendation': "Manual review required",
            'collateral_multiplier': 1.5,
            'forecast_7d': [0.025] * 7,
            'timestamp': datetime.now().isoformat(),
            'is_fallback': True
        }

# Initialize
if __name__ == "__main__":
    predictor = VolatilityPredictor()
    predictor.train_garch_models()