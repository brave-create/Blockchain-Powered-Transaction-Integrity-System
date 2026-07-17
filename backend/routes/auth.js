const express    = require('express');
const router     = express.Router();
const bcrypt     = require('bcryptjs');
const jwt        = require('jsonwebtoken');
const Joi        = require('joi');
const User       = require('../models/User');
const protect    = require('../middleware/authMiddleware');
const speakeasy  = require('speakeasy');
const qrcode     = require('qrcode');

// ── Validation Schemas ────────────────────────────────────────────────────────
const loginSchema = Joi.object({
    email:    Joi.string().email().required(),
    password: Joi.string().min(6).required()
});

const registerSchema = Joi.object({
    name:             Joi.string().trim().min(2).max(100).required(),
    email:            Joi.string().email().required(),
    password:         Joi.string().min(6).max(100).required(),
    age:              Joi.number().integer().min(18).max(120).required(),
    gender:           Joi.string().valid('Male','Female','Non-binary').required(),
    country:          Joi.string().required(),
    employment_type:  Joi.string().required(),
    employment_years: Joi.number().integer().min(0).required(),
    annual_income:    Joi.number().min(0).required(),
    kyc_verified:     Joi.string().valid('Yes','No').default('No')
});

// ── Validation Middleware Factory ─────────────────────────────────────────────
const validate = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        const message = error.details.map(d => d.message).join('; ');
        return res.status(400).json({ message });
    }
    next();
};

// ── Helper: generate wallet address ──────────────────────────────────────────
const generateWallet = () => {
    const chars = 'abcdef0123456789';
    let wallet  = '0x';
    for (let i = 0; i < 40; i++) {
        wallet += chars[Math.floor(Math.random() * chars.length)];
    }
    return wallet;
};

// ── Helper: calculate reputation score ───────────────────────────────────────
const calculateReputation = (transaction_count, late_payments, previous_defaults) => {
    let score = 100;
    score -= late_payments * 10;
    score -= previous_defaults * 15;
    score += Math.min(transaction_count * 0.5, 20);
    return Math.max(10, Math.min(100, Math.round(score)));
};

