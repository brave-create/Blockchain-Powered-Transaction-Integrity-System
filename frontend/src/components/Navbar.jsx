import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SecurityPanel from "./SecurityPanel";
import {
  LayoutDashboard, ShieldAlert, Droplets, ArrowRightLeft,
  ShieldCheck, LogOut, Menu, X, Cpu, GitBranch, FileText, PlusCircle,
  Lock, Unlock
} from "lucide-react";

export default function Navbar() {
  const {
    user, logout, isAdminView, adminUnlocked,
    verifyAdminCode, lockAdmin
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showSecurityPanel, setShowSecurityPanel] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMobileOpen(false);
  };

  const closeMobile = () => setMobileOpen(false);
  const isActive = (path) => location.pathname === path;

  const handleAdminToggle = () => {
    if (adminUnlocked) {
      // Already unlocked → lock it (switch to user view)
      lockAdmin();
      navigate("/dashboard");
    } else {
      // Locked → show security panel
      setShowSecurityPanel(true);
    }
  };

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 bg-[#050a1f]/80 backdrop-blur-xl border-b border-white/5">

        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

          {/* ===== LEFT: LOGO ===== */}
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-3" onClick={closeMobile}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-cyan-500/10 border border-cyan-500/20">
              <ShieldCheck size={18} className="text-cyan-400" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-white font-semibold">ChainGuard</span>
              <span className="text-xs text-gray-500">{isAdminView ? "ADMIN PANEL" : "USER PANEL"}</span>
            </div>
          </Link>

          {/* ===== CENTER: NAV LINKS ===== */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              {/* Everyone sees these */}
              <NavLink to="/dashboard" label="Dashboard" icon={<LayoutDashboard size={16} />} active={isActive("/dashboard")} />
              <NavLink to="/apply" label="Apply" icon={<PlusCircle size={16} />} active={isActive("/apply")} />
              <NavLink to="/history" label="History" icon={<FileText size={16} />} active={isActive("/history")} />

              {/* Admin pages — only visible when unlocked */}
              {isAdminView && (
                <>
                  <div className="w-px h-5 bg-white/10 mx-1" />
                  <NavLink to="/admin/fraud" label="Fraud" icon={<ShieldAlert size={16} />} active={isActive("/admin/fraud")} />
                  <NavLink to="/admin/liquidity" label="Liquidity" icon={<Droplets size={16} />} active={isActive("/admin/liquidity")} />
                  <NavLink to="/admin/exchange" label="Exchange" icon={<ArrowRightLeft size={16} />} active={isActive("/admin/exchange")} />
                  <NavLink to="/admin/consensus" label="Consensus" icon={<Cpu size={16} />} active={isActive("/admin/consensus")} />
                  <NavLink to="/admin/cross-chain" label="Bridge" icon={<GitBranch size={16} />} active={isActive("/admin/cross-chain")} />
                </>
              )}
            </div>
          )}

          {/* ===== RIGHT SIDE ===== */}
          <div className="flex items-center gap-2">

            {user ? (
              <>
                {/* Admin Toggle — visible to all users, requires security code to unlock */}
                {user && (
                  <button
                    onClick={handleAdminToggle}
                    className={`hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                      adminUnlocked
                        ? "bg-cyan-500/10 border-cyan-500/20 hover:bg-cyan-500/15"
                        : "bg-white/5 border-white/10 hover:bg-white/10"
                    }`}
                    title={adminUnlocked ? "Lock admin access" : "Unlock admin access"}
                  >
                    {adminUnlocked ? (
                      <Unlock size={16} className="text-cyan-400" />
                    ) : (
                      <Lock size={16} className="text-gray-400" />
                    )}
                    <span className={`text-xs font-bold ${adminUnlocked ? "text-cyan-400" : "text-gray-400"}`}>
                      {adminUnlocked ? "Admin" : "Locked"}
                    </span>
                  </button>
                )}

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg hover:bg-white/5 transition text-gray-400 hover:text-white"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-400 hover:text-white text-sm font-medium">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-cyan-400 text-black px-4 py-2 rounded-lg text-sm font-semibold hover:bg-cyan-300 transition"
                >
                  Get Started
                </Link>
              </>
            )}

            {/* Mobile Toggle */}
            {user && (
              <button
                className="md:hidden p-2"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            )}
          </div>
        </div>

        {/* ===== MOBILE MENU ===== */}
        {mobileOpen && user && (
          <div className="md:hidden px-6 pb-6 pt-4 space-y-1 bg-[#050a1f]/95 backdrop-blur-xl border-t border-white/5">

            {/* Admin Toggle (mobile) */}
            {user && (
              <button
                onClick={() => {
                  handleAdminToggle();
                  if (adminUnlocked) closeMobile();
                }}
                className={`w-full flex items-center justify-center gap-3 py-3 rounded-xl border mb-3 transition-all ${
                  adminUnlocked
                    ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                    : "bg-white/5 border-white/10 text-gray-400"
                }`}
              >
                {adminUnlocked ? <Unlock size={18} /> : <Lock size={18} />}
                <span className="text-sm font-bold">
                  {adminUnlocked ? "Admin — Tap to Lock" : "🔒 Unlock Admin"}
                </span>
              </button>
            )}

            <MobileLink to="/dashboard" label="Dashboard" onClick={closeMobile} />
            <MobileLink to="/apply" label="Apply for Loan" onClick={closeMobile} />
            <MobileLink to="/history" label="Loan History" onClick={closeMobile} />

            {isAdminView && (
              <>
                <div className="border-t border-white/5 my-3" />
                <p className="text-[10px] text-gray-600 font-semibold uppercase tracking-wider px-3 mb-2">Admin Tools</p>
                <MobileLink to="/admin/fraud" label="Fraud Detection" onClick={closeMobile} />
                <MobileLink to="/admin/liquidity" label="Liquidity Analysis" onClick={closeMobile} />
                <MobileLink to="/admin/exchange" label="Exchange Rates" onClick={closeMobile} />
                <MobileLink to="/admin/consensus" label="Consensus" onClick={closeMobile} />
                <MobileLink to="/admin/cross-chain" label="Cross-Chain Bridge" onClick={closeMobile} />
              </>
            )}

            <button
              onClick={handleLogout}
              className="w-full mt-3 py-2 bg-rose-500/10 text-rose-400 rounded-lg font-semibold text-sm"
            >
              Logout
            </button>
          </div>
        )}
      </nav>

      {/* ===== SECURITY PANEL MODAL ===== */}
      {showSecurityPanel && (
        <SecurityPanel
          onVerify={verifyAdminCode}
          onClose={() => setShowSecurityPanel(false)}
        />
      )}
    </>
  );
}

/* ===== NAV LINK ===== */
function NavLink({ to, icon, label, active }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
        active
          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
          : "text-gray-400 hover:text-white hover:bg-white/5"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}

/* ===== MOBILE LINK ===== */
function MobileLink({ to, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="block py-3 px-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium text-sm"
    >
      {label}
    </Link>
  );
}