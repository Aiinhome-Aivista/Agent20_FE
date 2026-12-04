import React, { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Upload,
  FileText,
  History,
  MessageSquare,
  TrendingUp,
  LogOut,
  User as UserIcon,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Users,
} from "lucide-react";
import DashboardPage from "./pages/DashboardPage";
import UploadPage from "./pages/UploadPage";
import ReportGeneratePage from "./pages/ReportGeneratePage";
import ReportsHistoryPage from "./pages/ReportsHistoryPage";
import ChatbotPage from "./pages/ChatbotPage";
import VendorAnalyticsPage from "./pages/VendorAnalyticsPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import { UserSession } from "./api/apiClient";

const allNavItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/vendor-analytics", label: "Vendor Analytics", icon: Users },
  { to: "/upload", label: "Upload Data", icon: Upload },
  { to: "/generate", label: "Generate Report", icon: FileText },
  { to: "/history", label: "Reports History", icon: History },
  { to: "/chat", label: "AI Chatbot", icon: MessageSquare },
];

// PPNA role-based access per spec §3.3
const roleAccess: Record<string, string[]> = {
  cpo:               ["/dashboard", "/vendor-analytics", "/upload", "/generate", "/history", "/chat"],
  category_lead:     ["/dashboard", "/vendor-analytics", "/upload", "/generate", "/history", "/chat"],
  fp_and_a:          ["/dashboard", "/vendor-analytics", "/history", "/chat"],
  procurement_admin: ["/dashboard", "/vendor-analytics", "/upload", "/generate", "/history", "/chat"],
  supervisor:        ["/dashboard", "/vendor-analytics", "/chat"],
  // Legacy role backward compat
  excellence_lead:   ["/dashboard", "/vendor-analytics", "/upload", "/generate", "/history", "/chat"],
  manager:           ["/dashboard", "/vendor-analytics", "/upload", "/history"],
  director:          ["/dashboard", "/vendor-analytics", "/history"],
  leadership:        ["/dashboard", "/vendor-analytics", "/generate", "/history"],
};

const ROLE_LABELS: Record<string, string> = {
  cpo: "Chief Procurement Officer",
  category_lead: "Category Manager",
  fp_and_a: "FP&A Analyst",
  procurement_admin: "Procurement Admin",
  supervisor: "Procurement Supervisor",
  excellence_lead: "Operational Excellence Lead",
  manager: "Plant Manager",
  director: "Operations Director",
  leadership: "Executive VP",
};

