import React, { useEffect, useState } from "react";
import { Sparkles, Loader2, CheckCircle, AlertCircle, Database, Cpu, Shield, FileText, Package } from "lucide-react";
import ReportViewer from "../components/ReportViewer";
import { kpiAPI, reportAPI, Report } from "../api/apiClient";

const PIPELINE_STEPS = [
  { icon: Cpu, label: "Orchestrator Agent", desc: "Planning agent execution & run scope" },
  { icon: Database, label: "Data Ingestion Agent", desc: "Validating procurement KPI rows" },
  { icon: Package, label: "KPI Computation Agent", desc: "Deterministic spend/savings/HHI/PPV math" },
  { icon: Cpu, label: "Driver Analysis Agent", desc: "Ranking spend drivers by category & vendor" },
  { icon: Shield, label: "Risk & Anomaly Agent", desc: "Threshold + ML detection (Isolation Forest)" },
  { icon: Sparkles, label: "Narrative Generator Agent", desc: "LLM with numeric grounding guardrail" },
  { icon: FileText, label: "Report Assembly Agent", desc: "Generating DOCX + PDF deliverables" },
];

const ReportGeneratePage: React.FC = () => {
  const [categories, setCategories] = useState<string[]>([]);
  const [vendors, setVendors] = useState<{ id: string; name: string }[]>([]);
  const [plantId, setPlantId] = useState<string>("");
  const [vendorId, setVendorId] = useState<string>("");
  const [periodStart, setPeriodStart] = useState<string>("");
  const [periodEnd, setPeriodEnd] = useState<string>("");
  const [periodType, setPeriodType] = useState<string>("monthly");
  const [title, setTitle] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string>("");
  const [activeStep, setActiveStep] = useState(-1);

  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    setPeriodEnd(end.toISOString().slice(0, 10));
    setPeriodStart(start.toISOString().slice(0, 10));
    kpiAPI.categories().then(setCategories).catch(() => setCategories([]));
    kpiAPI.vendors().then(setVendors).catch(() => setVendors([]));
  }, []);

  // Animate pipeline steps during loading
  useEffect(() => {
    if (!loading) {
      setActiveStep(-1);
      return;
    }
    let step = 0;
    setActiveStep(0);
    const interval = setInterval(() => {
      step++;
      if (step < PIPELINE_STEPS.length) {
        setActiveStep(step);
      }
    }, 2200);
    return () => clearInterval(interval);
  }, [loading]);

  const handleGenerate = async () => {
    setError("");
    setReport(null);
    if (!periodStart || !periodEnd) {
      setError("Period start and end are required");
      return;
    }
    setLoading(true);
    try {
      const res = await reportAPI.generate({
        plant_id: plantId || undefined,
        vendor_id: vendorId || undefined,
        period_start: periodStart,
        period_end: periodEnd,
        period_type: periodType,
        title: title || `Procurement Performance Report — ${periodStart} to ${periodEnd}${plantId ? ` [${plantId}]` : ""}${vendorId ? ` (Single Vendor)` : ""}`,
      });
      setReport(res);
    } catch (err: any) {
      setError(err?.response?.data?.detail || err.message || "Report generation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!report) return;
    const approver = prompt("Enter approver name (e.g. Chief Procurement Officer):", "Chief Procurement Officer");
    if (!approver) return;
    try {
      await reportAPI.approve(report.id, approver);
      const updated = await reportAPI.get(report.id);
      setReport(updated);
    } catch (err: any) {
      alert("Approval failed: " + (err?.response?.data?.detail || err.message));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Generate Procurement Performance Report</h1>
        <p className="text-gray-600 mt-1">
          Run the 7-agent PPNA pipeline to analyze procurement KPIs and produce a CPO-ready narrative.
        </p>
      </div>

      {/* Config Form */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Spend Category <span className="text-gray-400 font-normal">(optional — leave blank for All)</span>
            </label>
            <select
              id="report-category-select"
              value={plantId}
              onChange={(e) => setPlantId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Select Vendor <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <select
              value={vendorId}
              onChange={(e) => setVendorId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="">All Vendors</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Report Cadence</label>
            <select
              value={periodType}
              onChange={(e) => setPeriodType(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Period Start</label>
            <input
              type="date"
              value={periodStart}
              onChange={(e) => setPeriodStart(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Period End</label>
            <input
              type="date"
              value={periodEnd}
              onChange={(e) => setPeriodEnd(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Report Title <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Monthly Procurement Performance Review — October 2025"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            id="generate-report-btn"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition font-semibold shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running PPNA pipeline…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Report
              </>
            )}
          </button>
          {!loading && (
            <p className="text-xs text-gray-500">
              Typical runtime: 30–90 seconds depending on data volume
            </p>
          )}
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 p-3 text-sm text-red-700 rounded-lg">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Pipeline Progress */}
      {loading && (
        <div className="bg-white border border-brand-200/60 rounded-xl p-5 shadow-sm">
          <p className="font-semibold text-brand-700 mb-4 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            PPNA Multi-Agent Pipeline Running…
          </p>
          <div className="space-y-2">
            {PIPELINE_STEPS.map((step, i) => {
              const Icon = step.icon;
              const isDone = i < activeStep;
              const isActive = i === activeStep;
              return (
                <div
                  key={i}
                  className={`flex items-center gap-3 p-2.5 rounded-lg transition-all ${
                    isActive
                      ? "bg-brand-50 border border-brand-200"
                      : isDone
                      ? "bg-emerald-50/50 border border-emerald-100"
                      : "opacity-40"
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isDone ? "bg-emerald-100 text-emerald-600" : isActive ? "bg-brand-100 text-brand-600" : "bg-gray-100 text-gray-400"
                  }`}>
                    {isDone ? <CheckCircle className="w-3.5 h-3.5" /> : <Icon className={`w-3.5 h-3.5 ${isActive ? "animate-pulse" : ""}`} />}
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-gray-700">{step.label}</span>
                    <span className="text-xs text-gray-500 ml-2">{step.desc}</span>
                  </div>
                  <span className={`ml-auto text-[10px] font-bold uppercase px-2 py-0.5 rounded font-mono ${
                    isDone ? "bg-emerald-100 text-emerald-700" : isActive ? "bg-brand-100 text-brand-700" : "bg-gray-100 text-gray-400"
                  }`}>
                    {isDone ? "DONE" : isActive ? "RUNNING" : "QUEUED"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {report && <ReportViewer report={report} onApprove={handleApprove} />}
    </div>
  );
};

export default ReportGeneratePage;
