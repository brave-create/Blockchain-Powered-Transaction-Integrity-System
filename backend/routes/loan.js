const express  = require('express');
const router   = express.Router();
const axios    = require('axios');
const { Web3 } = require('web3');
const User     = require('../models/User');
const Loan     = require('../models/LoanApplication');
const protect  = require('../middleware/authMiddleware');

// ── Security Logging Helper ──────────────────────────────────────────────────
const logSecurityEvent = (req, reason) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const timestamp = new Date().toISOString();
    console.warn(`[SECURITY LOG] ${timestamp} | IP: ${ip} | Endpoint: ${req.originalUrl} | Reason: ${reason}`);
};
const { contractAddress, contractABI } = require('../../blockchain/contractConfig');

// ── Web3 + Contract Setup ─────────────────────────────────────────────────────
const web3     = new Web3(process.env.GANACHE_URL || 'http://127.0.0.1:7545');
const contract = new web3.eth.Contract(contractABI, contractAddress);
web3.eth.defaultAccount = web3.eth.accounts[0];

// ── Helper: calculate reputation score ───────────────────────────────────────
const calculateReputation = (transaction_count, late_payments, previous_defaults) => {
    let score = 100;
    score -= late_payments * 10;
    score -= previous_defaults * 15;
    score += Math.min(transaction_count * 0.5, 20);
    return Math.max(10, Math.min(100, Math.round(score)));
};

// ── Helper: generate blockchain hash ─────────────────────────────────────────
const generateBlockchainHash = (data) => {
    const crypto = require('crypto');
    // We include a unique timestamp to ensure hash uniqueness per decision
    return '0x' + crypto
        .createHash('sha256')
        .update(JSON.stringify(data))
        .digest('hex');
};

