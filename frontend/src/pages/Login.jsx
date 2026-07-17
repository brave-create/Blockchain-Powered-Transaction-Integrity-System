import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, Lock, Mail, AlertTriangle, KeyRound, Loader2, LogIn, ChevronLeft } from "lucide-react";

export default function Login() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const [form, setForm]         = useState({ email: "", password: "" });
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [mfaStep, setMfaStep]   = useState(false);
  const [mfaToken, setMfaToken] = useState("");
  const [mfaCode, setMfaCode]   = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (mfaStep) {
        const res = await axios.post("http://localhost:5001/api/auth/verify-mfa", {
          mfa_token: mfaToken,
          token: mfaCode,
          setup_mode: false
        });
        login(res.data.user, res.data.token);
        navigate("/dashboard");
      } else {
        const res = await axios.post("http://localhost:5001/api/auth/login", form);
        if (res.data.requires_mfa) {
          setMfaToken(res.data.mfa_token);
          setMfaStep(true);
        } else {
          login(res.data.user, res.data.token);
          navigate("/dashboard");
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-transparent px-4 py-12 relative overflow-hidden">
      
      {/* Background depth */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="chart-card p-8 sm:p-10 w-full max-w-md relative z-10 animate-fade-in-down">
        
        <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-8 text-xs font-semibold uppercase tracking-wider">
          <ChevronLeft size={14} /> Back to home
        </Link>

        <div className="mb-6">
          <div className="w-14 h-14 bg-cyan-500/10 rounded-xl flex items-center justify-center mb-5">
            <Lock className="text-cyan-400" size={28} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Security Access</h2>
          <p className="text-gray-500 font-medium text-sm">
            Authenticate to manage your blockchain assets.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm font-semibold flex items-center gap-3">
            <AlertTriangle size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {!mfaStep ? (
            <>
              <div>
                <label className="cg-label">Email Protocol</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="cg-input"
                    style={{ paddingLeft: '44px' }}
                    placeholder="you@chainloan.ai"
                  />
                </div>
              </div>

              <div>
                <label className="cg-label">Security Phrase</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type={showPass ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="cg-input"
                    style={{ paddingLeft: '44px', paddingRight: '44px' }}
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
            </>
          ) : (
            <div className="animate-fade-in-down">
              <label className="cg-label">2FA Auth Token</label>
              <div className="relative">
                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" size={20} />
                <input
                  type="text"
                  name="mfaCode"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  required
                  className="cg-input"
                  style={{ 
                    paddingLeft: '44px', 
                    textAlign: 'center', 
                    letterSpacing: '0.3em', 
                    fontFamily: 'monospace', 
                    fontSize: '24px', 
                    fontWeight: '700',
                    borderColor: 'rgba(34,211,238,0.3)',
                    color: '#22d3ee'
                  }}
                  placeholder="000000"
                  maxLength="6"
                  autoComplete="off"
                />
              </div>
              <p className="text-center text-xs text-gray-500 font-semibold tracking-wider uppercase mt-3">Verification required</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="cg-btn-primary w-full mt-2"
            style={{ fontSize: '16px' }}
          >
            {loading ? (
              <><Loader2 className="animate-spin" size={22} /> Authenticating...</>
            ) : mfaStep ? (
              <><KeyRound size={22} /> Verify Identity</>
            ) : (
              <><LogIn size={22} /> Authorize Login</>
            )}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-white/5 text-center">
          <p className="text-gray-500 text-xs font-semibold tracking-wider uppercase">
            New to ChainGuard?{" "}
            <Link to="/register" className="text-cyan-400 hover:text-cyan-300 transition-colors ml-2">
              Create Secure ID
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}