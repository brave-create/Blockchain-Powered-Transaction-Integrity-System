import { useLocation, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  CheckCircle, XCircle, Lightbulb, Link as LinkIcon, Activity, ArrowRight,
  History, ShieldCheck, Fingerprint, Zap, TrendingUp, Shield, AlertTriangle,
  CreditCard, Target, Lock, Brain
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

const priorityStyle = {
  CRITICAL: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  HIGH:     "bg-amber-500/10 text-amber-400 border-amber-500/20",
  MEDIUM:   "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  LOW:      "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  INFO:     "bg-purple-500/10 text-purple-400 border-purple-500/20",
};

const iconMap = {
  credit:     CreditCard,
  debt:       TrendingUp,
  portfolio:  Target,
  reputation: ShieldCheck,
  amount:     Activity,
  kyc:        Fingerprint,
  security:   Lock,
  ai:         Brain,
};

export default function Decision() {
  const { state } = useLocation();
  const { token } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [recLoading, setRecLoading] = useState(false);

  useEffect(() => {
    if (state) fetchRecommendations();
  }, [state]);

  const fetchRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await fetch(`${API}/api/admin/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        const json = await res.json();
        setRecommendations(json.recommendations || []);
      }
    } catch (e) {
      // silently fail
    } finally {
      setRecLoading(false);
    }
  };

  if (!state) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-transparent gap-6 px-4 text-center">
        <div className="w-16 h-16 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 mb-4">
          <Activity size={36} className="text-gray-500" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white mb-2 tracking-tight uppercase">No Data Found</h2>
          <p className="text-gray-500 font-medium text-sm">We couldn't retrieve any recent decision vectors.</p>
        </div>
        <Link to="/apply" className="cg-btn-primary" style={{ padding: '10px 24px', fontSize: '14px' }}>
          Apply Now <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  const { decision, approved, explanation, reputation_score, blockchain_hash, loan_id } = state;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-transparent px-4 md:px-10 pt-28 pb-12 relative overflow-hidden">
      
      {/* Background depth */}
      <div className={`absolute top-[10%] left-1/2 -translate-x-1/2 w-[500px] h-[500px] blur-[150px] rounded-full pointer-events-none opacity-15 ${approved ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>

      <div className="max-w-4xl mx-auto relative z-10 animate-fade-in-down">

        {/* Decision Banner */}
        <div className={`chart-card p-10 mb-8 text-center relative overflow-hidden ${
          approved
            ? 'border-emerald-500/25'
            : 'border-rose-500/25'
        }`}>
          <div className="absolute top-0 right-0 p-6 opacity-10">
            {approved ? <ShieldCheck size={100} /> : <Zap size={100} />}
          </div>

          <div className="flex justify-center mb-6">
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center border-2 ${approved ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30'}`}>
              {approved ? (
                <CheckCircle size={48} className="text-emerald-400" />
              ) : (
                <XCircle size={48} className="text-rose-400" />
              )}
            </div>
          </div>
          
          <h1 className={`text-5xl font-bold tracking-tight mb-3 ${approved ? 'text-emerald-400' : 'text-rose-400'}`}>
            {approved ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
          </h1>
          <p className="text-white text-lg font-semibold mb-6 opacity-80 uppercase tracking-wider">
            Application Outcome: {decision}
          </p>
          
          <div className="inline-flex items-center gap-3 px-5 py-2 bg-white/5 border border-white/8 rounded-full">
            <Fingerprint size={14} className="text-gray-500" />
            <span className="text-xs font-semibold tracking-wider uppercase text-gray-400">
              Protocol ID: <span className="text-white">{loan_id}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          
          <div className="lg:col-span-3 space-y-6">
            {/* Explanation */}
            <div className="chart-card p-8">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3 tracking-tight">
                <Lightbulb className="text-cyan-400" size={24} /> AI Rationale
              </h2>
              <div className="glass-card p-6 mb-6" style={{ borderColor: 'rgba(34,211,238,0.15)' }}>
                <p className="text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Activity size={14} /> Neural Analysis
                </p>
                <p className="text-white text-base font-medium leading-relaxed">
                    {approved 
                      ? "Your financial vectors align with high-trust parameters. Automated approval executed based on reputation and historical integrity."
                      : "Neural assessment detected risk markers exceeding our safety threshold. Review the specific factors below."}
                </p>
              </div>
              <div style={{ borderLeft: '3px solid rgba(168,85,247,0.4)', paddingLeft: '20px', paddingTop: '4px', paddingBottom: '4px' }}>
                <p className="text-gray-400 leading-relaxed font-medium italic text-sm">"{explanation}"</p>
              </div>
            </div>

            {/* Blockchain Record */}
            <div className="chart-card p-8" style={{ borderColor: 'rgba(245,158,11,0.15)' }}>
              <h2 className="text-amber-400 font-bold text-xl mb-5 flex items-center gap-3 tracking-tight">
                <LinkIcon size={24} /> On-Chain Verification
              </h2>
              <p className="text-gray-400 font-medium mb-6 leading-relaxed text-sm">
                This transaction hash serves as an immutable cryptographic proof of this decision on the distributed ledger.
              </p>
              <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px' }}>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs text-gray-500 uppercase font-semibold tracking-wider">
                    Tx Hash Proof
                  </p>
                  <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                </div>
                <p className="text-xs font-mono text-amber-500/80 break-all leading-relaxed font-semibold">
                  {blockchain_hash}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
             {/* Stats */}
             <div className="chart-card p-8 text-center flex flex-col justify-center" style={{ borderColor: 'rgba(168,85,247,0.15)' }}>
                <p className="text-gray-500 text-xs uppercase font-semibold tracking-wider mb-3">Integrity Score</p>
                <div className="relative inline-block mx-auto mb-3">
                  <p className="text-5xl font-bold text-white font-mono tracking-tighter">
                    {reputation_score}
                  </p>
                  <div className="absolute -bottom-1 -right-3 bg-purple-500 text-xs font-bold px-1.5 py-0.5 rounded" style={{ fontSize: '10px' }}>/ 100</div>
                </div>
                <p className="text-purple-400 text-xs font-semibold uppercase tracking-wider mt-3">Verified Reputation</p>
             </div>

             <div className="chart-card p-8 text-center flex flex-col justify-center">
                <p className="text-gray-500 text-xs uppercase font-semibold tracking-wider mb-4">Execution Path</p>
                <div className={`text-2xl font-bold tracking-tight uppercase px-5 py-3 rounded-xl border ${approved ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' : 'text-rose-400 border-rose-500/20 bg-rose-500/5'}`}>
                  {decision}
                </div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wider mt-4">Smart Contract v4.2</p>
             </div>

             {/* Actions */}
             <div className="space-y-3 pt-2">
                <Link to="/apply"
                  className="cg-btn-primary w-full" style={{ padding: '14px 24px', fontSize: '15px' }}>
                  New Application <ArrowRight size={20} />
                </Link>
                <Link to="/history"
                  className="cg-btn-secondary w-full" style={{ padding: '14px 24px', fontSize: '15px' }}>
                  <History size={20} /> Audit Trail
                </Link>
             </div>
          </div>

        </div>

        {/* ===== RECOMMENDATION ENGINE ===== */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3 tracking-tight">
            <Brain className="text-purple-400" size={24} /> AI Recommendations
          </h2>

          {recLoading && (
            <div className="chart-card p-10 text-center">
              <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-gray-500 text-sm">Generating personalized insights...</p>
            </div>
          )}

          {!recLoading && recommendations.length === 0 && (
            <div className="chart-card p-10 text-center">
              <p className="text-gray-500 text-sm">No recommendations available yet. Apply for more loans to unlock AI-powered financial insights.</p>
            </div>
          )}

          {!recLoading && recommendations.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((rec, i) => {
                const IconComp = iconMap[rec.icon] || Lightbulb;
                return (
                  <div key={i} className="chart-card p-6 hover:border-white/10 transition-all">
                    <div className="flex items-start gap-4">
                      <div className="shrink-0 w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                        <IconComp size={18} className="text-cyan-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${priorityStyle[rec.priority] || priorityStyle.INFO}`}>
                            {rec.priority}
                          </span>
                          <span className="text-[10px] text-gray-600 font-semibold uppercase tracking-wider">{rec.category}</span>
                        </div>
                        <h4 className="text-white font-semibold text-sm mb-1.5">{rec.title}</h4>
                        <p className="text-gray-500 text-xs leading-relaxed font-medium">{rec.suggestion}</p>
                        <p className="text-emerald-400/70 text-[10px] font-semibold uppercase tracking-wider mt-3">
                          ↗ {rec.impact}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}