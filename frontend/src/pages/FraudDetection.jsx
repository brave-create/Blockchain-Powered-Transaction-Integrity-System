import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { ShieldAlert, ShieldCheck, Search, FolderSearch } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

// ── Helpers ───────────────────────────────────────────────────────────────────
const riskColor = (level) => {
  if (level === "REJECT" || level === "High") return "bg-rose-500/10 text-rose-400 border-rose-500/20";
  if (level === "MANUAL_REVIEW" || level === "Medium") return "bg-amber-500/10 text-amber-400 border-amber-500/20";
  return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
};

const probBar = (prob) => {
  if (prob === undefined || prob === null) return <span className="text-gray-600 text-xs">—</span>;
  const pct = Math.round(prob * 100);
  const color = pct > 70 ? "bg-rose-500" : pct > 40 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <div className="flex items-center gap-3">
      <div className="w-20 bg-white/5 rounded-full h-2 overflow-hidden">
        <div className={`${color} h-2 rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-white font-semibold w-8 text-right">{pct}%</span>
    </div>
  );
};

export default function FraudDetection() {
  const { token, user, isAdminView } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedLoan, setSelectedLoan] = useState(null);

  useEffect(() => {
    if (user && !isAdminView) navigate("/dashboard");
    if (user && isAdminView) runScan();
  }, [user, isAdminView]);

  const runScan = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/admin/fraud-detection`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Fraud scan failed");
      }
      const json = await res.json();
      // Map the API response to a flat structure for the table
      const mapped = (json.results || []).map(r => ({
        loanId:   r.loanId,
        borrower: r.borrower || "—",
        amount:   r.loanAmount ? `₹${r.loanAmount.toLocaleString()}` : "—",
        score:    r.fraud?.fraud_probability ?? null,
        risk:     r.fraud?.decision || "—",
        reason:   r.fraud?.top_risk_factors?.[0] || r.fraud?.primary_fraud_type || "—",
        error:    r.error || null,
      }));
      setResults(mapped);
    } catch (e) {
      setError(e.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const highRiskCount = results.filter(r => r.risk === "REJECT").length;

  const filtered = results.filter(r =>
    !search ||
    r.loanId?.toString().toLowerCase().includes(search.toLowerCase()) ||
    r.borrower?.toLowerCase().includes(search.toLowerCase()) ||
    r.risk?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-transparent px-4 md:px-10 pt-28 pb-12 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto relative z-10">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2">Fraud Detection</h1>
            <p className="text-emerald-400 text-sm font-medium">ML-powered fraud scoring across loan applications</p>
          </div>
          {highRiskCount > 0 && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-5 py-2 rounded-xl font-semibold text-sm flex items-center gap-3">
              <ShieldAlert size={16} /> {highRiskCount} High-Risk Alert{highRiskCount !== 1 ? "s" : ""}
            </div>
          )}
        </div>

        {/* Search */}
        {results.length > 0 && (
          <div className="relative mb-8">
            <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search applications by ID, borrower, or risk level..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="cg-input cg-input-icon"
              style={{ paddingLeft: '48px', borderRadius: '14px' }}
            />
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="chart-card p-16 flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Running fraud analysis on all loans...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="chart-card p-10 text-center">
            <ShieldAlert size={36} className="text-rose-400 mx-auto mb-4 opacity-50" />
            <p className="text-rose-400 font-medium">Failed to load fraud scan</p>
            <p className="text-gray-600 text-sm mt-1">{error}</p>
            <button onClick={runScan} className="mt-6 px-5 py-2 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl text-sm font-semibold hover:bg-cyan-500/20 transition">
              Retry Scan
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && results.length === 0 && (
          <div className="chart-card p-16 flex flex-col items-center justify-center text-center">
            <FolderSearch size={48} className="text-gray-600 mx-auto mb-6" />
            <p className="text-gray-400 text-lg font-medium">No fraud scan data yet</p>
            <p className="text-gray-600 text-sm mt-2 max-w-sm">
              Fraud alerts will appear here once loan applications are submitted and processed through the ML pipeline.
            </p>
          </div>
        )}

        {/* Table */}
        {!loading && !error && filtered.length > 0 && (
          <div className="chart-card p-1 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-gray-500 border-b border-white/5">
                    <th className="py-5 px-6 font-semibold tracking-wider text-xs uppercase">Loan ID</th>
                    <th className="py-5 px-4 font-semibold tracking-wider text-xs uppercase">Borrower</th>
                    <th className="py-5 px-4 font-semibold tracking-wider text-xs uppercase">Amount</th>
                    <th className="py-5 px-4 font-semibold tracking-wider text-xs uppercase">Fraud Score</th>
                    <th className="py-5 px-4 font-semibold tracking-wider text-xs uppercase">Decision</th>
                    <th className="py-5 px-4 font-semibold tracking-wider text-xs uppercase">Top Factor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03]">
                  {filtered.map((r, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.05] transition-colors cursor-pointer" onClick={() => setSelectedLoan(r)}>
                      <td className="py-5 px-6 font-mono text-cyan-400 font-semibold text-xs">
                        {String(r.loanId).slice(-8)}
                      </td>
                      <td className="py-5 px-4 text-white font-medium text-sm">{r.borrower}</td>
                      <td className="py-5 px-4 text-white font-semibold text-sm">{r.amount}</td>
                      <td className="py-5 px-4">
                        {probBar(r.score)}
                      </td>
                      <td className="py-5 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${riskColor(r.risk)}`}>
                          {r.risk}
                        </span>
                      </td>
                      <td className="py-5 px-4 text-gray-500 font-medium text-sm max-w-[200px] truncate">{r.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Search no results */}
        {!loading && !error && results.length > 0 && filtered.length === 0 && (
          <div className="chart-card p-10 text-center">
            <p className="text-gray-500 text-sm">No results match your search.</p>
          </div>
        )}

        {/* Modal for details */}
        {selectedLoan && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050a1f]/80 backdrop-blur-md p-4">
            <div className="chart-card w-full max-w-2xl p-8 relative">
              <button onClick={() => setSelectedLoan(null)} className="absolute top-4 right-4 text-gray-500 hover:text-white text-lg">✕</button>
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <ShieldAlert size={20} className={selectedLoan.risk === "REJECT" ? "text-rose-400" : "text-amber-400"} /> 
                Fraud Analysis Details
              </h2>
              
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Loan ID</p>
                  <p className="text-cyan-400 font-mono text-sm">{selectedLoan.loanId}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Borrower</p>
                  <p className="text-white text-sm font-medium">{selectedLoan.borrower}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Requested Amount</p>
                  <p className="text-white text-lg font-bold">{selectedLoan.amount}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Risk Level</p>
                  <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold border ${riskColor(selectedLoan.risk)}`}>
                    {selectedLoan.risk}
                  </span>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-8">
                <p className="text-xs text-gray-500 font-semibold uppercase mb-2">Primary Fraud Factor</p>
                <p className="text-sm text-gray-200 font-medium">{selectedLoan.reason}</p>
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                   <p className="text-xs text-gray-500 font-semibold uppercase">Fraud Probability Score</p>
                   {probBar(selectedLoan.score)}
                </div>
              </div>

              {selectedLoan.risk === "MANUAL_REVIEW" ? (
                <div className="flex gap-4">
                  <button onClick={() => setSelectedLoan(null)} className="flex-1 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl font-semibold transition-all">
                    Override & Approve
                  </button>
                  <button onClick={() => setSelectedLoan(null)} className="flex-1 py-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl font-semibold transition-all">
                    Confirm Rejection
                  </button>
                </div>
              ) : (
                <button onClick={() => setSelectedLoan(null)} className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-semibold transition-all">
                  Close Review
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
