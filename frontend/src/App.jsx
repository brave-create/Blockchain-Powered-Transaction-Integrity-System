import { Routes, Route } from "react-router-dom";
import Landing          from "./pages/Landing";
import Register         from "./pages/Register";
import Login            from "./pages/Login";
import Dashboard        from "./pages/Dashboard";
import LoanApplication  from "./pages/LoanApplication";
import Decision         from "./pages/Decision";
import LoanHistory      from "./pages/LoanHistory";
import FraudDetection   from "./pages/FraudDetection";
import LiquidityRisk    from "./pages/LiquidityRisk";
import ExchangeRate     from "./pages/ExchangeRate";
import ConsensusView    from "./pages/ConsensusView";
import CrossChainBridge from "./pages/CrossChainBridge";
import Navbar           from "./components/Navbar";
import ProtectedRoute   from "./components/ProtectedRoute";

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-6">
        <Routes>
          <Route path="/"        element={<Landing />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login"   element={<Login />} />
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/apply" element={
            <ProtectedRoute><LoanApplication /></ProtectedRoute>
          } />
          <Route path="/decision" element={
            <ProtectedRoute><Decision /></ProtectedRoute>
          } />
          <Route path="/history" element={
            <ProtectedRoute><LoanHistory /></ProtectedRoute>
          } />
          <Route path="/admin/fraud" element={
            <ProtectedRoute><FraudDetection /></ProtectedRoute>
          } />
          <Route path="/admin/liquidity" element={
            <ProtectedRoute><LiquidityRisk /></ProtectedRoute>
          } />
          <Route path="/admin/exchange" element={
            <ProtectedRoute><ExchangeRate /></ProtectedRoute>
          } />
          <Route path="/admin/consensus" element={
            <ProtectedRoute><ConsensusView /></ProtectedRoute>
          } />
          <Route path="/admin/cross-chain" element={
            <ProtectedRoute><CrossChainBridge /></ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  );
}