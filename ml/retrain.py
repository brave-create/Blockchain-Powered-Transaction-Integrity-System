import pandas as pd
import numpy as np
import joblib
import json
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split

np.random.seed(42)

# Load dataset
df = pd.read_csv('improved_balanced_dataset.csv')

# Drop non-feature columns
df_model = df.drop(columns=['user_id', 'wallet_address', 'risk_level'])

# Encode target
df_model['loan_status'] = df_model['loan_status'].map({'Repaid': 0, 'Default': 1})

# Encode categoricals
df_model = pd.get_dummies(df_model, columns=[
    'gender', 'country', 'kyc_verified',
    'employment_type', 'loan_purpose'
], drop_first=True)

# Add noise
noise_cols = ['reputation_score', 'credit_score', 'interest_rate',
              'debt_to_income_ratio', 'annual_income', 'loan_amount_requested',
              'previous_defaults', 'late_payments', 'transaction_count']

for col in noise_cols:
    noise = np.random.normal(0, df_model[col].std() * 0.15, size=len(df_model))
    df_model[col] = df_model[col] + noise

# Flip 8% labels
flip_idx = df_model.sample(frac=0.08, random_state=42).index
df_model.loc[flip_idx, 'loan_status'] = 1 - df_model.loc[flip_idx, 'loan_status']

# Split
X = df_model.drop(columns=['loan_status'])
y = df_model['loan_status']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Scale
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)

# Train
model = LogisticRegression(max_iter=1000, random_state=42)
model.fit(X_train_scaled, y_train)

# Save
joblib.dump(model,  'loan_default_model.pkl')
joblib.dump(scaler, 'scaler.pkl')

with open('feature_columns.json', 'w') as f:
    json.dump(X.columns.tolist(), f)

print("✅ Model retrained and saved with sklearn", )
import sklearn
print("✅ sklearn version:", sklearn.__version__)
print("✅ Features:", len(X.columns))