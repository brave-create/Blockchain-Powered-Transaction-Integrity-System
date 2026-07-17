# Blockchain-Powered Transaction Integrity System
## An Intelligent, Secure, and Transparent Financial Decision Platform

---

### 1. Project Title
**ChainGuard — Blockchain-Powered Transaction Integrity System**

### 2. Short Overview
A production-grade fintech platform integrating Machine Learning for financial risk assessment, Ethereum Blockchain for immutable transaction auditing, and AI-driven intelligence for fraud detection, liquidity analysis, and exchange rate volatility forecasting. The system automates loan decision-making while ensuring results are transparent, verifiable, tamper-proof, and explainable.

### 3. Problem Statement
Traditional lending systems suffer from:
*   **Lack of Transparency**: Opaque decision-making processes with no explainability.
*   **Data Integrity Risks**: Centralized databases are vulnerable to internal manipulation.
*   **Manual Inefficiency**: Slower processing and potential human bias.
*   **Security Gaps**: No fraud detection, limited authentication mechanisms.
*   **Siloed Networks**: No cross-chain interoperability for asset portability.

### 4. Solution Overview
Our system creates a "Trust-Through-Technology" architecture. We use **Machine Learning** for instant, unbiased decisions, **Blockchain** for cryptographically secured audit trails, **SHAP** for Explainable AI, and **GARCH** for predictive analytics — all wrapped in an enterprise-grade security layer.

---

### 5. Key Features

#### A. Core Blockchain Features
| Feature | Implementation |
|---------|---------------|
| Immutable Transaction Ledger | Every loan decision permanently recorded on-chain via `LoanPlatform.sol` |
| Decentralization | Local Ethereum network (Ganache) with smart contract deployment |
| Smart Contracts | Solidity contract handles `recordLoanDecision()` and `getLoanRecord()` |
| Consensus Mechanism | PoS simulation with validator nodes, block finality, and state root updates |

#### B. Security Features
| Feature | Implementation |
|---------|---------------|
| End-to-End Encryption | SHA-256 hashing, bcrypt password hashing, JWT tokens |
| Digital Signatures | Blockchain tx hash + IPFS hash for cryptographic proof |
| Fraud Detection System | RandomForest + IsolationForest with 5 attack vector patterns |
| Multi-Factor Authentication | TOTP (Speakeasy) with QR code enrollment and temporal JWT |
| Enterprise Hardening | Helmet.js, CORS, rate limiting, NoSQL injection sanitizer, XSS filter |

#### C. Intelligent Decision Features
| Feature | Implementation |
|---------|---------------|
| AI-Based Risk Analysis | Logistic Regression + SHAP for loan default prediction (94.8% accuracy) |
| Anomaly Detection | IsolationForest in fraud, liquidity, and volatility models |
| Predictive Analytics | GARCH(1,1) volatility forecasting across 9 currency pairs |
| Recommendation Engine | Personalized financial suggestions based on loan history and user profile |
| Explainable AI (XAI) | SHAP feature importance with human-readable explanations |

#### D. Integration & Platform Features
| Feature | Implementation |
|---------|---------------|
| Real-Time Transaction Tracking | Loan History with blockchain hash verification |
| Audit Trail System | On-chain verification with smart contract lookups |
| User Dashboard | Real-time KPIs, trend charts, and risk distribution (API-driven) |
| Role-Based Access Control | `isAdmin` flag with `adminOnly` middleware |
| Payment Gateway | Simulated disbursement with AML/KYC/sanctions compliance |
| Cross-Chain Interoperability | Bridge relay across Polygon, Arbitrum, Optimism, BSC, Avalanche |
| Decentralized Storage | Simulated IPFS hash generation for ML artifact pointers |

---

### 6. Tech Stack
*   **Frontend**: React (Vite), Tailwind CSS, Recharts, Lucide Icons
*   **Backend**: Node.js, Express, MongoDB, Mongoose, Joi, Helmet, bcrypt, JWT
*   **Intelligence**: Python (Flask), Scikit-Learn, SHAP, GARCH (arch), Pandas, NumPy
*   **Blockchain**: Solidity ^0.8.19, Web3.js, Ganache
*   **Security**: Speakeasy (TOTP/MFA), express-rate-limit, NoSQL Injection Filter, XSS Sanitizer

