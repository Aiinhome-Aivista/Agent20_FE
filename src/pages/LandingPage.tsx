import React from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  ChevronRight,
  Cpu,
  Database,
  Sparkles,
  Bot,
  Layers,
  ArrowRight,
  CheckCircle,
  ShoppingCart,
  AlertTriangle,
  BarChart3,
  Shield,
} from "lucide-react";

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans overflow-x-hidden selection:bg-brand-600 selection:text-white">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-100/40 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-indigo-50/50 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-[450px] h-[450px] bg-emerald-50/40 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-slate-200/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-600/20 ring-1 ring-brand-500/10">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-xl tracking-tight bg-gradient-to-r from-brand-800 to-slate-900 bg-clip-text text-transparent">
              PPNA
            </div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
              Procurement Agent
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-slate-600 hover:text-brand-700 font-medium transition"
          >
            Documentation
          </a>
          <Link
            to="/dashboard"
            className="group flex items-center gap-1.5 bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold px-4 py-2 rounded-xl transition shadow-lg shadow-brand-600/10 hover:shadow-brand-500/20"
          >
            Go to Platform
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs text-brand-600 mb-6 font-semibold shadow-sm animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-brand-500" />
          Powered by LangGraph & Mistral LLM · PwC Reference Architecture
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-5xl mx-auto mb-6 leading-[1.15] text-slate-900">
          Autonomous Spend Narratives for{" "}
          <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-brand-700 bg-clip-text text-transparent">
            Procurement Excellence
          </span>
        </h1>
        <p className="text-slate-600 text-lg md:text-xl max-w-3xl mx-auto mb-10 leading-relaxed">
          Ingest procurement KPI data, auto-compute spend vs budget, savings attainment, vendor
          concentration (HHI), overdue AP aging, and price variance — then generate CPO-ready
          narratives using a guardrailed multi-agent AI framework.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
          <div className="flex flex-wrap justify-center gap-3 text-sm text-slate-600">
            <span className="px-3 py-1 bg-white border border-slate-200 rounded-full">~70–80% reporting effort reduction</span>
            <span className="px-3 py-1 bg-white border border-slate-200 rounded-full">≥99.5% numeric grounding pass rate</span>
            <span className="px-3 py-1 bg-white border border-slate-200 rounded-full">≤15 min weekly report generation</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            to="/dashboard"
            className="w-full sm:w-auto group flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-base font-semibold px-8 py-4 rounded-xl shadow-xl shadow-brand-600/10 transition transform hover:-translate-y-0.5 duration-200"
          >
            Launch Platform
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
          </Link>
          <Link
            to="/upload"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-base font-semibold px-8 py-4 rounded-xl shadow-sm transition"
          >
            Upload Sample CSV
          </Link>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12 text-left">
          <div className="p-7 rounded-2xl bg-white border border-slate-200/80 hover:border-brand-500/30 transition hover:shadow-xl hover:shadow-slate-200/50 group">
            <div className="w-11 h-11 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center mb-5 group-hover:bg-brand-100 transition shadow-sm">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold mb-2 text-slate-800">Spend Intelligence</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Upload procurement data. Auto-compute spend vs budget, maverick spend %, and
              savings attainment across categories, BUs, and vendors.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-500/30 transition hover:shadow-xl hover:shadow-slate-200/50 group">
            <div className="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-5 group-hover:bg-indigo-100 transition shadow-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold mb-2 text-slate-800">Multi-Agent Narrative</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              8-agent LangGraph pipeline: Orchestrator → Data Ingestion → KPI Computation →
              Driver Analysis → Risk & Anomaly → Narrative → Assembly → Chatbot.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-white border border-slate-200/80 hover:border-amber-500/30 transition hover:shadow-xl hover:shadow-slate-200/50 group">
            <div className="w-11 h-11 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-5 group-hover:bg-amber-100 transition shadow-sm">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold mb-2 text-slate-800">Risk Surfacing</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Early-warning detection for vendor concentration (HHI), overdue AP aging buckets,
              PPV outliers, and maverick spend spikes using statistical + ML methods.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-white border border-slate-200/80 hover:border-emerald-500/30 transition hover:shadow-xl hover:shadow-slate-200/50 group">
            <div className="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-5 group-hover:bg-emerald-100 transition shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold mb-2 text-slate-800">Conversational Q&A</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Ask the report. RAG-powered chatbot answers follow-up questions on published
              narratives and underlying KPI data — scoped to procurement scope only.
            </p>
          </div>
        </div>
      </section>

      {/* KPI Showcase */}
      <section className="relative z-10 bg-white py-20 border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">
              Every Procurement KPI. One Narrative.
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              The agent computes and explains all key procurement performance dimensions in a single,
              CPO-ready Word/PDF report.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: "Total Spend vs Budget", icon: BarChart3, color: "brand" },
              { label: "Savings Realized vs Target", icon: TrendingUp, color: "emerald" },
              { label: "HHI Vendor Concentration", icon: Shield, color: "amber" },
              { label: "Overdue AP Aging", icon: AlertTriangle, color: "red" },
              { label: "Price Purchase Variance", icon: TrendingUp, color: "indigo" },
              { label: "Maverick Spend %", icon: ShoppingCart, color: "purple" },
            ].map((kpi, i) => {
              const Icon = kpi.icon;
              const colorMap: Record<string, string> = {
                brand: "bg-brand-50 text-brand-600 border-brand-200/50",
                emerald: "bg-emerald-50 text-emerald-600 border-emerald-200/50",
                amber: "bg-amber-50 text-amber-600 border-amber-200/50",
                red: "bg-red-50 text-red-600 border-red-200/50",
                indigo: "bg-indigo-50 text-indigo-600 border-indigo-200/50",
                purple: "bg-purple-50 text-purple-600 border-purple-200/50",
              };
              return (
                <div
                  key={i}
                  className={`p-5 rounded-xl border ${colorMap[kpi.color]} flex flex-col items-center text-center gap-3`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs font-semibold leading-tight">{kpi.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section className="relative z-10 border-t border-slate-200/60 bg-slate-50/50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">
              Enterprise-Grade AI Architecture
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Built for data integrity, SOX-readiness, and production reliability.
              Every narrative figure is auditable and traceable to source data.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              {[
                {
                  icon: CheckCircle,
                  color: "brand",
                  title: "Numeric Grounding Guardrails",
                  desc: "Zero hallucinations. Every reported figure is post-generation verified against the procurement_kpis table. Ungrounded numbers are flagged and logged.",
                },
                {
                  icon: CheckCircle,
                  color: "indigo",
                  title: "Hybrid RAG Chatbot",
                  desc: "BM25 + dense vector retrieval over published narratives via ChromaDB. Answers scoped strictly to procurement performance data.",
                },
                {
                  icon: CheckCircle,
                  color: "emerald",
                  title: "Human-in-the-Loop Approval",
                  desc: "CPO / Category Lead reviews the generated narrative before distribution. Full audit trail of approvals stored in MySQL for SOX readiness.",
                },
                {
                  icon: Shield,
                  color: "amber",
                  title: "Role-Based Access Control",
                  desc: "CPO, Category Lead, FP&A Analyst, Procurement Admin, Supervisor — each with tailored page access and action permissions.",
                },
              ].map((item, i) => {
                const Icon = item.icon;
                const colorMap: Record<string, string> = {
                  brand: "bg-brand-50 text-brand-600",
                  indigo: "bg-indigo-50 text-indigo-600",
                  emerald: "bg-emerald-50 text-emerald-600",
                  amber: "bg-amber-50 text-amber-600",
                };
                return (
                  <div key={i} className="flex gap-4">
                    <div className={`w-6 h-6 ${colorMap[item.color]} rounded-full flex items-center justify-center flex-shrink-0 mt-1`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-slate-800">{item.title}</h4>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pipeline Visualization */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 relative overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 w-24 h-24 bg-brand-100/10 rounded-full blur-2xl" />
              <h4 className="font-semibold text-slate-700 mb-6 flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-600" />
                8-Agent PPNA Pipeline
              </h4>
              <div className="space-y-3">
                {[
                  { name: "orchestrator", label: "Orchestrator Agent", status: "COMPLETE", color: "emerald" },
                  { name: "data_ingestion", label: "Data Ingestion Agent", status: "COMPLETE", color: "emerald" },
                  { name: "kpi_computation", label: "KPI Computation Agent", status: "COMPLETE", color: "emerald" },
                  { name: "driver_analysis", label: "Driver Analysis Agent", status: "PROCESSING", color: "brand", pulse: true },
                  { name: "risk_anomaly", label: "Risk & Anomaly Agent", status: "PENDING", color: "slate" },
                  { name: "narrative_gen", label: "Narrative Generator Agent", status: "PENDING", color: "slate" },
                  { name: "report_assembly", label: "Report Assembly Agent", status: "PENDING", color: "slate" },
                  { name: "chatbot", label: "Chatbot Agent (RAG)", status: "STANDBY", color: "indigo" },
                ].map((node, i) => {
                  const statusColors: Record<string, string> = {
                    emerald: "bg-emerald-50 text-emerald-700",
                    brand: "bg-brand-50 text-brand-700",
                    slate: "bg-slate-100 text-slate-500",
                    indigo: "bg-indigo-50 text-indigo-700",
                  };
                  const borderColors: Record<string, string> = {
                    emerald: "border-emerald-200",
                    brand: "border-brand-500/30",
                    slate: "border-slate-200/80 opacity-60",
                    indigo: "border-indigo-200",
                  };
                  return (
                    <div key={i} className={`flex items-center justify-between p-2.5 rounded-lg bg-white border ${borderColors[node.color]}`}>
                      <div className="flex items-center gap-2.5">
                        <Database className={`w-3.5 h-3.5 ${node.pulse ? "text-brand-600 animate-pulse" : "text-slate-400"}`} />
                        <span className="text-xs font-mono text-slate-700">{node.label}</span>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${statusColors[node.color]}`}>
                        {node.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/60 py-12 text-center text-slate-500 text-sm bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <p>© {new Date().getFullYear()} PPNA — Procurement Performance Narrative Agent. Built on PwC Reference Architecture.</p>
          <p className="mt-2 text-xs text-slate-400">
            LangGraph · FastAPI · ChromaDB · Mistral LLM · React · TailwindCSS
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