const App: React.FC = () => {
  const [session, setSession] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem("mpna_user_session");
    return saved ? JSON.parse(saved) : null;
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLoginSuccess = (newSession: UserSession) => {
    localStorage.setItem("mpna_user_session", JSON.stringify(newSession));
    setSession(newSession);
  };

  const handleLogout = () => {
    localStorage.removeItem("mpna_user_session");
    setSession(null);
  };

  const getAllowedNavItems = (role: string) => {
    const allowed = roleAccess[role] || [];
    return allNavItems.filter((i) => allowed.includes(i.to));
  };

  const isAllowed = (path: string, role: string) => {
    const allowed = roleAccess[role] || [];
    return allowed.includes(path);
  };

  const navItems = session ? getAllowedNavItems(session.role) : [];
  const roleLabel = session ? (ROLE_LABELS[session.role] || session.role.replace(/_/g, " ")) : "";

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route 
          path="/login" 
          element={
            session ? <Navigate to="/dashboard" replace /> : <LoginPage onLoginSuccess={handleLoginSuccess} />
          } 
        />

        {/* Platform Pages (Protected, with sidebar) */}
        <Route
          path="/*"
          element={
            !session ? (
              <Navigate to="/login" replace state={{ from: window.location.pathname }} />
            ) : (
            <div className="min-h-screen bg-gray-50 flex">
              {/* Sidebar */}
              <aside
                className={`${
                  sidebarCollapsed ? "w-20" : "w-64"
                } h-screen sticky top-0 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col justify-between transition-all duration-300`}
              >
                <div className="flex flex-col flex-1 min-h-0">
                  {/* Logo */}
                  <div
                    className={`py-4 border-b border-gray-200 flex items-center justify-between ${
                      sidebarCollapsed ? "px-3 justify-center flex-col gap-3" : "px-5 gap-2"
                    }`}
                  >
                    <NavLink to="/" className="flex items-center gap-2">
                      <div className="w-9 h-9 bg-brand-600 rounded-md flex items-center justify-center flex-shrink-0 shadow-sm">
                        <TrendingUp className="w-5 h-5 text-white" />
                      </div>
                      {!sidebarCollapsed && (
                        <div>
                          <div className="font-bold text-gray-800 leading-tight">PPNA</div>
                          <div className="text-[10px] text-gray-500 uppercase tracking-wide">
                            Procurement Agent
                          </div>
                        </div>
                      )}
                    </NavLink>
                    <button
                      onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                      className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-brand-600 transition"
                      title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                    >
                      {sidebarCollapsed ? (
                        <PanelLeftOpen className="w-5 h-5" />
                      ) : (
                        <PanelLeftClose className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {/* Nav */}
                  <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          className={({ isActive }) =>
                            `flex items-center rounded-md text-sm transition ${
                              sidebarCollapsed ? "justify-center p-2.5" : "px-3 py-2 gap-3"
                            } ${
                              isActive
                                ? "bg-brand-600 text-white"
                                : "text-gray-700 hover:bg-gray-100"
                            }`
                          }
                          title={sidebarCollapsed ? item.label : undefined}
                        >
                          <Icon className="w-4 h-4 flex-shrink-0" />
                          {!sidebarCollapsed && <span>{item.label}</span>}
                        </NavLink>
                      );
                    })}
                  </nav>
                </div>

                {/* Sidebar Footer */}
                <div
                  className={`border-t border-gray-200 p-3 bg-slate-50/50 flex-shrink-0 flex flex-col ${
                    sidebarCollapsed ? "items-center gap-3" : ""
                  }`}
                >
                  {/* Role badge */}
                  {!sidebarCollapsed && (
                    <div className="flex items-center gap-1.5 mb-2 px-1">
                      <ShieldCheck className="w-3 h-3 text-brand-500 flex-shrink-0" />
                      <span className="text-[9px] text-brand-600 font-bold uppercase tracking-wider truncate">
                        {roleLabel}
                      </span>
                    </div>
                  )}
                  <div
                    className={`flex items-center gap-3 ${
                      sidebarCollapsed ? "justify-center" : "mb-3"
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 flex-shrink-0">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    {!sidebarCollapsed && (
                      <div className="overflow-hidden">
                        <div className="text-xs font-bold text-gray-800 truncate">
                          {session.full_name || session.username}
                        </div>
                        <div className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider">
                          {session.username}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleLogout}
                    className={`flex items-center justify-center text-red-600 hover:bg-red-50 transition border border-transparent hover:border-red-100 ${
                      sidebarCollapsed
                        ? "p-2 rounded-full"
                        : "w-full gap-2 px-3 py-2 rounded-md text-xs font-semibold"
                    }`}
                    title={sidebarCollapsed ? "Log Out" : undefined}
                  >
                    <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
                    {!sidebarCollapsed && <span>Log Out</span>}
                  </button>
                </div>
              </aside>

              {/* Main Content */}
              <main className="flex-1 p-6 overflow-x-hidden">
                <Routes>
                  <Route
                    path="/dashboard"
                    element={
                      isAllowed("/dashboard", session.role) ? (
                        <DashboardPage />
                      ) : (
                        <Navigate to="/" replace />
                      )
                    }
                  />
                  <Route
                    path="/vendor-analytics"
                    element={
                      isAllowed("/vendor-analytics", session.role) ? (
                        <VendorAnalyticsPage />
                      ) : (
                        <Navigate to="/dashboard" replace />
                      )
                    }
                  />
                  <Route
                    path="/upload"
                    element={
                      isAllowed("/upload", session.role) ? (
                        <UploadPage />
                      ) : (
                        <Navigate to="/dashboard" replace />
                      )
                    }
                  />
                  <Route
                    path="/generate"
                    element={
                      isAllowed("/generate", session.role) ? (
                        <ReportGeneratePage />
                      ) : (
                        <Navigate to="/dashboard" replace />
                      )
                    }
                  />
                  <Route
                    path="/history"
                    element={
                      isAllowed("/history", session.role) ? (
                        <ReportsHistoryPage />
                      ) : (
                        <Navigate to="/dashboard" replace />
                      )
                    }
                  />
                  <Route
                    path="/chat"
                    element={
                      isAllowed("/chat", session.role) ? (
                        <ChatbotPage />
                      ) : (
                        <Navigate to="/dashboard" replace />
                      )
                    }
                  />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </main>
            </div>
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
