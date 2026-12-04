import React, { useEffect, useState } from "react";
import { FileText, Trash2, Eye, RefreshCw } from "lucide-react";
import ReportViewer from "../components/ReportViewer";
import { reportAPI, ReportListItem, Report } from "../api/apiClient";

const ReportsHistoryPage: React.FC = () => {
  const [reports, setReports] = useState<ReportListItem[]>([]);
  const [selected, setSelected] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);

  const loadReports = async () => {
    setLoading(true);
    try {
      const data = await reportAPI.list();
      setReports(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleView = async (id: number) => {
    try {
      const r = await reportAPI.get(id);
      setSelected(r);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      alert("Failed to load report");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this report?")) return;
    try {
      await reportAPI.delete(id);
      if (selected?.id === id) setSelected(null);
      await loadReports();
    } catch (err) {
      alert("Delete failed");
    }
  };

  const handleApprove = async () => {
    if (!selected) return;
    const approver = prompt("Approver name (e.g. Chief Procurement Officer):", "Chief Procurement Officer");
    if (!approver) return;
    try {
      await reportAPI.approve(selected.id, approver);
      const updated = await reportAPI.get(selected.id);
      setSelected(updated);
      await loadReports();
    } catch (err: any) {
      alert("Approval failed: " + (err?.response?.data?.detail || err.message));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Procurement Reports History</h1>
        <p className="text-gray-600 mt-1">
          Browse, review, approve (human-in-the-loop), and download generated procurement narratives.
        </p>
      </div>

      {selected && (
        <div>
          <button
            onClick={() => setSelected(null)}
            className="mb-3 text-sm text-brand-600 hover:underline"
          >
            ← Back to list
          </button>
          <ReportViewer report={selected} onApprove={handleApprove} />
        </div>
      )}

      {!selected && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-600" />
              All Reports
            </h2>
            <button
              onClick={loadReports}
              disabled={loading}
              className="text-sm text-gray-600 hover:text-brand-600 flex items-center gap-1 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-2 text-left">Title</th>
                  <th className="px-4 py-2 text-left">Category</th>
                  <th className="px-4 py-2 text-left">Period</th>
                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2 text-left">Created</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 && !loading && (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-400">
                      No reports yet. Use the "Generate Report" page to create one.
                    </td>
                  </tr>
                )}
                {reports.map((r) => (
                  <tr key={r.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium text-gray-800">{r.title}</td>
                    <td className="px-4 py-2 text-gray-600">{r.plant_id || "All Categories"}</td>
                    <td className="px-4 py-2 text-gray-600 text-xs">
                      {r.period_start} → {r.period_end}
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs ${
                          r.status === "approved"
                            ? "bg-green-100 text-green-700"
                            : r.status === "generated"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-gray-500 text-xs">
                      {new Date(r.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => handleView(r.id)}
                        className="text-brand-600 hover:text-brand-800 inline-flex items-center gap-1 text-xs"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="text-red-500 hover:text-red-700 inline-flex items-center gap-1 text-xs"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsHistoryPage;
