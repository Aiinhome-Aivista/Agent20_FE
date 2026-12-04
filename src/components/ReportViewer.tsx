import React from "react";
import {
  FileText,
  Download,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  CheckCircle,
  Clock,
} from "lucide-react";
import { Report, reportAPI } from "../api/apiClient";

interface Props {
  report: Report;
  onApprove?: () => void;
}

const ReportViewer: React.FC<Props> = ({ report, onApprove }) => {
  const snapshot = report.kpi_snapshot || {};
  const anomalies: any[] = report.anomalies_json || [];
  const recommendations: any[] = Array.isArray(report.recommendations)
    ? report.recommendations
    : [];

  const fmtNum = (n: any, suffix = "") => {
    if (n === null || n === undefined || isNaN(Number(n))) return "—";
    return `${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })}${suffix}`;
  };

  const kpiRows = [
    { label: "Total Actual Spend", value: `$${fmtNum(snapshot.total_actual_spend)}` },
    { label: "Total Budget", value: `$${fmtNum(snapshot.total_budget_spend)}` },
    { label: "Spend vs Budget", value: fmtNum(snapshot.spend_vs_budget_pct, "%") },
    { label: "Savings Realized", value: `$${fmtNum(snapshot.total_savings_realized)}` },
    { label: "Savings Target", value: `$${fmtNum(snapshot.total_savings_target)}` },
    { label: "Savings Attainment", value: fmtNum(snapshot.savings_attainment_pct, "%") },
    { label: "At-Risk Savings", value: `$${fmtNum(snapshot.total_at_risk_savings)}` },
    { label: "HHI Concentration", value: fmtNum(snapshot.avg_hhi_index) },
    { label: "Top Vendor Share", value: fmtNum(snapshot.avg_top_vendor_share_pct, "%") },
    { label: "Overdue AP ($)", value: `$${fmtNum(snapshot.total_overdue_ap_amount)}` },
    { label: "Overdue Invoices", value: fmtNum(snapshot.total_overdue_ap_count) },
    { label: "Avg DPO (days)", value: fmtNum(snapshot.avg_dpo_days) },
    { label: "Total PPV ($)", value: `$${fmtNum(snapshot.total_ppv_amount)}` },
    { label: "Maverick Spend", value: fmtNum(snapshot.avg_maverick_spend_pct, "%") },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 rounded-t-lg flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-5 h-5 text-brand-600" />
            <h2 className="text-xl font-bold text-gray-800">{report.title}</h2>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-gray-600">
            <span>
              <span className="font-medium">Category:</span> {report.plant_id || "All Categories"}
            </span>
            <span>
              <span className="font-medium">Period:</span> {report.period_start} →{" "}
              {report.period_end}
            </span>
            <span className="font-mono text-xs">
              {report.report_uuid.slice(0, 8)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              report.status === "approved"
                ? "bg-green-100 text-green-700"
                : report.status === "generated"
                ? "bg-blue-100 text-blue-700"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {report.status}
          </span>
          {report.docx_path && (
            <a
              href={reportAPI.downloadDocxUrl(report.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-brand-600 text-white text-sm rounded-md hover:bg-brand-700"
            >
              <Download className="w-4 h-4" /> DOCX
            </a>
          )}
          {report.pdf_path && (
            <a
              href={reportAPI.downloadPdfUrl(report.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-700 text-white text-sm rounded-md hover:bg-gray-800"
            >
              <Download className="w-4 h-4" /> PDF
            </a>
          )}
          {report.status !== "approved" && onApprove && (
            <button
              onClick={onApprove}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
            >
              <CheckCircle className="w-4 h-4" /> Approve
            </button>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Meta */}
        <div className="flex flex-wrap gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Generated in {report.generation_seconds.toFixed(2)}s
          </span>
          <span>Tokens used: {report.tokens_used}</span>
          {report.approved_by && (
            <span>
              Approved by {report.approved_by} on{" "}
              {report.approved_at && new Date(report.approved_at).toLocaleString()}
            </span>
          )}
        </div>

        {/* Executive Summary */}
        {report.executive_summary && (
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-600" />
              Executive Summary
            </h3>
            <div className="bg-brand-50 border-l-4 border-brand-600 p-4 rounded text-gray-800 whitespace-pre-wrap leading-relaxed">
              {report.executive_summary}
            </div>
          </section>
        )}

        {/* KPI Snapshot */}
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">KPI Snapshot</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {kpiRows.map((k) => (
              <div
                key={k.label}
                className="bg-gray-50 border border-gray-200 rounded-md p-3"
              >
                <div className="text-xs uppercase tracking-wide text-gray-500">
                  {k.label}
                </div>
                <div className="mt-1 text-lg font-semibold text-gray-800">
                  {k.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Full Narrative */}
        {report.narrative_full && (
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Performance Narrative
            </h3>
            <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed bg-white border border-gray-100 rounded p-4">
              {report.narrative_full}
            </div>
          </section>
        )}

        {/* Anomalies */}
        {anomalies.length > 0 && (
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              Anomalies & Risks ({anomalies.length})
            </h3>
            <ul className="space-y-2">
              {anomalies.map((a, i) => (
                <li
                  key={i}
                  className="bg-amber-50 border-l-4 border-amber-400 p-3 rounded"
                >
                  <div className="font-medium text-gray-800">
                    {a.kpi || a.type || "Anomaly"}{" "}
                    {a.severity && (
                      <span className="ml-2 text-xs uppercase font-semibold text-amber-700">
                        {a.severity}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-700 mt-1">
                    {a.message || a.description ||
                      `${a.type || "Anomaly"} — Category: ${a.category || a.plant_id || "?"} (value: ${a.value})`}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              Recommendations
            </h3>
            <ol className="list-decimal list-inside space-y-1 text-gray-800">
              {recommendations.map((r, i) => (
                <li key={i} className="leading-relaxed">
                  {typeof r === "string" ? r : r.text || JSON.stringify(r)}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </div>
  );
};

export default ReportViewer;
