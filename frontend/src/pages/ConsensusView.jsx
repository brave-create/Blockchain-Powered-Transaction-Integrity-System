import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Cpu, CheckCircle, Shield, Zap, Hash, Users, Activity } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function ConsensusView() {
  const { token, user, isAdminView } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user && !isAdminView) navigate("/dashboard");
    fetchData();
  }, [user, isAdminView]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/admin/consensus-simulation`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setData(json);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const stepIcon = (step) => {
    if (step <= 2) return <Zap size={16} className="text-cyan-400" />;
    if (step <= 4) return <Shield size={16} className="text-amber-400" />;
    return <CheckCircle size={16} className="text-emerald-400" />;
  };

  return (
    <div className="min-h-screen bg-transparent px-4 md:px-10 pt-28 pb-12 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto relative z-10">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2">Consensus Mechanism</h1>
          <p className="text-emerald-400 text-sm font-medium">Proof-of-Stake simulation and block finality visualization</p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="chart-card p-16 flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Simulating consensus...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="chart-card p-10 text-center">
            <Cpu size={36} className="text-rose-400 mx-auto mb-4 opacity-50" />
            <p className="text-rose-400 font-medium">Failed to load consensus data</p>
            <p className="text-gray-600 text-sm mt-1">{error}</p>
            <button onClick={fetchData} className="mt-6 px-5 py-2 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl text-sm font-semibold hover:bg-cyan-500/20 transition">
              Retry
            </button>
          </div>
        )}

        {/* Data */}
        {!loading && !error && data && (
          <>
            {/* Network Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <div className="kpi-card">
                <p className="kpi-title">MECHANISM</p>
                <h3 className="text-lg font-bold text-cyan-400">{data.mechanism}</h3>
              </div>
              <div className="kpi-card">
                <p className="kpi-title">NETWORK</p>
                <h3 className="text-lg font-bold text-white">{data.network}</h3>
              </div>
              <div className="kpi-card">
                <p className="kpi-title">TOTAL STAKED</p>
                <h3 className="text-lg font-bold text-amber-400">{data.networkStats?.totalStaked}</h3>
              </div>
              <div className="kpi-card">
                <p className="kpi-title">BLOCK TIME</p>
                <h3 className="text-lg font-bold text-emerald-400">{data.networkStats?.avgBlockTime}</h3>
              </div>
            </div>

            {/* Current Block */}
            <div className="chart-card p-6 md:p-8 mb-8">
              <h3 className="text-lg font-bold text-white tracking-tight mb-6 flex items-center gap-3">
                <Hash size={20} className="text-cyan-400" /> Current Block
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2">Block Number</p>
                  <p className="text-2xl font-bold text-white font-mono">#{data.currentBlock?.number}</p>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2">Transactions</p>
                  <p className="text-2xl font-bold text-cyan-400 font-mono">{data.currentBlock?.txCount}</p>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-4 text-center">
                  <p className="text-[10px] font-semibold tracking-wider uppercase text-gray-500 mb-2">Gas Used</p>
                  <p className="text-2xl font-bold text-amber-400 font-mono">{(data.currentBlock?.gasUsed || 0).toLocaleString()}</p>
                </div>
              </div>
              <div className="bg-black/40 border border-white/5 rounded-xl p-4">
                <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Block Hash</p>
                <p className="text-xs font-mono text-cyan-400/80 break-all font-semibold">{data.currentBlock?.hash}</p>
              </div>
            </div>

            {/* Validators */}
            <div className="chart-card p-6 md:p-8 mb-8">
              <h3 className="text-lg font-bold text-white tracking-tight mb-6 flex items-center gap-3">
                <Users size={20} className="text-cyan-400" /> Validator Nodes
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {data.validators?.map((v, i) => (
                  <div key={i} className={`bg-black/30 border rounded-xl p-5 text-center transition-all ${v.selected ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5'}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 ${v.selected ? 'bg-emerald-500/20' : 'bg-white/5'}`}>
                      <Shield size={18} className={v.selected ? 'text-emerald-400' : 'text-gray-500'} />
                    </div>
                    <p className="text-white font-bold">{v.id}</p>
                    <p className="text-xs text-gray-500 font-medium mt-1">{v.stake}</p>
                    <div className="flex items-center justify-center gap-2 mt-3">
                      <div className={`w-2 h-2 rounded-full ${v.selected ? 'bg-emerald-400' : 'bg-gray-600'}`} />
                      <span className={`text-xs font-semibold ${v.selected ? 'text-emerald-400' : 'text-gray-500'}`}>
                        {v.selected ? 'SELECTED' : 'STANDBY'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">Rep: {v.reputation}/100</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Consensus Steps */}
            <div className="chart-card p-6 md:p-8">
              <h3 className="text-lg font-bold text-white tracking-tight mb-6 flex items-center gap-3">
                <Activity size={20} className="text-cyan-400" /> Consensus Pipeline
              </h3>
              <div className="space-y-3">
                {data.consensusSteps?.map((s, i) => (
                  <div key={i} className="flex items-start gap-4 bg-black/30 border border-white/5 rounded-xl p-4 hover:bg-white/[0.02] transition-colors">
                    <div className="mt-0.5 shrink-0">{stepIcon(s.step)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-white font-semibold text-sm">{s.name}</p>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                          {s.status}
                        </span>
                      </div>
                      <p className="text-gray-500 text-xs font-medium mt-1">{s.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
