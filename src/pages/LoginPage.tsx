import React, { useState } from "react";
import { TrendingUp, Lock, User as UserIcon, AlertCircle, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { authAPI, UserSession } from "../api/apiClient";

interface LoginPageProps {
  onLoginSuccess: (session: UserSession) => void;
}

const DEMO_CREDS = [
  { label: "CPO", username: "cpo", password: "cpo123", role: "Full Access + Approvals" },
  { label: "Category Lead", username: "category_lead", password: "lead123", role: "Upload & Generate" },
  { label: "FP&A Analyst", username: "fp_analyst", password: "analyst123", role: "Dashboard & Chat" },
  { label: "Admin", username: "admin", password: "admin123", role: "Full Access" },
  { label: "Supervisor", username: "supervisor", password: "supervisor123", role: "Dashboard & Chat" },
];

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const session = await authAPI.login(username, password);
      onLoginSuccess(session);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (uname: string, pass: string) => {
    setUsername(uname);
    setPassword(pass);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-brand-600 selection:text-white">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-100/40 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-100/40 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl flex gap-6 items-start">

        {/* Demo Credentials Panel */}
        <div className="hidden lg:flex flex-col w-72 flex-shrink-0">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-4 h-4 text-brand-600" />
              <span className="text-sm font-bold text-slate-700">Demo Credentials</span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Click any persona to auto-fill credentials:
            </p>
            <div className="space-y-2">
              {DEMO_CREDS.map((cred) => (
                <button
                  key={cred.username}
                  onClick={() => quickFill(cred.username, cred.password)}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/50 transition group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-brand-700">
                      {cred.label}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 group-hover:text-brand-500">
                      {cred.username}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{cred.role}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Login Card */}
        <div className="flex-1 bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden">
          <div className="p-8 md:p-10">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-600/10">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-xl tracking-tight text-slate-800">PPNA</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
                  Procurement Performance Agent
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back</h2>
            <p className="text-slate-500 text-sm mb-6">
              Sign in with your PPNA persona credentials to access the procurement intelligence platform.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Username
                </label>
                <div className="relative">
                  <input
                    id="ppna-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. cpo"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition text-sm text-slate-800"
                  />
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="ppna-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition text-sm text-slate-800"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 text-xs bg-red-50 text-red-600 border border-red-100 rounded-xl">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                id="ppna-login-btn"
                type="submit"
                disabled={loading}
                className="w-full bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2.5 rounded-xl transition shadow-lg shadow-brand-600/10 hover:shadow-brand-500/20 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
              >
                {loading ? "Authenticating..." : "Sign In to PPNA"}
              </button>
            </form>

            {/* Mobile demo creds */}
            <div className="lg:hidden mt-6 pt-5 border-t border-slate-100">
              <p className="text-xs text-slate-500 mb-3 font-medium">Demo accounts:</p>
              <div className="flex flex-wrap gap-2">
                {DEMO_CREDS.map((cred) => (
                  <button
                    key={cred.username}
                    onClick={() => quickFill(cred.username, cred.password)}
                    className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-brand-100 hover:text-brand-700 text-slate-600 transition font-mono"
                  >
                    {cred.username}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
