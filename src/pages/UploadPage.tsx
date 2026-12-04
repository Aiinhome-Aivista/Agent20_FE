import React, { useEffect, useState } from "react";
import { Upload, FileText, AlertCircle, CheckCircle, Loader2, Trash2, Info, Download, Plus, X } from "lucide-react";
import { uploadAPI, UploadedFileItem } from "../api/apiClient";

const VALID_EXTENSIONS = [".csv", ".xlsx", ".xls"];

const SAMPLE_COLUMNS = [
  { col: "category", desc: "Spend category (e.g. Content Production, Technology/Cloud)" },
  { col: "business_unit", desc: "Business unit (e.g. News, Sports, Digital)" },
  { col: "vendor_name", desc: "Supplier / vendor name" },
  { col: "vendor_id", desc: "Vendor code / ID" },
  { col: "period_date", desc: "Date of spend record (YYYY-MM-DD)" },
  { col: "actual_spend", desc: "Actual USD spend amount" },
  { col: "budget_spend", desc: "Budgeted USD spend amount" },
  { col: "savings_realized", desc: "USD savings realized in period" },
  { col: "savings_target", desc: "USD savings target for period" },
  { col: "overdue_ap_amount", desc: "Total overdue AP in USD" },
  { col: "overdue_ap_count", desc: "Number of overdue invoices" },
  { col: "overdue_0_30_amount", desc: "Overdue 0-30 days (USD)" },
  { col: "overdue_31_60_amount", desc: "Overdue 31-60 days (USD)" },
  { col: "overdue_61_90_amount", desc: "Overdue 61-90 days (USD) — FLAG" },
  { col: "overdue_90_plus_amount", desc: "Overdue 90+ days (USD) — CRITICAL" },
  { col: "dpo_days", desc: "Days Payable Outstanding" },
  { col: "ppv_amount", desc: "Price Purchase Variance (USD)" },
  { col: "contract_rate", desc: "Agreed contract unit rate" },
  { col: "actual_rate", desc: "Actual invoice unit rate" },
  { col: "maverick_spend_amount", desc: "Off-contract spend (USD)" },
  { col: "maverick_spend_pct", desc: "Off-contract spend as % of total" },
  { col: "hhi_index", desc: "Herfindahl-Hirschman vendor concentration index" },
];