// ── APPLY FOR LOAN ────────────────────────────────────────────────────────────
router.post('/apply', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        // KYC check
        if (user.kyc_verified !== 'Yes') {
            return res.status(403).json({
                message: '❌ KYC verification required before applying for a loan'
            });
        }

        const {
            credit_score,
            existing_loans,
            loan_amount_requested,
            interest_rate,
            debt_to_income_ratio,
            loan_purpose,
            previous_defaults,
            transaction_count,
            late_payments
        } = req.body;

        // ── 🛡️ Rigorous Input Validation ────────────────────────────────────
        if (loan_amount_requested <= 0 || loan_amount_requested > 1000000) {
            logSecurityEvent(req, `Malformed loan amount: ${loan_amount_requested}`);
            return res.status(400).json({ message: 'Invalid loan amount requested (0 - 1M range allowed)' });
        }
        if (credit_score < 300 || credit_score > 850) {
            logSecurityEvent(req, `Invalid credit score submitted: ${credit_score}`);
            return res.status(400).json({ message: 'Invalid credit score (300 - 850 range allowed)' });
        }
        if (debt_to_income_ratio < 0 || debt_to_income_ratio > 1) {
            logSecurityEvent(req, `Invalid DTI ratio submitted: ${debt_to_income_ratio}`);
            return res.status(400).json({ message: 'Invalid DTI ratio (0 - 1 range allowed)' });
        }
        if (interest_rate < 1 || interest_rate > 50) {
            logSecurityEvent(req, `Invalid interest rate submitted: ${interest_rate}`);
            return res.status(400).json({ message: 'Invalid interest rate (1 - 50 range allowed)' });
        }
        if (late_payments < 0 || previous_defaults < 0) {
            logSecurityEvent(req, `Negative history values submitted`);
            return res.status(400).json({ message: 'Payment/Default history cannot be negative' });
        }

        // Calculate reputation score
        const reputation_score = calculateReputation(
            transaction_count,
            late_payments,
            previous_defaults
        );

        // Build ML payload
        const mlPayload = {
            age:                   user.age,
            employment_years:      user.employment_years,
            annual_income:         user.annual_income,
            gender:                user.gender,
            country:               user.country,
            kyc_verified:          user.kyc_verified,
            employment_type:       user.employment_type,
            credit_score,
            existing_loans,
            loan_amount_requested,
            interest_rate,
            debt_to_income_ratio,
            loan_purpose,
            previous_defaults,
            transaction_count,
            late_payments,
            reputation_score
        };

        // Call Flask ML API
        const mlResponse = await axios.post(
            `${process.env.FLASK_API_URL}/predict`,
            mlPayload
        );

        const {
            decision,
            approved,
            default_prob,
            repay_prob,
            explanation,
            top_shap_features
        } = mlResponse.data;

        // Generate blockchain hash (deterministic for this specific application event)
        const blockchain_hash = generateBlockchainHash({
            user_id:  user._id,
            loan_amount_requested,
            applied_at: new Date().toISOString().split('T')[0], // Day-specific salt
            decision,
            approved,
        });

        // ── Simulate IPFS Upload ──────────────────────────────────────────────
        const ipfsDataPayload = JSON.stringify({
            userId: user._id,
            financialMetrics: { credit_score, loan_amount_requested, debt_to_income_ratio, interest_rate },
            mlDecision: { decision, approved, default_prob, explanation, top_shap_features }
        });
        const crypto = require('crypto');
        const ipfs_hash = 'Qm' + crypto.createHash('sha256').update(ipfsDataPayload).digest('hex').substring(0, 44);

        // Save to MongoDB first to get loan ID
        const loan = await Loan.create({
            user_id:               user._id,
            name:                  user.name,
            credit_score,
            existing_loans,
            loan_amount_requested,
            interest_rate,
            debt_to_income_ratio,
            loan_purpose,
            previous_defaults,
            transaction_count,
            late_payments,
            reputation_score,
            decision,
            approved,
            default_prob,
            repay_prob,
            explanation,
            top_shap_features,
            blockchain_hash,
            ipfs_hash
        });

        // ── Record on Blockchain ──────────────────────────────────────────────
        try {
            const accounts  = await web3.eth.getAccounts();
            const ownerAcct = accounts[0];

            await contract.methods.recordLoanDecision(
                loan._id.toString(),
                user._id.toString(),
                user.name,
                approved,
                decision,
                explanation,
                blockchain_hash,
                ipfs_hash
            ).send({
                from: ownerAcct,
                gas:  3000000
            });

            console.log(`✅ Loan ${loan._id} recorded on blockchain`);

        } catch (blockchainError) {
            console.error('⚠️ Blockchain recording failed:', blockchainError.message);
            // Don't fail the whole request if blockchain fails
        }

        res.status(200).json({
            message:          '✅ Loan application processed',
            decision,
            approved,
            explanation,
            reputation_score,
            blockchain_hash,
            ipfs_hash,
            loan_id:          loan._id
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ── GET MY LOANS ──────────────────────────────────────────────────────────────
router.get('/my-loans', protect, async (req, res) => {
    try {
        const loans = await Loan.find({ user_id: req.user.id }).sort({ applied_at: -1 });
        res.status(200).json(loans);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ── GET ALL LOANS ─────────────────────────────────────────────────────────────
router.get('/all', protect, async (req, res) => {
    try {
        const loans = await Loan.find().sort({ applied_at: -1 });
        res.status(200).json(loans);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ── VERIFY BLOCKCHAIN INTEGRITY ───────────────────────────────────────────────
router.get('/verify/:loanId', protect, async (req, res) => {
    try {
        const loan = await Loan.findById(req.params.loanId);
        if (!loan) {
            return res.status(404).json({ message: 'Loan not found' });
        }

        // ── Blockchain Integrity Verification (Optimized with .call) ──────
        // We fetch the decision details recorded on-chain and compare
        const record = await contract.methods.getLoanRecord(loan._id.toString()).call();
        
        // Verify cross-reference:
        // 1. Is the borrower ID on-chain the same as the local DB?
        // 2. Does the hash recorded on-chain match the hash expected?
        const onChainHash     = record.blockchainHash;
        const onChainIpfs     = record.ipfsHash;
        const matchesLocal    = onChainHash === loan.blockchain_hash;
        const ipfsMatches     = onChainIpfs === loan.ipfs_hash;
        const borrowerMatches = record.borrowerName === loan.name;

        if (!matchesLocal || !ipfsMatches) {
            logSecurityEvent(req, `INTEGRITY BREACH: Loan ${loan._id} hash mismatch detected during verification`);
            console.error(`🚨 INTEGRITY BREACH: Loan ${loan._id} hash mismatch!`);
        }

        res.status(200).json({
            message:         (matchesLocal && ipfsMatches) ? '✅ Integrity check complete' : '🚨 Integrity mismatch detected',
            loan_id:         loan._id,
            blockchain_hash: loan.blockchain_hash,
            on_chain_hash:   onChainHash,
            ipfs_hash:       loan.ipfs_hash,
            on_chain_ipfs:   onChainIpfs,
            verified:        matchesLocal && borrowerMatches && ipfsMatches,
            details: {
                onChainBorrower: record.borrowerName,
                onChainApproved: record.approved,
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;