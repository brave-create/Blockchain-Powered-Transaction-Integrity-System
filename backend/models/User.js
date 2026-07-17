const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name:             { type: String, required: true },
    email:            { type: String, required: true, unique: true },
    password:         { type: String, required: true },
    age:              { type: Number, required: true },
    gender:           { type: String, required: true },
    country:          { type: String, required: true },
    employment_type:  { type: String, required: true },
    employment_years: { type: Number, required: true },
    annual_income:    { type: Number, required: true },
    kyc_verified:     { type: String, default: 'No' },
    wallet_address:   { type: String, default: null },
    mfa_secret:       { type: String, default: null },
    mfa_enabled:      { type: Boolean, default: false },
    isAdmin:          { type: Boolean, default: false },
    created_at:       { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);