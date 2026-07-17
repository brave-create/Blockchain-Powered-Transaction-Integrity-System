const express   = require('express');
const dotenv    = require('dotenv');
const cors      = require('cors');
const helmet    = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOM REQUEST LOGGER (zero dependencies)
// ─────────────────────────────────────────────────────────────────────────────
const RESET  = '\x1b[0m';
const BOLD   = '\x1b[1m';
const DIM    = '\x1b[2m';
const GREEN  = '\x1b[32m';
const YELLOW = '\x1b[33m';
const CYAN   = '\x1b[36m';
const RED    = '\x1b[31m';
const MAGENTA= '\x1b[35m';
const WHITE  = '\x1b[37m';

const methodColor = (m) => ({
    GET:    `${BOLD}${GREEN}`,
    POST:   `${BOLD}${CYAN}`,
    PUT:    `${BOLD}${YELLOW}`,
    DELETE: `${BOLD}${RED}`,
    PATCH:  `${BOLD}${MAGENTA}`,
}[m] || BOLD);

const statusColor = (s) =>
    s >= 500 ? `${BOLD}${RED}` :
    s >= 400 ? `${BOLD}${YELLOW}` :
    s >= 300 ? `${BOLD}${CYAN}` :
               `${BOLD}${GREEN}`;

const requestLogger = (req, res, next) => {
    const start = Date.now();
    const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim();
    const originalEnd = res.end.bind(res);
    res.end = function (...args) {
        const ms     = Date.now() - start;
        const status = res.statusCode;
        const ts     = new Date().toISOString().replace('T', ' ').slice(0, 23);
        console.log(
            `${DIM}[${ts}]${RESET} ` +
            `${methodColor(req.method)}${req.method.padEnd(7)}${RESET} ` +
            `${WHITE}${req.originalUrl}${RESET} ` +
            `${statusColor(status)}${status}${RESET} ` +
            `${DIM}${ms}ms${RESET} ` +
            `${DIM}← ${ip}${RESET}`
        );
        return originalEnd(...args);
    };
    next();
};

// Load env variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ─────────────────────────────────────────────────────────────────────────────
// SECURITY MIDDLEWARE (all native / Express v5 compatible)
// ─────────────────────────────────────────────────────────────────────────────

const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    : ['http://localhost:5173'];

// ── 1. Security Headers (Helmet) ─────────────────────────────────────────────
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc:  ["'self'", "'unsafe-inline'"],
            styleSrc:   ["'self'", "'unsafe-inline'"],
            imgSrc:     ["'self'", "data:", "https:"],
        },
    },
    crossOriginEmbedderPolicy: false, // allow fonts/images from external
    xssFilter:      true,
    noSniff:        true,
    hidePoweredBy:  true,
    frameguard:     { action: 'sameorigin' },
    hsts:           { maxAge: 31536000, includeSubDomains: true, preload: true },
}));

// ── 2. CORS ───────────────────────────────────────────────────────────────────
app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true); // allow non-browser (curl, Postman)
        if (!allowedOrigins.includes(origin)) {
            console.error(`🚨 SECURITY: Blocked CORS from ${origin}`);
            return callback(new Error(`CORS policy blocked origin: ${origin}`), false);
        }
        return callback(null, true);
    },
    credentials:    true,
    methods:        ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── 3. Request Logger ────────────────────────────────────────────────────────
app.use(requestLogger);

// ── 4. Body Parser (10 KB limit → prevent body-based DoS) ───────────────────
app.use(express.json({ limit: '10kb' }));

// ── 4. NoSQL Injection Sanitizer (native, Express v5 safe) ──────────────────
const stripDollarKeys = (obj) => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return;
    for (const key of Object.keys(obj)) {
        if (key.startsWith('$') || key.includes('.')) {
            delete obj[key];
        } else {
            stripDollarKeys(obj[key]);
        }
    }
};
app.use((req, _res, next) => {
    stripDollarKeys(req.body);
    next();
});

// ── 5. XSS Sanitizer (native, Express v5 safe) ───────────────────────────────
const escapeHtml = (str) =>
    typeof str === 'string'
        ? str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
             .replace(/"/g,'&quot;').replace(/'/g,'&#x27;')
        : str;

const sanitizeXss = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
        if (typeof obj[key] === 'string') {
            obj[key] = escapeHtml(obj[key]);
        } else if (typeof obj[key] === 'object') {
            sanitizeXss(obj[key]);
        }
    }
};
app.use((req, _res, next) => {
    sanitizeXss(req.body);
    next();
});

// ─────────────────────────────────────────────────────────────────────────────
// RATE LIMITING
// ─────────────────────────────────────────────────────────────────────────────

const logSecurityEvent = (req, reason) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress;
    console.warn(`[SEC] ${new Date().toISOString()} | IP:${ip} | ${req.method} ${req.originalUrl} | ${reason}`);
};

// Global: 100 req / 15 min per IP
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max:      100,
    standardHeaders: true,
    legacyHeaders:   false,
    message:  { message: 'Too many requests — try again in 15 minutes.' },
    handler:  (req, res, _next, options) => {
        logSecurityEvent(req, 'Global rate limit exceeded');
        res.status(options.statusCode).json(options.message);
    },
});
app.use('/api', globalLimiter);

// Strict: 10 req / 15 min on auth & loan endpoints (brute-force guard)
const strictLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max:      10,
    standardHeaders: true,
    legacyHeaders:   false,
    message:  { message: 'Too many attempts — wait 15 minutes before retrying.' },
    handler:  (req, res, _next, options) => {
        logSecurityEvent(req, 'Strict rate limit exceeded (brute-force guard)');
        res.status(options.statusCode).json(options.message);
    },
});
app.use('/api/auth/login',    strictLimiter);
app.use('/api/auth/register', strictLimiter);
app.use('/api/loan/apply',    strictLimiter);

// ─────────────────────────────────────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────────────────────────────────────
app.use('/api/auth',  require('./routes/auth'));
app.use('/api/loan',  require('./routes/loan'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/', (_req, res) => res.json({ message: '✅ ChainGuard API running' }));

// ─────────────────────────────────────────────────────────────────────────────
// CENTRALISED ERROR HANDLER
// ─────────────────────────────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
    const status  = err.status || 500;
    const message = err.message || 'Internal Server Error';
    if (status >= 500) logSecurityEvent(req, `Server error: ${message}`);
    res.status(status).json({
        success: false,
        status,
        message,
        // never expose stack in production
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
    });
});

// ─────────────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5001;
app.listen(PORT, async () => {
    console.log(`✅ Node.js server running on port ${PORT}`);
    console.log(`✅ Flask ML API expected at ${process.env.FLASK_API_URL}`);

    // Auto-promote all users to admin on startup
    try {
        const User = require('./models/User');
        const result = await User.updateMany({ isAdmin: false }, { $set: { isAdmin: true } });
        if (result.modifiedCount > 0) {
            console.log(`✅ Promoted ${result.modifiedCount} user(s) to admin`);
        }
    } catch (e) {
        console.error('⚠️ Auto-promote failed:', e.message);
    }
});