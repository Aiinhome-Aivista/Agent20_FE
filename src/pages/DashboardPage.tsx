import React, { useEffect, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  DollarSign,
  ShoppingCart,
  Package,
  Shield,
  RefreshCw,
  BarChart3,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import KPICard from "../components/KPICard";
import { kpiAPI, KPISummary, KPIRecord } from "../api/apiClient";

const COLORS = ["#1F3A68", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const DashboardPage: React.FC = () => {
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [periodStart, setPeriodStart] = useState<string>("");
  const [periodEnd, setPeriodEnd] = useState<string>("");
  const [summary, setSummary] = useState<KPISummary | null>(null);
  const [records, setRecords] = useState<KPIRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [variance, setVariance] = useState<any>(null);

  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    setPeriodEnd(end.toISOString().slice(0, 10));
    setPeriodStart(start.toISOString().slice(0, 10));
    kpiAPI.categories().then(setCategories).catch(() => setCategories([]));
  }, []);

  const loadData = async () => {
    if (!periodStart || !periodEnd) return;
    setLoading(true);
    try {
      const params = {
        category: selectedCategory || undefined,
        period_start: periodStart,
        period_end: periodEnd,
      };
      const [sum, list, varRes] = await Promise.all([
        kpiAPI.summary(params),
        kpiAPI.list({ ...params, limit: 500 }),
        kpiAPI.variance(params).catch(() => null),
      ]);
      setSummary(sum);
      setRecords(list);
      setVariance(varRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (periodStart && periodEnd) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, periodStart, periodEnd]);

  // Spend trend over time
  const spendTrendData = React.useMemo(() => {
    const map: Record<string, { date: string; actual: number; budget: number; count: number }> = {};
    records.forEach((r) => {
      const d = r.period_date;
      if (!map[d]) map[d] = { date: d, actual: 0, budget: 0, count: 0 };
      map[d].actual += Number(r.actual_spend) || 0;
      map[d].budget += Number(r.budget_spend) || 0;
      map[d].count += 1;
    });
    return Object.values(map)
      .map((x) => ({
        date: x.date,
        actual: Math.round(x.actual),
        budget: Math.round(x.budget),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [records]);

  // Spend by category
  const categoryData = React.useMemo(() => {
    const map: Record<string, { category: string; actual: number; savings: number }> = {};
    records.forEach((r) => {
      const c = r.category;
      if (!map[c]) map[c] = { category: c, actual: 0, savings: 0 };
      map[c].actual += Number(r.actual_spend) || 0;
      map[c].savings += Number(r.savings_realized) || 0;
    });
    return Object.values(map).sort((a, b) => b.actual - a.actual);
  }, [records]);

  // Overdue AP aging pie
  const agingData = React.useMemo(() => {
    if (!summary) return [];
    return [
      { name: "0–30 days", value: summary.total_overdue_0_30 },
      { name: "31–60 days", value: summary.total_overdue_31_60 },
      { name: "61–90 days", value: summary.total_overdue_61_90 },
      { name: "90+ days", value: summary.total_overdue_90_plus },
    ].filter((d) => d.value > 0);
  }, [summary]);

  const hhi = summary?.avg_hhi_index || 0;
  const hhiRisk = hhi >= 2500 ? "High" : hhi >= 1500 ? "Moderate" : "Low";
  const hhiColor = hhi >= 2500 ? "text-red-600" : hhi >= 1500 ? "text-amber-600" : "text-emerald-600";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Procurement & Spend Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Real-time KPI overview — spend vs budget, savings attainment, vendor concentration,
          overdue AP aging, and price variance.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap gap-4 items-end shadow-sm">
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
            Spend Category
          </label>
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm min-w-[180px] focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
            Period Start
          </label>
          <input
            type="date"
            value={periodStart}
            onChange={(e) => setPeriodStart(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
            Period End
          </label>
          <input
            type="date"
            value={periodEnd}
            onChange={(e) => setPeriodEnd(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 text-sm disabled:bg-gray-300 transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      {/* KPI Cards */}
      {summary && (
        <>
          {/* Row 1: Spend */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
              Spend Performance
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KPICard
                title="Total Actual Spend"
                value={`$${Number(summary.total_actual_spend).toLocaleString()}`}
                icon={<DollarSign className="w-5 h-5" />}
                delta={variance?.deltas?.total_actual_spend?.delta_pct}
                goodWhen="down"
                subtitle="vs Budget"
              />
              <KPICard
                title="Budget Attainment"
                value={Number(summary.spend_vs_budget_pct).toFixed(1)}
                unit="%"
                icon={<BarChart3 className="w-5 h-5" />}
                delta={variance?.deltas?.spend_vs_budget_pct?.delta_pct}
                goodWhen="down"
                subtitle="spend / budget"
              />
              <KPICard
                title="Spend Variance"
                value={`$${Math.abs(Number(summary.spend_variance_abs)).toLocaleString()}`}
                icon={summary.spend_variance_abs > 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                goodWhen="down"
                riskLevel={summary.spend_variance_abs > 0 ? "high" : "low"}
                subtitle={summary.spend_variance_abs > 0 ? "Over budget" : "Under budget"}
              />
              <KPICard
                title="Maverick Spend"
                value={Number(summary.avg_maverick_spend_pct).toFixed(2)}
                unit="%"
                icon={<ShoppingCart className="w-5 h-5" />}
                delta={variance?.deltas?.avg_maverick_spend_pct?.delta_pct}
                goodWhen="down"
                riskLevel={summary.avg_maverick_spend_pct > 15 ? "high" : summary.avg_maverick_spend_pct > 8 ? "medium" : "low"}
                subtitle="off-contract spend"
              />
            </div>
          </div>

          {/* Row 2: Savings */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
              Savings Performance
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KPICard
                title="Savings Realized"
                value={`$${Number(summary.total_savings_realized).toLocaleString()}`}
                icon={<TrendingUp className="w-5 h-5" />}
                delta={variance?.deltas?.savings_attainment_pct?.delta_pct}
                goodWhen="up"
                subtitle="USD realized"
              />
              <KPICard
                title="Savings Attainment"
                value={Number(summary.savings_attainment_pct).toFixed(1)}
                unit="%"
                icon={<Package className="w-5 h-5" />}
                goodWhen="up"
                riskLevel={summary.savings_attainment_pct < 60 ? "high" : summary.savings_attainment_pct < 80 ? "medium" : "low"}
                subtitle="of savings target"
              />
              <KPICard
                title="At-Risk Savings"
                value={`$${Number(summary.total_at_risk_savings).toLocaleString()}`}
                icon={<AlertTriangle className="w-5 h-5" />}
                goodWhen="down"
                riskLevel={summary.total_at_risk_savings > 100000 ? "high" : "medium"}
                subtitle="USD at risk"
              />
              <KPICard
                title="Total PPV"
                value={`$${Math.abs(Number(summary.total_ppv_amount)).toLocaleString()}`}
                icon={<DollarSign className="w-5 h-5" />}
                delta={variance?.deltas?.total_ppv_amount?.delta_pct}
                goodWhen="down"
                subtitle="price purchase variance"
              />
            </div>
          </div>

          {/* Row 3: Risk */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
              Vendor & Payment Risk
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KPICard
                title="HHI Concentration"
                value={Number(hhi).toFixed(0)}
                icon={<Shield className="w-5 h-5" />}
                goodWhen="down"
                riskLevel={hhi >= 2500 ? "high" : hhi >= 1500 ? "medium" : "low"}
                subtitle={`${hhiRisk} risk`}
              />
              <KPICard
                title="Top Vendor Share"
                value={Number(summary.avg_top_vendor_share_pct).toFixed(1)}
                unit="%"
                icon={<Shield className="w-5 h-5" />}
                goodWhen="down"
                subtitle="single vendor concentration"
              />
              <KPICard
                title="Overdue AP"
                value={`$${Number(summary.total_overdue_ap_amount).toLocaleString()}`}
                icon={<Clock className="w-5 h-5" />}
                goodWhen="down"
                riskLevel={summary.total_overdue_ap_amount > 50000 ? "high" : summary.total_overdue_ap_amount > 0 ? "medium" : "low"}
                subtitle={`${summary.total_overdue_ap_count} invoices`}
              />
              <KPICard
                title="Avg DPO"
                value={Number(summary.avg_dpo_days).toFixed(1)}
                unit=" days"
                icon={<Clock className="w-5 h-5" />}
                goodWhen="up"
                subtitle="days payable outstanding"
              />
            </div>
          </div>
        </>
      )}

      {/* Charts */}
      {spendTrendData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Spend vs Budget Trend */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-600" />
              Spend vs Budget Trend
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={spendTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, ""]} />
                <Legend />
                <Line type="monotone" dataKey="actual" stroke="#1F3A68" strokeWidth={2} name="Actual Spend" dot={{ r: 2 }} />
                <Line type="monotone" dataKey="budget" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" name="Budget" dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Spend by Category */}
          {categoryData.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-brand-600" />
                Spend & Savings by Category
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={categoryData.slice(0, 6)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, ""]} />
                  <Legend />
                  <Bar dataKey="actual" fill="#1F3A68" name="Actual Spend" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="savings" fill="#10b981" name="Savings Realized" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Overdue AP Aging */}
      {agingData.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-red-500" />
            Overdue AP Aging Distribution
          </h3>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-full md:w-60 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={agingData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                    {agingData.map((_, idx) => (
                      <Cell key={idx} fill={["#10b981", "#f59e0b", "#f97316", "#ef4444"][idx]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, ""]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-3">
              {[
                { label: "0–30 days", value: summary?.total_overdue_0_30 || 0, color: "emerald" },
                { label: "31–60 days", value: summary?.total_overdue_31_60 || 0, color: "amber" },
                { label: "61–90 days", value: summary?.total_overdue_61_90 || 0, color: "orange", critical: true },
                { label: "90+ days", value: summary?.total_overdue_90_plus || 0, color: "red", critical: true },
              ].map((bucket, i) => {
                const colorMap: Record<string, string> = {
                  emerald: "bg-emerald-50 border-emerald-200 text-emerald-700",
                  amber: "bg-amber-50 border-amber-200 text-amber-700",
                  orange: "bg-orange-50 border-orange-200 text-orange-700",
                  red: "bg-red-50 border-red-200 text-red-700",
                };
                return (
                  <div key={i} className={`p-3 rounded-lg border ${colorMap[bucket.color]}`}>
                    <div className="text-xs font-semibold mb-1 flex items-center gap-1">
                      {bucket.critical && <AlertTriangle className="w-3 h-3" />}
                      {bucket.label}
                    </div>
                    <div className="text-lg font-bold">${bucket.value.toLocaleString()}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {!summary && !loading && (
        <div className="text-center py-16 text-gray-400">
          <TrendingUp className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No procurement data for the selected period.</p>
          <p className="text-sm mt-1">Upload data on the Upload Data page to get started.</p>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