const UploadPage: React.FC = () => {
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState<string>("Content Production");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [showColumnGuide, setShowColumnGuide] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    setLoadingFiles(true);
    try {
      const list = await uploadAPI.list();
      setFiles(list);
    } catch {
      setFiles([]);
    } finally {
      setLoadingFiles(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) validateAndSet(file);
  };

  const validateAndSet = (file: File) => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!VALID_EXTENSIONS.includes(ext)) {
      setError(`Invalid file type (${ext}). Please upload a .csv or .xlsx file.`);
      return;
    }
    setSelectedFile(file);
    setError("");
    setSuccess("");
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setError("");
    setSuccess("");
    try {
      await uploadAPI.upload(selectedFile, category || undefined);
      setSuccess(`"${selectedFile.name}" uploaded and ingested successfully.`);
      setSelectedFile(null);
      await loadFiles();
      setTimeout(() => setIsModalOpen(false), 1500);
    } catch (err: any) {
      setError(err?.response?.data?.detail || err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this file and all its KPI data?")) return;
    try {
      await uploadAPI.delete(id);
      await loadFiles();
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Delete failed");
    }
  };

  const CATEGORIES = [
    "Content Production",
    "Broadcast Operations",
    "Technology/Cloud",
    "Facilities",
    "Marketing",
    "Other",
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Upload Procurement Data</h1>
          <p className="text-gray-600 mt-1">
            Upload CSV / XLSX files containing procurement KPI data. The system normalizes
            column aliases automatically — see the column guide below.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 text-sm px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition shadow-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Connector
          </button>
          <button
            onClick={() => setShowColumnGuide(!showColumnGuide)}
            className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition"
          >
            <Info className="w-4 h-4" />
            {showColumnGuide ? "Hide" : "Show"} Column Guide
          </button>
        </div>
      </div>

      {/* Column Guide */}
      {showColumnGuide && (
        <div className="bg-white border border-brand-200/60 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-600" />
            Supported Procurement CSV Columns
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Column names are normalized (lowercased, space → underscore). Both exact names and
            common aliases are recognized automatically. Priority columns are highlighted.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-80 overflow-y-auto">
            {SAMPLE_COLUMNS.map((col) => (
              <div key={col.col} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-gray-50">
                <code className="text-xs bg-brand-50 text-brand-700 px-2 py-0.5 rounded font-mono flex-shrink-0">
                  {col.col}
                </code>
                <span className="text-xs text-gray-600">{col.desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Zone (Modal) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xl w-full max-w-2xl relative">
            <button
              onClick={() => { setIsModalOpen(false); setSelectedFile(null); setError(""); setSuccess(""); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-gray-800 mb-5">Add Connector</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Default Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">Used if CSV does not include a `category` column</p>
          </div>
        </div>

        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => document.getElementById("file-input")?.click()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition group ${
            selectedFile
              ? "border-brand-500 bg-brand-50/30"
              : "border-gray-300 hover:border-brand-400 hover:bg-gray-50"
          }`}
        >
          <input
            id="file-input"
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) validateAndSet(file);
            }}
          />
          <Upload className={`w-10 h-10 mx-auto mb-3 ${selectedFile ? "text-brand-500" : "text-gray-300 group-hover:text-brand-400"}`} />
          {selectedFile ? (
            <div>
              <p className="font-semibold text-brand-700">{selectedFile.name}</p>
              <p className="text-sm text-gray-500 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</p>
            </div>
          ) : (
            <div>
              <p className="text-gray-600 font-medium">Drag & drop a file here, or click to browse</p>
              <p className="text-sm text-gray-400 mt-1">CSV, XLSX, XLS accepted · Max 50 MB</p>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 bg-red-50 border border-red-200 p-3 text-sm text-red-700 rounded-lg">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 flex items-center gap-2 bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700 rounded-lg">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            {success}
          </div>
        )}

        {selectedFile && (
          <div className="mt-5 flex gap-3">
            <button
              onClick={handleUpload}
              disabled={uploading}
              id="upload-submit-btn"
              className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 transition font-semibold text-sm disabled:bg-gray-300"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading & Ingesting…
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload & Ingest
                </>
              )}
            </button>
            <button
              onClick={() => { setIsModalOpen(false); setSelectedFile(null); setError(""); setSuccess(""); }}
              className="px-4 py-2.5 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 text-sm transition"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
        </div>
      )}

      {/* Uploaded Files */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-600" />
            Ingested Files
          </h3>
          <button onClick={loadFiles} className="text-xs text-gray-500 hover:text-brand-600 transition">
            {loadingFiles ? "Loading…" : "Refresh"}
          </button>
        </div>
        {files.length === 0 ? (
          <div className="py-12 text-center text-gray-400">
            <Upload className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No files uploaded yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {files.map((f) => (
              <div key={f.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    f.status === "processed" ? "bg-emerald-500" :
                    f.status === "failed" ? "bg-red-500" : "bg-amber-500"
                  }`} />
                  <div>
                    <p className="text-sm font-semibold text-gray-700">{f.filename}</p>
                    <p className="text-xs text-gray-400">
                      {f.row_count.toLocaleString()} rows · {f.column_count} columns ·{" "}
                      Category: <span className="text-brand-600 font-medium">{f.plant_id || "—"}</span>
                    </p>
                    {f.error_message && (
                      <p className="text-xs text-red-500 mt-0.5">{f.error_message}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded uppercase ${
                    f.status === "processed" ? "bg-emerald-50 text-emerald-700" :
                    f.status === "failed" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
                  }`}>
                    {f.status}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(f.uploaded_at).toLocaleString()}
                  </span>
                  <button
                    onClick={() => handleDelete(f.id)}
                    className="text-red-400 hover:text-red-600 transition p-1"
                    title="Delete file and KPI data"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadPage;
