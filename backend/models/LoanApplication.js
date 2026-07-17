const mongoose = require('mongoose');

const LoanApplicationSchema = new mongoose.Schema({
    user_id:               { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:                  { type: String },
    credit_score:          { type: Number, required: true },
    existing_loans:        { type: Number, required: true },
    loan_amount_requested: { type: Number, required: true },
    interest_rate:         { type: Number, required: true },
    debt_to_income_ratio:  { type: Number, required: true },
    loan_purpose:          { type: String, required: true },
    previous_defaults:     { type: Number, required: true },
    transaction_count:     { type: Number, required: true },
    late_payments:         { type: Number, required: true },
    reputation_score:      { type: Number },

    // ML Results
    decision:              { type: String },
    approved:              { type: Boolean },
    default_prob:          { type: Number },
    repay_prob:            { type: Number },
    explanation:           { type: String },
    top_shap_features:     { type: Object },

    // Blockchain
    blockchain_hash:       { type: String, default: null },
    ipfs_hash:             { type: String, default: null },

    applied_at:            { type: Date, default: Date.now }
});

module.exports = mongoose.model('LoanApplication', LoanApplicationSchema);