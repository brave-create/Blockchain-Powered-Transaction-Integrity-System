import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { FileText, ArrowRight, Loader2, AlertTriangle, ChevronLeft } from "lucide-react";

export default function LoanApplication() {
  const { token } = useAuth();
  const navigate  = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [form, setForm] = useState({
    credit_score: "", existing_loans: "", loan_amount_requested: "",
    interest_rate: "", debt_to_income_ratio: "", loan_purpose: "",
    previous_defaults: "", transaction_count: "", late_payments: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(
        "http://localhost:5001/api/loan/apply",
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate("/decision", { state: res.data });
    } catch (err) {
      setError(err.response?.data?.message || "Application failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-transparent px-4 md:px-10 pt-28 pb-12 relative overflow-hidden">
      
      {/* Background depth */}
      <div className="absolute top-[10%] left-[-5%] w-[40%] h-[40%] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none animate-pulse-soft"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-6 text-xs font-semibold uppercase tracking-wider">
          <ChevronLeft size={14} /> Back to dashboard
        </Link>

        <div className="mb-10">
          <div className="w-14 h-14 bg-cyan-500/10 rounded-xl flex items-center justify-center mb-6 border border-cyan-500/20">
            <FileText className="text-cyan-400" size={28} />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3 leading-tight">
            Loan Protocol Initiation
          </h1>
          <p className="text-gray-400 font-medium max-w-2xl leading-relaxed text-sm">
            Input your financial vectors for an instant, blockchain-verified AI risk assessment.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-5 py-4 rounded-xl mb-8 text-sm font-semibold flex items-center gap-3">
            <AlertTriangle size={20} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="chart-card p-8 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
            <div>
              <label className="cg-label">Credit Integrity Index</label>
              <input name="credit_score" type="number" value={form.credit_score}
                onChange={handleChange} required className="cg-input" placeholder="e.g. 720" />
            </div>
            <div>
              <label className="cg-label">Concurrent Loan Vectors</label>
              <input name="existing_loans" type="number" value={form.existing_loans}
                onChange={handleChange} required className="cg-input" placeholder="e.g. 1" />
            </div>
            <div>
              <label className="cg-label">Requested Capital (INR)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400 font-bold">₹</span>
                <input name="loan_amount_requested" type="number" value={form.loan_amount_requested}
                  onChange={handleChange} required className="cg-input" style={{ paddingLeft: '32px' }} placeholder="15000" />
              </div>
            </div>
            <div>
              <label className="cg-label">Target Yield Rate (%)</label>
              <div className="relative">
                <input name="interest_rate" type="number" step="0.01" value={form.interest_rate}
                  onChange={handleChange} required className="cg-input" style={{ paddingRight: '36px' }} placeholder="7.5" />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-cyan-400 font-bold">%</span>
              </div>
            </div>
            <div>
              <label className="cg-label">Debt-to-Income Coefficient</label>
              <input name="debt_to_income_ratio" type="number" step="0.01" value={form.debt_to_income_ratio}
                onChange={handleChange} required className="cg-input" placeholder="e.g. 0.35" />
            </div>
            <div>
              <label className="cg-label">Utilization Purpose</label>
              <select name="loan_purpose" value={form.loan_purpose}
                onChange={handleChange} required className="cg-input">
                <option value="" disabled>Select Allocation</option>
                <option value="Business">Business Expansion</option>
                <option value="Education">Educational Growth</option>
                <option value="Medical">Medical Necessity</option>
                <option value="Personal">Personal Allocation</option>
                <option value="Housing">Real Estate/Housing</option>
                <option value="Vehicle">Vehicle Acquisition</option>
                <option value="Debt Consolidation">Debt Consolidation</option>
              </select>
            </div>
            <div>
              <label className="cg-label">Historical Default Count</label>
              <input name="previous_defaults" type="number" value={form.previous_defaults}
                onChange={handleChange} required className="cg-input" placeholder="e.g. 0" />
            </div>
            <div>
              <label className="cg-label">Network Transaction Frequency</label>
              <input name="transaction_count" type="number" value={form.transaction_count}
                onChange={handleChange} required className="cg-input" placeholder="e.g. 50" />
            </div>
            <div className="md:col-span-2">
              <label className="cg-label">Late Payment Markers</label>
              <input name="late_payments" type="number" value={form.late_payments}
                onChange={handleChange} required className="cg-input" placeholder="e.g. 0" />
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-white/5">
            <button type="submit" disabled={loading}
              className="cg-btn-primary w-full" style={{ fontSize: '18px', padding: '16px 28px' }}>
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={24} /> Analyzing Vectors...
                </>
              ) : (
                <>
                  Execute Application <ArrowRight size={24} />
                </>
              )}
            </button>
            <p className="text-center text-xs text-gray-500 font-semibold tracking-wider uppercase mt-5">
              Encrypted via EIP-191 Standard
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}