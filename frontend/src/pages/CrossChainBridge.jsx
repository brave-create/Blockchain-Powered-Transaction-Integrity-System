import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { GitBranch, CheckCircle, ArrowRight, Shield, Zap, Link as LinkIcon, Loader2 } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

const CHAINS = ["Polygon", "Arbitrum", "Optimism", "BSC", "Avalanche"];

export default function CrossChainBridge() {
  const { token, user, isAdminView } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [selectedChain, setSelectedChain] = useState("Polygon");
  const [bridging, setBridging] = useState(false);

  useEffect(() => {
    if (user && !isAdminView) navigate("/dashboard");
  }, [user, isAdminView]);

  const executeBridge = async () => {
    setBridging(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/admin/cross-chain-bridge`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ targetChain: selectedChain }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setData(json);
    } catch (e) {
      setError(e.message);
    } finally {
      setBridging(false);
    }
  };

  const stepColor = (step) => {
    if (step <= 2) return "text-cyan-400";
    if (step <= 4) return "text-amber-400";
    return "text-emerald-400";
  };

  return (
    <div className="min-h-screen bg-transparent px-4 md:px-10 pt-28 pb-12 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto relative z-10">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2">Cross-Chain Bridge</h1>
          <p className="text-emerald-400 text-sm font-medium">Interoperability relay between Ethereum and Layer-2 networks</p>
        </div>

        {/* Bridge Controls */}
        <div className="chart-card p-6 md:p-8 mb-8">
          <h3 className="text-lg font-bold text-white tracking-tight mb-6 flex items-center gap-3">
            <GitBranch size={20} className="text-cyan-400" /> Bridge Configuration
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            {/* Source */}
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-3">Source Chain</p>
              <div className="bg-black/40 border border-white/10 rounded-xl p-4 text-center">
                <div className="w-10 h-10 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <LinkIcon size={18} className="text-cyan-400" />
                </div>
                <p className="text-white font-bold">Ethereum</p>
                <p className="text-xs text-gray-500 font-medium">Ganache Local (ID: 1337)</p>
              </div>
            </div>

            {/* Arrow */}
            <div className="flex items-center justify-center">
              <div className="hidden md:flex items-center gap-2">
                <div className="w-16 h-0.5 bg-gradient-to-r from-cyan-400 to-amber-400"></div>
                <ArrowRight size={20} className="text-amber-400" />
                <div className="w-16 h-0.5 bg-gradient-to-r from-amber-400 to-emerald-400"></div>
              </div>
            </div>

            {/* Target */}
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-3">Target Chain</p>
              <select
                value={selectedChain}
                onChange={(e) => setSelectedChain(e.target.value)}
                className="cg-input w-full bg-[#050a1f] text-white border border-white/10"
              >
                {CHAINS.map(chain => (
                  <option key={chain} value={chain} className="bg-[#050a1f] text-white py-2">{chain}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-8 flex justify-center">
            <button
              onClick={executeBridge}
              disabled={bridging}
              className="cg-btn-primary px-8 py-3"
              style={{ fontSize: "15px" }}
            >
              {bridging ? (
                <><Loader2 className="animate-spin" size={20} /> Bridging...</>
              ) : (
                <><GitBranch size={20} /> Execute Cross-Chain Relay</>
              )}
            </button>
          </div>

          {error && (
            <div className="mt-6 bg-rose-500/10 border border-rose-500/20 text-rose-400 px-5 py-3 rounded-xl text-sm font-semibold text-center">
              {error}
            </div>
          )}
        </div>

        {/* Bridge Result */}
        {data && (
          <>
            {/* Bridge Summary */}
            <div className="chart-card p-6 md:p-8 mb-8">
              <h3 className="text-lg font-bold text-white tracking-tight mb-6 flex items-center gap-3">
                <CheckCircle size={20} className="text-emerald-400" /> Bridge Result
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2">Status</p>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {data.bridge?.status}
                  </span>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2">Protocol</p>
                  <p className="text-sm font-bold text-cyan-400">{data.bridge?.bridgeProtocol}</p>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2">Gas Cost</p>
                  <p className="text-sm font-bold text-amber-400">{data.bridge?.gasCost}</p>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2">Duration</p>
                  <p className="text-sm font-bold text-white">{data.bridge?.totalDuration}</p>
                </div>
              </div>

              {/* Hashes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-black/40 border border-cyan-500/10 rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Source Hash (Ethereum)</p>
                  <p className="text-[10px] font-mono text-cyan-400/80 break-all font-semibold">{data.bridge?.sourceHash}</p>
                </div>
                <div className="bg-black/40 border border-emerald-500/10 rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Destination Hash ({data.bridge?.targetChain})</p>
                  <p className="text-[10px] font-mono text-emerald-400/80 break-all font-semibold">{data.bridge?.destinationHash}</p>
                </div>
              </div>
            </div>

            {/* Relay Steps */}
            <div className="chart-card p-6 md:p-8 mb-8">
              <h3 className="text-lg font-bold text-white tracking-tight mb-6 flex items-center gap-3">
                <Zap size={20} className="text-cyan-400" /> Relay Pipeline
              </h3>
              <div className="space-y-3">
                {data.relaySteps?.map((s, i) => (
                  <div key={i} className="flex items-start gap-4 bg-black/30 border border-white/5 rounded-xl p-4 hover:bg-white/[0.02] transition-colors">
                    <div className="mt-0.5 shrink-0">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                        s.step <= 2 ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' :
                        s.step <= 4 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                        'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      }`}>
                        {s.step}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <p className={`font-semibold text-sm ${stepColor(s.step)}`}>{s.action}</p>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-gray-500 font-mono">{s.duration}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {s.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Verification */}
            <div className="chart-card p-6 md:p-8">
              <h3 className="text-lg font-bold text-white tracking-tight mb-6 flex items-center gap-3">
                <Shield size={20} className="text-amber-400" /> Cryptographic Verification
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-black/30 border border-white/5 rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Merkle Root</p>
                  <p className="text-[10px] font-mono text-amber-400/70 break-all font-semibold">{data.verification?.merkleRoot}</p>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Block Height</p>
                  <p className="text-lg font-bold text-white font-mono">{data.verification?.blockHeight?.toLocaleString()}</p>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Validator Signatures</p>
                  <p className="text-lg font-bold text-emerald-400">
                    {data.verification?.validatorSignatures} / {data.verification?.requiredSignatures} required
                  </p>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Available Chains</p>
                  <div className="flex flex-wrap gap-2 justify-center mt-2">
                    {data.availableChains?.map((c, i) => (
                      <span key={i} className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-gray-400 border border-white/5">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Empty State */}
        {!loading && !data && !error && (
          <div className="chart-card p-16 flex flex-col items-center justify-center text-center">
            <GitBranch size={48} className="text-gray-600 mx-auto mb-6" />
            <p className="text-gray-400 text-lg font-medium">No bridge transaction yet</p>
            <p className="text-gray-600 text-sm mt-2 max-w-sm">
              Select a target chain above and execute a cross-chain relay to see the interoperability pipeline in action.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