// ── REGISTER ──────────────────────────────────────────────────────────────────
// POST /api/auth/register
router.post('/register', validate(registerSchema), async (req, res) => {
    try {
        const {
            name, email, password, age, gender,
            country, employment_type, employment_years,
            annual_income, kyc_verified
        } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate wallet if KYC verified
        const wallet = kyc_verified === 'Yes' ? generateWallet() : null;

        // Create user
        const user = await User.create({
            name,
            email,
            password:         hashedPassword,
            age,
            gender,
            country,
            employment_type,
            employment_years,
            annual_income,
            kyc_verified:     kyc_verified || 'No',
            wallet_address:   wallet
        });

        // Generate JWT token
        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message:        '✅ User registered successfully',
            token,
            user: {
                id:             user._id,
                name:           user.name,
                email:          user.email,
                kyc_verified:   user.kyc_verified,
                wallet_address: user.wallet_address,
                isAdmin:        user.isAdmin
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ── LOGIN ─────────────────────────────────────────────────────────────────────
// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // If MFA is enabled, require the second factor
        if (user.mfa_enabled) {
            // Generate a temporary token valid for 5 minutes
            const mfaToken = jwt.sign(
                { id: user._id, mfa_pending: true },
                process.env.JWT_SECRET,
                { expiresIn: '5m' }
            );

            return res.status(200).json({
                message: 'MFA required',
                requires_mfa: true,
                mfa_token: mfaToken
            });
        }

        // Generate full token if no MFA
        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(200).json({
            message: '✅ Login successful',
            token,
            user: {
                id:             user._id,
                name:           user.name,
                email:          user.email,
                kyc_verified:   user.kyc_verified,
                wallet_address: user.wallet_address,
                isAdmin:        user.isAdmin
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ── GET PROFILE ───────────────────────────────────────────────────────────────
// GET /api/auth/profile
router.get('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ── MFA ACTIONS ───────────────────────────────────────────────────────────────

// POST /api/auth/setup-mfa
router.post('/setup-mfa', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (user.mfa_enabled) {
            return res.status(400).json({ message: 'MFA is already enabled' });
        }

        // Generate secret
        const secret = speakeasy.generateSecret({ 
            name: `ChainLoan (${user.email})` 
        });

        // Store secret in user model but don't enable it until verified
        user.mfa_secret = secret.base32;
        await user.save();

        // Generate QR code
        qrcode.toDataURL(secret.otpauth_url, (err, data_url) => {
            if (err) {
                return res.status(500).json({ message: 'Error generating QR code' });
            }
            res.status(200).json({
                secret: secret.base32,
                qr_code: data_url
            });
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/auth/verify-mfa
// Can act as either setup confirmation OR login verification
router.post('/verify-mfa', async (req, res) => {
    try {
        const { token, mfa_token, setup_mode } = req.body;
        
        if (!token) return res.status(400).json({ message: 'Missing TOTP token' });

        let userId;

        // If in setup mode, they use their standard protect header (via protect middleware)
        // We handle setup separately below. Wait, let's keep it clean.
        
        // If login mode, they passed 'mfa_token'
        if (mfa_token && !setup_mode) {
            try {
                const decoded = jwt.verify(mfa_token, process.env.JWT_SECRET);
                if (!decoded.mfa_pending) throw new Error('Invalid token type');
                userId = decoded.id;
            } catch (err) {
                return res.status(401).json({ message: 'Expired or invalid MFA login session' });
            }
        } 
        // If setup mode, we expect standard JWT token in headers, so protect should have been used. 
        // But since this route isn't wrapped in protect, we decode the Auth header manually or require `user_id` inside body?
        // Let's just decode the main authorization header if setup_mode.
        else if (setup_mode && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            const authToken = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(authToken, process.env.JWT_SECRET);
            userId = decoded.id;
        } else {
            return res.status(401).json({ message: 'Unauthorized MFA request' });
        }

        const user = await User.findById(userId);
        if (!user || !user.mfa_secret) {
            return res.status(400).json({ message: 'MFA setup incomplete' });
        }

        // Verify the 6-digit TOTP
        const verified = speakeasy.totp.verify({
            secret: user.mfa_secret,
            encoding: 'base32',
            token: token
        });

        if (!verified) {
            return res.status(400).json({ message: 'Invalid 2FA code' });
        }

        // If this was a setup verification, officially turn MFA on
        if (setup_mode) {
            user.mfa_enabled = true;
            await user.save();
            return res.status(200).json({ message: 'MFA enabled successfully' });
        }

        // If this was a login verification, issue the standard JWT
        const standardJwt = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(200).json({
            message: '✅ Login successful',
            token: standardJwt,
            user: {
                id:             user._id,
                name:           user.name,
                email:          user.email,
                kyc_verified:   user.kyc_verified,
                wallet_address: user.wallet_address,
                mfa_enabled:    user.mfa_enabled,
                isAdmin:        user.isAdmin
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ── PROMOTE TO ADMIN ─────────────────────────────────────────────────────────
// POST /api/auth/promote-admin
// Requires a secret admin key to prevent unauthorized escalation
router.post('/promote-admin', protect, async (req, res) => {
    try {
        const { admin_secret } = req.body;

        if (admin_secret !== process.env.JWT_SECRET) {
            return res.status(403).json({ message: '❌ Invalid admin secret key' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.isAdmin = true;
        await user.save();

        res.status(200).json({
            message: '✅ User promoted to admin successfully',
            user: {
                name:       user.name,
                email:      user.email,
                isAdmin:    user.isAdmin,
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ── VERIFY ADMIN SECURITY CODE ───────────────────────────────────────────────
// POST /api/auth/verify-admin-code
// Users must enter this code to unlock admin features in the UI
router.post('/verify-admin-code', protect, async (req, res) => {
    try {
        const { security_code } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Security code = JWT_SECRET (only server-access holders know this)
        if (security_code !== process.env.JWT_SECRET) {
            return res.status(403).json({ message: '❌ Invalid security code' });
        }

        if (!user.isAdmin) {
            user.isAdmin = true;
            await user.save();
        }

        res.status(200).json({
            message: '✅ Admin access verified',
            verified: true,
            user: {
                id:             user._id,
                name:           user.name,
                email:          user.email,
                kyc_verified:   user.kyc_verified,
                wallet_address: user.wallet_address,
                isAdmin:        user.isAdmin
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;