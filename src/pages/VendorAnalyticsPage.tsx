import React, { useState, useEffect } from "react";
import { kpiAPI, KPISummary } from "../api/apiClient";
import KPICard from "../components/KPICard";
import { Users, AlertTriangle, FileText, TrendingUp, DollarSign, BrainCircuit, Loader2 } from "lucide-react";

const VendorAnalyticsPage: React.FC = () => {
  const [vendors, setVendors] = useState<{ id: string; name: string }[]>([]);
  const [vendorId, setVendorId] = useState<string>("");
  const [periodStart, setPeriodStart] = useState<string>("");
  const [periodEnd, setPeriodEnd] = useState<string>("");
  const [summary, setSummary] = useState<KPISummary | null>(null);
  const [aiReasoning, setAiReasoning] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    setPeriodEnd(end.toISOString().slice(0, 10));
    setPeriodStart(start.toISOString().slice(0, 10));

    kpiAPI.vendors().then(setVendors).catch(() => setVendors([]));
  }, []);

  useEffect(() => {
    if (vendorId && periodStart && periodEnd) {
      fetchAnalytics();
    } else {
      setSummary(null);
      setAiReasoning("");
    }
  }, [vendorId, periodStart, periodEnd]);

  const fetchAnalytics = async () => {
    setLoading(true);
    setAiLoading(true);
    
    try {
      const snap = await kpiAPI.summary({ vendor_id: vendorId, period_start: periodStart, period_end: periodEnd });
      setSummary(snap);
    } catch (err) {
      console.error(err);
      setSummary(null);
    } finally {
      setLoading(false);
    }

    try {
      const aiRes = await kpiAPI.vendorAiAnalysis({ vendor_id: vendorId, period_start: periodStart, period_end: periodEnd });
      setAiReasoning(aiRes.reasoning);
    } catch (err) {
      console.error(err);
      setAiReasoning("Failed to load AI reasoning.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Users className="w-6 h-6 text-brand-600" /> Vendor Analytics
        </h1>
        <p className="text-gray-600 mt-1">
          Deep dive into specific vendor performance, risk profiles, and AI-powered reasoning.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Select Vendor</label>
            <select
              value={vendorId}
              onChange={(e) => setVendorId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="">-- Choose a vendor --</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Period Start</label>
            <input
              type="date"
              value={periodStart}
              onChange={(e) => setPeriodStart(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Period End</label>
            <input
              type="date"
              value={periodEnd}
              onChange={(e) => setPeriodEnd(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
        </div>
      </div>

      {!vendorId ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 flex flex-col items-center justify-center text-center shadow-sm">
          <Users className="w-12 h-12 text-gray-300 mb-4" />
          <h2 className="text-lg font-semibold text-gray-700">No Vendor Selected</h2>
          <p className="text-gray-500 text-sm mt-1">Please select a vendor from the dropdown above to view analytics.</p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: KPIs */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-lg font-bold text-gray-800">Key Performance Indicators</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <KPICard
                title="Total Vendor Spend"
                value={`$${summary?.total_actual_spend?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0.00"}`}
                icon={<DollarSign className="w-4 h-4" />}
                subtitle={`${summary?.record_count || 0} transactions`}
              />
              <KPICard
                title="Maverick Spend"
                value={`${summary?.avg_maverick_spend_pct?.toFixed(2) || "0.00"}`}
                unit="%"
                icon={<AlertTriangle className="w-4 h-4" />}
                riskLevel={(summary?.avg_maverick_spend_pct || 0) > 10 ? "high" : (summary?.avg_maverick_spend_pct || 0) > 5 ? "medium" : "low"}
                goodWhen="down"
              />
              <KPICard
                title="Overdue AP Amount"
                value={`$${summary?.total_overdue_ap_amount?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0.00"}`}
                icon={<FileText className="w-4 h-4" />}
                subtitle={`${summary?.total_overdue_ap_count || 0} overdue invoices`}
                riskLevel={(summary?.total_overdue_ap_amount || 0) > 10000 ? "high" : (summary?.total_overdue_ap_amount || 0) > 0 ? "medium" : "low"}
              />
              <KPICard
                title="Price Variance (PPV)"
                value={`$${summary?.total_ppv_amount?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0.00"}`}
                icon={<TrendingUp className="w-4 h-4" />}
                goodWhen="down"
                riskLevel={(summary?.total_ppv_amount || 0) > 0 ? "medium" : "low"}
              />
            </div>
            
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                <h3 className="text-md font-semibold text-gray-800 mb-4 border-b border-gray-100 pb-2">Spend vs Budget</h3>
                <div className="flex flex-col md:flex-row gap-6 items-center">
                    <div className="flex-1 w-full">
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">Actual Spend</span>
                            <span className="font-semibold text-gray-900">${summary?.total_actual_spend?.toLocaleString() || 0}</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3 mb-4 overflow-hidden">
                            <div className="bg-brand-500 h-3 rounded-full" style={{ width: `${Math.min(((summary?.total_actual_spend || 0) / Math.max((summary?.total_budget_spend || 1), 1)) * 100, 100)}%` }}></div>
                        </div>
                        
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">Budget</span>
                            <span className="font-semibold text-gray-900">${summary?.total_budget_spend?.toLocaleString() || 0}</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                            <div className="bg-gray-400 h-3 rounded-full" style={{ width: `100%` }}></div>
                        </div>
                    </div>
                </div>
            </div>
          </div>

          {/* Right Column: AI Reasoning */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-brand-900 to-brand-800 rounded-xl shadow-lg overflow-hidden border border-brand-700 h-full flex flex-col">
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <BrainCircuit className="w-5 h-5 text-brand-300" />
                  AI Reasoning
                </h2>
                {aiLoading && <Loader2 className="w-4 h-4 text-brand-300 animate-spin" />}
              </div>
              
              <div className="p-5 flex-1 overflow-y-auto">
                {aiLoading ? (
                  <div className="flex flex-col items-center justify-center h-full text-brand-200/60 space-y-3">
                    <BrainCircuit className="w-10 h-10 animate-pulse" />
                    <p className="text-sm font-medium animate-pulse">Analyzing vendor insights...</p>
                  </div>
                ) : (
                  <div className="prose prose-sm prose-invert max-w-none">
                    <div className="text-brand-50 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                      {aiReasoning || "No insights available."}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorAnalyticsPage;
