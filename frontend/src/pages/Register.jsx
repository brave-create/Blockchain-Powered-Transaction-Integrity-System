import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { UserPlus, Eye, EyeOff, AlertTriangle, Loader2, ChevronLeft, Fingerprint, ShieldCheck } from "lucide-react";

export default function Register() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", age: "",
    gender: "", country: "", employment_type: "",
    employment_years: "", annual_income: "", kyc_verified: "Yes"
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await axios.post("http://localhost:5001/api/auth/register", form);
      login(res.data.user, res.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-transparent px-4 py-14 relative overflow-hidden">
      
      {/* Background depth */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-purple-600/5 blur-[150px] rounded-full pointer-events-none"></div>

      <div className="chart-card p-8 sm:p-10 w-full max-w-4xl relative z-10 animate-fade-in-down">
        
        <Link to="/login" className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-8 text-xs font-semibold uppercase tracking-wider">
          <ChevronLeft size={14} /> Back to login
        </Link>

        <div className="mb-10">
          <div className="w-14 h-14 bg-cyan-500/10 rounded-xl flex items-center justify-center mb-5">
            <UserPlus className="text-cyan-400" size={28} />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Create Identity</h2>
          <p className="text-gray-500 font-medium text-sm">
            Register your node on the ChainGuard protocol.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-5 py-4 rounded-xl mb-8 text-sm font-semibold flex items-center gap-3">
            <AlertTriangle size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
          <div>
            <label className="cg-label">Entity Name</label>
            <input name="name" value={form.name} onChange={handleChange}
              required className="cg-input" placeholder="John Doe" />
          </div>
          <div>
            <label className="cg-label">Protocol Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              required className="cg-input" placeholder="you@chainloan.ai" />
          </div>

          <div className="md:col-span-2">
            <label className="cg-label">Security Phrase</label>
            <div className="relative">
              <input
                name="password"
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                required
                className="cg-input"
                style={{ paddingRight: '44px' }}
                placeholder="••••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="cg-label">Age Vector</label>
            <input name="age" type="number" value={form.age} onChange={handleChange}
              required className="cg-input" placeholder="25" />
          </div>
          <div>
            <label className="cg-label">Gender Identity</label>
            <select name="gender" value={form.gender} onChange={handleChange}
              required className="cg-input">
              <option value="" disabled>Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-binary">Non-binary</option>
            </select>
          </div>
          <div>
            <label className="cg-label">Geographic Node</label>
            <select name="country" value={form.country} onChange={handleChange}
              required className="cg-input">
              <option value="" disabled>Select Country</option>
              <option value="India">India</option>
              <option value="USA">USA</option>
              <option value="UK">UK</option>
              <option value="Germany">Germany</option>
              <option value="Singapore">Singapore</option>
              <option value="Australia">Australia</option>
              <option value="Canada">Canada</option>
              <option value="UAE">UAE</option>
            </select>
          </div>
          <div>
            <label className="cg-label">Employment Protocol</label>
            <select name="employment_type" value={form.employment_type} onChange={handleChange}
              required className="cg-input">
              <option value="" disabled>Select Type</option>
              <option value="Salaried">Salaried</option>
              <option value="Self-Employed">Self-Employed</option>
              <option value="Freelancer">Freelancer</option>
              <option value="Business Owner">Business Owner</option>
              <option value="Government">Government</option>
              <option value="Retired">Retired</option>
              <option value="Student">Student</option>
            </select>
          </div>
          <div>
            <label className="cg-label">Experience (Years)</label>
            <input name="employment_years" type="number" value={form.employment_years}
              onChange={handleChange} required className="cg-input" placeholder="5" />
          </div>
          <div>
            <label className="cg-label">Annual Yield (INR)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400 font-bold">₹</span>
              <input name="annual_income" type="number" value={form.annual_income}
                onChange={handleChange} required className="cg-input" style={{ paddingLeft: '32px' }} placeholder="50000" />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="cg-label">KYC Verification Proxy</label>
            <div className="relative">
              <select name="kyc_verified" value={form.kyc_verified} onChange={handleChange}
                className="cg-input" style={{ borderColor: 'rgba(16,185,129,0.2)', color: '#10b981' }}>
                <option value="Yes">Pre-Verified (Auto-Pass)</option>
                <option value="No">Manual Verification Required</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <ShieldCheck size={18} className="text-emerald-500 opacity-50" />
              </div>
            </div>
          </div>

          <div className="md:col-span-2 mt-4">
            <button type="submit" disabled={loading}
              className="cg-btn-primary w-full" style={{ fontSize: '18px', padding: '16px 28px' }}>
              {loading ? (
                <><Loader2 className="animate-spin" size={24} /> Provisioning ID...</>
              ) : (
                <><Fingerprint size={24} /> Register Identity</>
              )}
            </button>
            <p className="text-center text-xs text-gray-500 font-semibold tracking-wider uppercase mt-6">
              Already a member of the protocol?{" "}
              <Link to="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors ml-2">
                Authorize Access
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}