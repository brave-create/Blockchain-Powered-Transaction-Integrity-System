import { Link } from "react-router-dom";
import {
  Link as LinkIcon, Brain, ShieldCheck, Lightbulb, ChevronRight, LogIn,
  Cpu, GitBranch, Shield, CreditCard, Fingerprint, Activity,
  ArrowRightLeft, Droplets, ShieldAlert, Lock
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Risk Prediction",
    desc: "Proprietary ML models with 94.8% accuracy evaluate your profile instantly, providing fair and data-driven credit decisions.",
    color: "cyan"
  },
  {
    icon: ShieldCheck,
    title: "On-Chain Immutability",
    desc: "Every decision is hashed and anchored to the blockchain, guaranteeing a tamper-proof audit trail for total transparency.",
    color: "amber"
  },
  {
    icon: Lightbulb,
    title: "XAI Transparency",
    desc: "We break down the \"black box\" of AI. Understand exactly why your loan was approved with SHAP-powered explainability.",
    color: "purple"
  },
  {
    icon: ShieldAlert,
    title: "Fraud Detection",
    desc: "RandomForest + IsolationForest anomaly detection identifies synthetic IDs, velocity attacks, and collusion patterns in real time.",
    color: "rose"
  },
  {
    icon: Cpu,
    title: "Consensus Mechanism",
    desc: "Proof-of-Stake validator simulation with multi-node attestation, block finality checks, and state root verification.",
    color: "emerald"
  },
  {
    icon: GitBranch,
    title: "Cross-Chain Bridge",
    desc: "Interoperability relay across Polygon, Arbitrum, Optimism, BSC, and Avalanche with Merkle proof verification.",
    color: "cyan"
  },
  {
    icon: Fingerprint,
    title: "Multi-Factor Auth",
    desc: "TOTP-based 2FA with QR code enrollment via Speakeasy. Temporal JWT tokens ensure MFA sessions expire securely.",
    color: "amber"
  },
  {
    icon: CreditCard,
    title: "Payment Gateway",
    desc: "Simulated disbursement pipeline with AML checks, sanctions screening, and blockchain-settled payment confirmations.",
    color: "purple"
  },
  {
    icon: Brain,
    title: "Recommendation Engine",
    desc: "AI-powered personalized financial suggestions based on your loan history, credit profile, and network reputation.",
    color: "emerald"
  },
  {
    icon: Droplets,
    title: "Liquidity Analysis",
    desc: "ML-driven liquidity scoring with GARCH volatility models, anomaly detection, and runway forecasting.",
    color: "cyan"
  },
  {
    icon: ArrowRightLeft,
    title: "Exchange Rate Intelligence",
    desc: "Live currency rates with GARCH volatility forecasts, VaR analysis, and regime detection across 9+ currency pairs.",
    color: "amber"
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    desc: "Helmet headers, NoSQL injection sanitization, XSS protection, rate limiting, and JWT-based RBAC with Joi validation.",
    color: "rose"
  },
];

const colorClasses = {
  cyan:    { bg: "bg-cyan-500/10", hover: "group-hover:bg-cyan-500/15", text: "text-cyan-400" },
  amber:   { bg: "bg-amber-500/10", hover: "group-hover:bg-amber-500/15", text: "text-amber-400" },
  purple:  { bg: "bg-purple-500/10", hover: "group-hover:bg-purple-500/15", text: "text-purple-400" },
  emerald: { bg: "bg-emerald-500/10", hover: "group-hover:bg-emerald-500/15", text: "text-emerald-400" },
  rose:    { bg: "bg-rose-500/10", hover: "group-hover:bg-rose-500/15", text: "text-rose-400" },
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-transparent flex flex-col relative overflow-hidden selection:bg-cyan-500/30">
      
      {/* Background Blobs for depth */}
      <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/8 blur-[150px] rounded-full pointer-events-none animate-pulse-soft"></div>
      <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] bg-purple-600/8 blur-[150px] rounded-full pointer-events-none animate-pulse-soft" style={{ animationDelay: '2s' }}></div>

      {/* Hero Section */}
      <div className="container mx-auto flex flex-col items-center justify-center flex-1 px-6 py-24 text-center relative z-10">
        <div className="animate-fade-in-down">
          <div className="mb-10 mx-auto w-20 h-20 bg-cyan-500/10 rounded-2xl flex items-center justify-center border border-cyan-500/25 shadow-[0_0_40px_rgba(0,229,255,0.15)] hover:scale-110 transition-transform duration-500">
            <LinkIcon className="text-cyan-400" size={40} />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 leading-[1.1] tracking-tight">
            Blockchain-Powered <br />
            <span className="text-gradient">Transaction Integrity</span>
          </h1>
          
          <p className="text-gray-400 text-lg md:text-xl max-w-3xl mx-auto mb-4 leading-relaxed font-medium">
            An Intelligent, Secure, and Transparent Financial Decision Platform.
          </p>
          <p className="text-gray-500 text-sm max-w-2xl mx-auto mb-12 leading-relaxed">
            AI-driven risk assessment backed by the immutable transparency of Ethereum smart contracts,
            cross-chain interoperability, GARCH volatility models, and SHAP-powered explainable AI.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
            <Link to="/register"
              className="group cg-btn-primary text-lg px-10 py-4">
              Get Started 
              <ChevronRight size={22} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login"
              className="cg-btn-secondary text-lg px-10 py-4">
              <LogIn size={22} /> Login
            </Link>
          </div>
        </div>
      </div>

      {/* Tech Stack Badge Row */}
      <div className="container mx-auto px-6 pb-12 relative z-10">
        <div className="flex flex-wrap justify-center gap-3">
          {["Ethereum", "Solidity", "React.js", "Node.js", "Flask", "MongoDB", "SHAP", "GARCH", "RandomForest", "IsolationForest", "JWT", "SHA-256"].map(tech => (
            <span key={tech} className="px-3 py-1.5 rounded-full text-[10px] font-semibold bg-white/5 text-gray-500 border border-white/5 uppercase tracking-wider">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-6 pb-28 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white tracking-tight mb-3">Full Feature Suite</h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            Every layer of the system — from blockchain consensus to ML fraud detection — built for production-grade integrity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-7xl mx-auto">
          {features.map((f, i) => {
            const c = colorClasses[f.color] || colorClasses.cyan;
            return (
              <div key={i} className="chart-card p-7 group">
                <div className={`w-12 h-12 ${c.bg} rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 ${c.hover} transition-all duration-300`}>
                  <f.icon className={c.text} size={24} />
                </div>
                <h3 className="text-white font-bold text-lg mb-2 tracking-tight">{f.title}</h3>
                <p className="text-gray-400 leading-relaxed font-medium text-sm">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>



    </div>
  );
}