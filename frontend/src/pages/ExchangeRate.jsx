import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  Minus, TrendingUp, TrendingDown, ArrowRightLeft
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function ExchangeRate() {
  const { token, user, isAdminView } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [activePair, setActivePair] = useState(null);

  useEffect(() => {
    if (user && !isAdminView) navigate("/dashboard");
    fetchData();
  }, [user, isAdminView]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/admin/exchange-rates`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setData(json);
      // Auto-select first pair if available
      const pairs = json?.pairs ? Object.keys(json.pairs) : [];
      if (pairs.length > 0) setActivePair(pairs[0]);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const pairs = data?.pairs ? Object.keys(data.pairs) : [];
  const current = activePair && data?.pairs ? data.pairs[activePair] : null;

  const TrendIcon = current
    ? (current.trendDir === "up" ? TrendingUp : current.trendDir === "down" ? TrendingDown : Minus)
    : Minus;

  const trendColor = current
    ? (current.trendDir === "up" ? "text-emerald-400" : current.trendDir === "down" ? "text-rose-400" : "text-amber-400")
    : "text-gray-400";

  return (
    <div className="min-h-screen bg-transparent px-4 md:px-10 pt-28 pb-12 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto relative z-10">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2">Exchange Rates</h1>
          <p className="text-emerald-400 text-sm font-medium">AI-powered exchange rate predictions and volatility analysis</p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="chart-card p-16 flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Fetching exchange rate data...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="chart-card p-10 text-center">
            <ArrowRightLeft size={36} className="text-rose-400 mx-auto mb-4 opacity-50" />
            <p className="text-rose-400 font-medium">Failed to load exchange rates</p>
            <p className="text-gray-600 text-sm mt-1">{error}</p>
            <button onClick={fetchData} className="mt-6 px-5 py-2 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl text-sm font-semibold hover:bg-cyan-500/20 transition">
              Retry
            </button>
          </div>
        )}

        {/* No Data State */}
        {!loading && !error && pairs.length === 0 && (
          <div className="chart-card p-16 flex flex-col items-center justify-center text-center">
            <ArrowRightLeft size={48} className="text-gray-600 mx-auto mb-6" />
            <p className="text-gray-400 text-lg font-medium">No exchange rate data available</p>
            <p className="text-gray-600 text-sm mt-2 max-w-sm">
              Exchange rate data and predictions will appear here once the system connects to live market feeds.
            </p>
          </div>
        )}

        {/* Data Available */}
        {!loading && !error && pairs.length > 0 && (
          <>
            {/* Currency Pair Tabs */}
            <div className="flex flex-wrap gap-3 mb-8">
              {pairs.map((pair) => (
                <button
                  key={pair}
                  onClick={() => setActivePair(pair)}
                  className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all border ${
                    activePair === pair
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                      : 'bg-white/[0.02] text-gray-400 border-white/5 hover:bg-white/5 hover:text-white'
                  }`}
                  style={{ cursor: 'pointer' }}
                >
                  {pair}
                </button>
              ))}
            </div>

            {current && (
              <>
                {/* 3 KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
                  <div className="kpi-card">
                    <p className="kpi-title">CURRENT RATE</p>
                    <h3 className="kpi-value">{current.rate}</h3>
                  </div>
                  <div className="kpi-card">
                    <p className="kpi-title">VOLATILITY INDEX</p>
                    <div className="flex items-center gap-3">
                      <h3 className="kpi-value">{current.volatility}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        current.volLevel === 'Low' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10' :
                        current.volLevel === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/10' :
                        'bg-rose-500/10 text-rose-400 border-rose-500/10'
                      }`}>
                        {current.volLevel}
                      </span>
                    </div>
                  </div>
                  <div className="kpi-card">
                    <p className="kpi-title">TREND DIRECTION</p>
                    <div className="flex items-center gap-3">
                      <TrendIcon size={22} className={trendColor} />
                      <h3 className={`text-3xl font-bold tracking-tight ${trendColor}`}>{current.trend}</h3>
                    </div>
                  </div>
                </div>

                {/* Historical vs Predicted Chart */}
                {current.history && current.history.length > 0 && (
                  <div className="chart-card p-6 md:p-8">
                    <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <h3 className="text-lg font-bold text-white tracking-tight">Historical vs Predicted &mdash; {activePair}</h3>
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-0.5 bg-cyan-400"></div>
                          <span className="text-xs text-gray-400 font-medium">Actual</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-0.5 bg-amber-400" style={{ borderTop: '2px dashed #f59e0b', height: 0 }}></div>
                          <span className="text-xs text-gray-400 font-medium">Predicted</span>
                        </div>
                      </div>
                    </div>
                    <div className="h-[400px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={current.history}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                          <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} dx={-10} />
                          <Tooltip contentStyle={{ backgroundColor: 'rgba(5, 10, 31, 0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                          <Line type="monotone" dataKey="actual" stroke="#22d3ee" strokeWidth={2.5} dot={{ fill: '#22d3ee', r: 3 }} name="Actual" />
                          <Line type="monotone" dataKey="predicted" stroke="#f59e0b" strokeWidth={2.5} strokeDasharray="8 4" dot={{ fill: '#f59e0b', r: 3 }} name="Predicted" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}

      </div>
    </div>
  );
}
