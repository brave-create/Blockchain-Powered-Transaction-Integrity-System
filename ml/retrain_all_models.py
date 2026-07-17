#!/usr/bin/env python3
"""
Run this script to train all ML models at once
"""

import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from liquidity_model import LiquidityPredictor
from volatility_model import VolatilityPredictor
from fraud_detection import FraudDetector

def main():
    print("=" * 60)
    print("Training All ML Models for Blockchain Loan System")
    print("=" * 60)
    
    # Train Liquidity Model
    print("\n[1/3] Training Liquidity Predictor...")
    liquidity = LiquidityPredictor()
    liquidity.train()
    
    # Train Volatility Model
    print("\n[2/3] Training Volatility Predictor...")
    volatility = VolatilityPredictor()
    volatility.train_garch_models()
    
    # Train Fraud Detection
    print("\n[3/3] Training Fraud Detector...")
    fraud = FraudDetector()
    fraud.train()
    
    print("\n" + "=" * 60)
    print("✅ All models trained successfully!")
    print("Models saved in ./models/ directory")
    print("=" * 60)

if __name__ == "__main__":
    main()