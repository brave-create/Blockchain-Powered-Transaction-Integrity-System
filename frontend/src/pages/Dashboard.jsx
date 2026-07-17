import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import {
  ShieldAlert, Activity, DollarSign,
  ShieldCheck, ArrowUpRight, Droplets
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

/* ================= KPI CARD (no fake trends) ================= */
const KPICard = ({ title, value, icon: Icon }) => (
  <div className="kpi-card flex justify-between items-start">
    <div>
      <p className="kpi-title">{title}</p>
      <h3 className="kpi-value">{value}</h3>
    </div>
    <div className="p-3 bg-white/5 rounded-xl">
      <Icon className="text-cyan-400" size={22} />
    </div>
  </div>
);

/* ================= DASHBOARD ================= */
export default function Dashboard() {
  const { user, token, isAdminView } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [riskData, setRiskData] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, [user, isAdminView]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/admin/dashboard-stats?adminView=${isAdminView ? 'true' : 'false'}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setStats(json.stats || null);
        setTrendData(json.trendData || []);
        setRiskData(json.riskData || []);
      }
    } catch (e) {
      // silently fail — no data shown until transactions exist
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm font-medium">Loading dashboard...</p>
      </div>
    );
  }

  const hasData = stats !== null;

  return (
    <div className="px-6 md:px-10 max-w-7xl mx-auto pt-28 pb-16">

      {/* ===== HEADER ===== */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold">
          Welcome, <span className="text-gradient">{user?.name || "User"}</span>
        </h1>
        <p className="text-emerald-400 mt-2 text-sm font-medium">
          Node Status: Active &amp; Secured
        </p>
      </div>

      {/* ===== KPI GRID — only real data, no trends ===== */}
      {hasData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard title="TOTAL LOANS" value={stats.totalLoans ?? "—"} icon={DollarSign} />
          <KPICard title="DEFAULT RATE" value={stats.defaultRate ? `${stats.defaultRate}%` : "—"} icon={Activity} />
          <KPICard title="LIQUIDITY SCORE" value={stats.liquidityScore ? `${stats.liquidityScore}/100` : "—"} icon={Droplets} />
          <KPICard title="FRAUD ALERTS" value={stats.fraudAlerts ?? "—"} icon={ShieldAlert} />
        </div>
      ) : (
        <div className="chart-card p-12 text-center">
          <ShieldCheck size={40} className="text-cyan-400 mx-auto mb-4 opacity-40" />
          <p className="text-gray-400 text-lg font-medium">No transaction data yet</p>
          <p className="text-gray-600 text-sm mt-2 max-w-md mx-auto">
            KPI metrics, charts, and analytics will appear here once you submit your first loan application.
          </p>
          <Link to="/apply" className="cg-btn-primary mt-8 inline-flex" style={{ padding: '12px 28px', fontSize: '15px' }}>
            Apply for a Loan →
          </Link>
        </div>
      )}

      {/* ===== CHARTS — only from real DB data ===== */}
      {(trendData.length > 0 || riskData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-12">

          {/* LINE CHART */}
          {trendData.length > 0 && (
            <div className="lg:col-span-2 chart-card p-8">
              <h3 className="text-lg font-semibold mb-6">Loan Trends</h3>
              <div className="h-[300px]">
                <ResponsiveContainer>
                  <LineChart data={trendData}>
                    <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                    <YAxis stroke="#6b7280" fontSize={12} />
                    <Tooltip
                      contentStyle={{ background: 'rgba(5, 10, 31, 0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="val" stroke="#22d3ee" strokeWidth={2.5} dot={{ fill: '#22d3ee', r: 4 }} name="Applications" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* PIE CHART */}
          {riskData.length > 0 && (
            <div className="chart-card p-8 flex flex-col justify-between">
              <h3 className="text-lg font-semibold mb-2">Risk Distribution</h3>
              <p className="text-xs text-gray-500 mb-4">Portfolio risk breakdown across active loans</p>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskData}
                      innerRadius={68}
                      outerRadius={98}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="#030712"
                      strokeWidth={3}
                    >
                      {riskData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} style={{ filter: `drop-shadow(0px 4px 12px ${entry.fill}40)` }} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'rgba(5, 10, 31, 0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value, entry) => <span className="text-sm font-semibold text-gray-200 ml-1.5">{value}: {entry.payload.value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== ACTION CARDS ===== */}
      <div className="mt-12">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
          <ArrowUpRight size={18} className="text-cyan-400" />
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="chart-card p-8">
            <h3 className="text-lg font-semibold mb-3">Apply for Loan</h3>
            <p className="text-gray-500 mb-6 text-sm">
              Submit a loan application for instant AI-powered risk assessment with blockchain verification.
            </p>
            <Link to="/apply" className="cg-btn-primary" style={{ padding: '10px 24px', fontSize: '14px' }}>
              Start Application →
            </Link>
          </div>

          <div className="chart-card p-8">
            <h3 className="text-lg font-semibold mb-3">View Audit Trail</h3>
            <p className="text-gray-500 mb-6 text-sm">
              Access your blockchain-verified loan history and immutable transaction records.
            </p>
            <Link to="/history" className="cg-btn-secondary" style={{ padding: '10px 24px', fontSize: '14px' }}>
              View Ledger →
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}