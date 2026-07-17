# ChainLoan 🔗💰

**Blockchain-Powered Transaction Integrity System for Loan Approvals**

ChainLoan combines machine learning-based credit risk prediction with blockchain-backed smart contracts to make loan approval decisions both smarter and tamper-proof. Every approved transaction is recorded immutably on-chain, ensuring transparency and eliminating the possibility of fraudulent record tampering.

---

## 📌 Overview

Traditional loan approval systems rely on centralized databases that are vulnerable to tampering and lack transparency. ChainLoan addresses this by:

- Using a **Logistic Regression model** to predict credit risk and approve/reject loan applications
- Recording every approved transaction on the **Ethereum blockchain** via Solidity smart contracts
- Providing a transparent, auditable trail that can't be altered after the fact
- Offering a clean web interface for applicants and reviewers to interact with the system

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Backend | Flask (Python) |
| Machine Learning | Logistic Regression (scikit-learn) |
| Blockchain | Solidity, Web3.js, Truffle |
| Local Blockchain | Ganache |
| Database | MongoDB |

---

## ✨ Features

- 🧠 **ML-based credit risk scoring** — predicts loan approval likelihood using historical applicant data
- ⛓️ **Smart contract verification** — every approved loan is written to the blockchain, making records immutable
- 🔍 **Transparent audit trail** — all transactions are traceable and verifiable on-chain
- 🖥️ **React-based UI** — simple interface for submitting applications and viewing decisions
- 🗄️ **MongoDB integration** — stores applicant data and application history off-chain for fast querying

---

## ⚙️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌────────────────────┐
│   React.js  │─────▶│  Flask API   │─────▶│  ML Model (Sklearn) │
│  Frontend   │      │   Backend    │      │  Credit Risk Scoring│
└─────────────┘      └──────┬───────┘      └────────────────────┘
                             │
                 ┌───────────┴────────────┐
                 ▼                        ▼
         ┌───────────────┐       ┌─────────────────┐
         │   MongoDB      │       │  Solidity Smart  │
         │ (App Records)  │       │  Contract (Ganache)│
         └───────────────┘       └─────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js & npm
- Python 3.x
- MongoDB installed/running locally
- Ganache (for local blockchain)
- Truffle (`npm install -g truffle`)

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/chainloan.git
cd chainloan
```

### 2. Set up the blockchain
```bash
# Start Ganache (GUI or CLI)
ganache-cli

# In a separate terminal, compile & deploy contracts
truffle compile
truffle migrate
```

### 3. Set up the backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### 4. Set up the frontend
```bash
cd frontend
npm install
npm start
```

### 5. Open the app
Visit `http://localhost:3000` in your browser.

---

## 🧪 How It Works

1. Applicant submits loan details via the React frontend
2. Flask backend receives the request and runs it through the Logistic Regression model
3. If approved, the transaction details are hashed and sent to the Solidity smart contract
4. The smart contract records the transaction on the blockchain (via Ganache locally)
5. MongoDB stores the full application record for quick retrieval and display

---

## 🧩 Challenges Solved

- Resolved Ganache account/private key mismatches during contract deployment
- Fixed Solidity compiler version conflicts between Truffle config and contract pragma
- Worked around PowerShell/Windows-specific environment quirks during setup

---

## 🔮 Future Improvements

- Deploy smart contracts to a public testnet (e.g., Sepolia) instead of local Ganache
- Add more robust ML models (Random Forest, XGBoost) and compare performance
- Implement user authentication and role-based access (applicant vs. reviewer)
- Add explainability (SHAP values) for loan decisions

---

## 📄 License

This project is open source. Feel free to explore, fork, and build on it.

---

## 👩‍💻 Author

Built by Pragna — exploring the intersection of blockchain, machine learning, and secure systems.