### 7. System Workflow
1.  **Registration**: User completes KYC verification and optional MFA enrollment.
2.  **Application**: Submission of loan data via secure, rate-limited API.
3.  **AI Analysis**: ML model computes default probability and generates SHAP explanations.
4.  **Fraud Screening**: RandomForest + IsolationForest evaluate 15 fraud signals.
5.  **Smart Contract**: Solidity contract validates authorization and records decision immutably.
6.  **Blockchain Recording**: Transaction hash (SHA-256) anchored to Ethereum ledger.
7.  **Consensus & Finality**: PoS validators attest to block validity; state root updated.
8.  **Cross-Chain Relay**: Bridge propagates Merkle proofs to Layer-2 networks.
9.  **Dashboard & Recommendations**: Real-time KPIs and AI-powered financial suggestions.
10. **Audit Verification**: One-click cross-reference between MongoDB and blockchain.

### 8. API Endpoints

#### Auth Routes (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | User registration with Joi validation |
| POST | `/login` | Login with MFA support |
| GET | `/profile` | Get authenticated user profile |
| POST | `/setup-mfa` | Generate TOTP secret + QR code |
| POST | `/verify-mfa` | Verify 6-digit TOTP code |

#### Loan Routes (`/api/loan`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/apply` | Submit loan application (ML + blockchain) |
| GET | `/my-loans` | Get authenticated user's loan history |
| GET | `/verify/:loanId` | Verify loan against blockchain record |

#### Admin Routes (`/api/admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/loans` | All loans (admin only) |
| GET | `/dashboard-stats` | Real-time KPI statistics |
| POST | `/fraud-detection` | Scan loan for fraud indicators |
| POST | `/liquidity-analysis` | ML-driven liquidity risk assessment |
| POST | `/exchange-rates` | GARCH volatility forecasts |
| POST | `/recommendations` | AI-powered financial recommendations |
| POST | `/payment-gateway` | Simulate loan disbursement |
| POST | `/cross-chain-bridge` | Cross-chain relay simulation |
| GET | `/consensus-simulation` | PoS consensus visualization |

### 9. Frontend Pages (12 Total)
| Page | Route | Description |
|------|-------|-------------|
| Landing | `/` | Feature showcase with tech stack and workflow |
| Register | `/register` | Registration form with full KYC fields |
| Login | `/login` | Email/password + MFA (TOTP) support |
| Dashboard | `/dashboard` | Real-time KPIs, trends, risk charts |
| Loan Application | `/apply` | 9-field loan form with ML processing |
| Decision | `/decision` | AI rationale, blockchain proof, recommendations |
| Loan History | `/history` | Immutable audit trail with blockchain hashes |
| Fraud Detection | `/admin/fraud` | Admin fraud analysis with risk factors |
| Liquidity Risk | `/admin/liquidity` | Portfolio liquidity scoring and factors |
| Exchange Rates | `/admin/exchange` | Currency pair volatility and VaR analysis |
| Consensus View | `/admin/consensus` | PoS simulation, validators, block explorer |
| Cross-Chain Bridge | `/admin/cross-chain` | Multi-chain relay with Merkle verification |

### 10. Environment Variables

#### Backend (`backend/.env`)
```
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/blockchain_loan_db
JWT_SECRET=blockchain_loan_secret_key_2024
FLASK_API_URL=http://127.0.0.1:5000
```

#### Frontend (`frontend/.env`)
```
VITE_API_URL=http://localhost:5001
```

### 11. Running the System
```bash
# 1. Start MongoDB
mongod

# 2. Start Ganache (Blockchain)
ganache --port 8545

# 3. Deploy Smart Contract
cd blockchain && node compile.js

# 4. Start Flask ML API
cd flask_api && python app.py

# 5. Start Node.js Backend
cd backend && npm start

# 6. Start React Frontend
cd frontend && npm run dev
```

### 12. Final Outcome
The system establishes an automated, tamper-proof lending environment with AI-driven intelligence, blockchain immutability, cross-chain interoperability, and enterprise-grade security — reducing auditing costs and maximizing user trust through technological transparency.
