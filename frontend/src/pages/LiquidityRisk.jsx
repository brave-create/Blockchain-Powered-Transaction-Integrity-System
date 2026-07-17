import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  TrendingUp, TrendingDown, Minus, Activity
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

// Score Gauge - semicircular with 0 and 100 labels
function ScoreGauge({ score }) {
  const clamped = Math.max(0, Math.min(100, score ?? 0));
  const color =
    clamped >= 75 ? "#10b981" :
    clamped >= 50 ? "#f59e0b" :
    clamped >= 25 ? "#f97316" : "#ef4444";

  const cx = 150, cy = 140, r = 100;
  const circumference = Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;

  // Needle angle
  const needleAngle = Math.PI - (clamped / 100) * Math.PI;
  const needleLen = 85;
  const nx = cx + needleLen * Math.cos(needleAngle);
  const ny = cy - needleLen * Math.sin(needleAngle);

  return (
    <div className="flex flex-col items-center">
      <svg width="300" height="190" viewBox="0 0 300 190">
        {/* Background arc */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="20" strokeLinecap="round"
        />
        {/* Score arc */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.2, 0.8, 0.2, 1), stroke 0.5s ease" }}
        />
        {/* Needle */}
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={color} strokeWidth="3" strokeLinecap="round" />
        <circle cx={cx} cy={cy} r="6" fill={color} />
        {/* Labels */}
        <text x={cx - r - 5} y={cy + 20} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="12" fontWeight="700">0</text>
        <text x={cx + r + 5} y={cy + 20} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="12" fontWeight="700">100</text>
      </svg>
      <div className="text-center -mt-2">
        <span className="text-5xl font-bold text-white">{Math.round(clamped)}</span>
        <span className="text-xl text-gray-500 font-medium">/100</span>
      </div>
    </div>
  );
}

export default function LiquidityRisk() {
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
      const res = await fetch(`${API}/api/admin/liquidity-risk`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }
      const json = await res.json();
      setData(json);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const ml = data?.ml || null;
  const score = ml?.liquidityScore ?? null;
  const trendData = data?.trendData || [];
  const factors = data?.factors || [];

  const impactColor = (impact) => {
    if (impact === "Positive") return "text-emerald-400";
    if (impact === "Negative") return "text-rose-400";
    return "text-amber-400";
  };

  const impactIcon = (impact) => {
    if (impact === "Positive") return TrendingUp;
    if (impact === "Negative") return TrendingDown;
    return Minus;
  };

  return (
    <div className="min-h-screen bg-transparent px-4 md:px-10 pt-28 pb-12 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto relative z-10">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-2">Liquidity Analysis</h1>
          <p className="text-emerald-400 text-sm font-medium">Real-time liquidity health monitoring and predictions</p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="chart-card p-16 flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Fetching liquidity data...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="chart-card p-10 text-center">
            <Activity size={36} className="text-rose-400 mx-auto mb-4 opacity-50" />
            <p className="text-rose-400 font-medium">Failed to load liquidity data</p>
            <p className="text-gray-600 text-sm mt-1">{error}</p>
            <button onClick={fetchData} className="mt-6 px-5 py-2 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl text-sm font-semibold hover:bg-cyan-500/20 transition">
              Retry
            </button>
          </div>
        )}

        {/* No Data State */}
        {!loading && !error && score === null && (
          <div className="chart-card p-16 flex flex-col items-center justify-center text-center">
            <Activity size={48} className="text-gray-600 mx-auto mb-6" />
            <p className="text-gray-400 text-lg font-medium">No liquidity data available</p>
            <p className="text-gray-600 text-sm mt-2 max-w-sm">
              Liquidity scores and trends will appear here once loan transactions are processed.
            </p>
          </div>
        )}

        {/* Data Available */}
        {!loading && !error && score !== null && (
          <>
            {/* Liquidity Score Gauge - Full Width */}
            <div className="chart-card p-10 mb-8 flex flex-col items-center justify-center text-center">
              <p className="text-gray-500 text-xs font-semibold mb-6 uppercase tracking-wider">LIQUIDITY SCORE</p>
              <ScoreGauge score={score} />
              <div className={`mt-6 px-5 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-wider ${score > 70 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                {score > 70 ? 'Healthy' : 'Moderate Stress'}
              </div>
            </div>

            {/* Score Trend */}
            {trendData.length > 0 && (
              <div className="chart-card p-6 md:p-8 mb-8">
                <h3 className="text-lg font-bold text-white tracking-tight mb-8">Score Trend (30 Days)</h3>
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={true} />
                      <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} dx={-10} domain={[60, 90]} />
                      <Tooltip contentStyle={{ backgroundColor: 'rgba(5, 10, 31, 0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                      <Line type="monotone" dataKey="value" stroke="#22d3ee" strokeWidth={2.5} dot={{ fill: '#22d3ee', r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Key Contributing Factors */}
            {factors.length > 0 && (
              <div className="chart-card p-6 md:p-8">
                <h3 className="text-lg font-bold text-white tracking-tight mb-6">Key Contributing Factors</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {factors.map((f, i) => {
                    const IconComp = impactIcon(f.impact);
                    return (
                      <div key={i} className="kpi-card flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <IconComp size={18} className={impactColor(f.impact)} />
                          <div>
                            <p className="text-white font-medium text-sm">{f.name}</p>
                            <p className={`text-xs font-medium ${impactColor(f.impact)}`}>{f.impact}</p>
                          </div>
                        </div>
                        <span className={`text-base font-bold font-mono ${impactColor(f.impact)}`}>{f.value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
