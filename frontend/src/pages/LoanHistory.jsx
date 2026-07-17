import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { History, Link as LinkIcon, CheckCircle, XCircle, ArrowRight, ShieldCheck, Activity, Scale, Clock, RefreshCw, ChevronLeft } from "lucide-react";

export default function LoanHistory() {
  const { token }         = useAuth();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const res = await axios.get("http://localhost:5001/api/loan/my-loans", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLoans(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLoans();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center gap-5 bg-transparent">
        <Activity className="text-cyan-400 animate-spin" size={40} />
        <p className="text-xs font-semibold tracking-wider uppercase text-cyan-400 animate-pulse">Retrieving Ledger History...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-transparent px-4 md:px-10 pt-28 pb-12 relative overflow-hidden">
      
      {/* Background depth */}
      <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-6 text-xs font-semibold uppercase tracking-wider">
          <ChevronLeft size={14} /> Back to dashboard
        </Link>

        <div className="mb-8">
          <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center mb-5">
            <History className="text-cyan-400" size={24} />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2">
            Immutable Audit Trail
          </h1>
          <p className="text-emerald-400 text-sm font-medium">Blockchain-Verified Loan Lifecycle History</p>
        </div>

        {loans.length === 0 ? (
          <div className="chart-card p-20 text-center">
            <div className="w-16 h-16 bg-cyan-500/10 rounded-xl flex justify-center items-center text-cyan-400 mx-auto mb-6">
              <History size={36} />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">No Protocol Records</h2>
            <p className="text-gray-500 font-medium mb-8 max-w-sm mx-auto text-sm">You haven't initiated any loan applications on the ChainGuard protocol yet.</p>
            <Link to="/apply"
              className="cg-btn-primary" style={{ padding: '12px 28px', fontSize: '15px' }}>
              Start Application <ArrowRight size={20} />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {loans.map((loan) => (
              <div key={loan._id}
                className="chart-card p-8 hover:border-white/10 transition-all duration-300">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8">
                  <div>
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border uppercase tracking-wider ${
                      loan.approved
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {loan.approved ? <CheckCircle size={12} /> : <XCircle size={12} />}
                      {loan.approved ? 'PROTOCOL GRANTED' : 'PROTOCOL DENIED'}
                    </span>
                    <p className="text-xs font-semibold tracking-wider uppercase text-gray-500 mt-4 flex items-center gap-2">
                      <Clock size={12} />
                      {new Date(loan.applied_at).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs font-semibold tracking-wider uppercase text-gray-500 mb-2">Principal Requested</p>
                    <p className="text-3xl font-bold text-white tracking-tight font-mono">
                      ₹{loan.loan_amount_requested?.toLocaleString()}
                    </p>
                    <p className="text-xs text-cyan-400 font-semibold mt-2 uppercase tracking-wider">{loan.loan_purpose}</p>
                  </div>
                </div>

                <div className="glass-card p-5 mb-8" style={{ borderColor: 'rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.01)' }}>
                  <p className="text-xs font-semibold tracking-wider uppercase text-gray-500 mb-2">AI Decision Rationale</p>
                  <p className="text-sm text-gray-300 leading-relaxed font-medium italic">"{loan.explanation}"</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255,255,255,0.05)' }} className="flex flex-col items-center justify-center text-center">
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2 flex items-center gap-2">
                      <Activity size={11} /> Credit Index
                    </p>
                    <p className="text-xl font-bold text-white">{loan.credit_score}</p>
                  </div>
                  <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255,255,255,0.05)' }} className="flex flex-col items-center justify-center text-center">
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2 flex items-center gap-2">
                      <ShieldCheck size={11} /> Integrity
                    </p>
                    <p className="text-xl font-bold text-purple-400">{loan.reputation_score}/100</p>
                  </div>
                  <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255,255,255,0.05)' }} className="flex flex-col items-center justify-center text-center">
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2 flex items-center gap-2">
                      <Scale size={11} /> DTI Vector
                    </p>
                    <p className="text-xl font-bold text-amber-400">{loan.debt_to_income_ratio}</p>
                  </div>
                </div>

                <div style={{ background: 'rgba(245,158,11,0.05)', borderRadius: '12px', padding: '18px', border: '1px solid rgba(245,158,11,0.15)' }} className="flex items-start gap-4">
                  <LinkIcon className="text-amber-500 shrink-0 mt-1" size={18} />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wider uppercase text-amber-500 mb-2">Immutable Hash Proof</p>
                    <p className="text-[10px] text-amber-500/70 font-mono break-all leading-relaxed font-semibold">
                      {loan.blockchain_hash}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}