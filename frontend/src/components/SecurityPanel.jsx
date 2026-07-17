import { useState } from "react";
import { ShieldCheck, Lock, AlertTriangle, Loader2, X, KeyRound, Eye, EyeOff } from "lucide-react";

export default function SecurityPanel({ onVerify, onClose }) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim()) {
      setError("Please enter the security code");
      return;
    }

    setLoading(true);
    setError("");

    const result = await onVerify(code.trim());

    if (result.success) {
      onClose();
    } else {
      setError(result.message || "Invalid security code");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">

      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md mx-4 animate-fade-in-down">
        <div className="chart-card p-8 border border-amber-500/20 shadow-2xl shadow-amber-500/5">

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/5 text-gray-500 hover:text-white transition"
          >
            <X size={18} />
          </button>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-amber-500/20">
              <ShieldCheck size={32} className="text-amber-400" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight mb-2">
              Admin Security Check
            </h2>
            <p className="text-gray-500 text-sm font-medium max-w-xs mx-auto">
              Enter the admin security code to unlock administrative features.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl mb-6 text-sm font-semibold flex items-center gap-3">
              <AlertTriangle size={16} />
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <label className="cg-label">Security Code</label>
            <div className="relative mb-6">
              <KeyRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type={showPassword ? "text" : "password"}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter admin security code..."
                className="cg-input w-full"
                style={{ paddingLeft: "48px", paddingRight: "48px" }}
                autoFocus
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-amber-400 transition-colors focus:outline-none"
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-3 bg-amber-500 text-black hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><Loader2 size={18} className="animate-spin" /> Verifying...</>
              ) : (
                <><Lock size={18} /> Unlock Admin Access</>
              )}
            </button>
          </form>

          {/* Footer hint */}
          <p className="text-center text-gray-600 text-xs mt-6 font-medium">
            Contact your system administrator if you don't have the code.
          </p>
        </div>
      </div>
    </div>
  );
}
