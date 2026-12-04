import { useRef, useState, DragEvent } from "react";
import { UploadCloud, FileSpreadsheet, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { uploadAPI } from "../api/apiClient";

interface FileUploaderProps {
  plantId?: string;
  onComplete?: (success: boolean) => void;
}

interface UploadQueueItem {
  file: File;
  status: "idle" | "uploading" | "success" | "error";
  message?: string;
}

export default function FileUploader({ plantId, onComplete }: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFiles = (newFiles: FileList | File[]) => {
    const itemsToAdd: UploadQueueItem[] = [];
    const MAX_SIZE = 20 * 1024 * 1024; // 20MB

    Array.from(newFiles).forEach((f) => {
      const ext = f.name.split(".").pop()?.toLowerCase();
      if (!ext || !["csv", "xlsx", "xls"].includes(ext)) {
        itemsToAdd.push({
          file: f,
          status: "error",
          message: `Unsupported file type: .${ext}`,
        });
        return;
      }

      if (f.size > MAX_SIZE) {
        itemsToAdd.push({
          file: f,
          status: "error",
          message: `Exceeds 20MB size limit`,
        });
        return;
      }

      // Check if file is already in queue
      if (queue.some((item) => item.file.name === f.name && item.file.size === f.size)) {
        return;
      }

      itemsToAdd.push({
        file: f,
        status: "idle",
      });
    });

    if (itemsToAdd.length > 0) {
      setQueue((prev) => [...prev, ...itemsToAdd]);
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeItem = (index: number) => {
    setQueue((prev) => prev.filter((_, i) => i !== index));
  };

  const clearQueue = () => {
    setQueue([]);
  };

  const uploadAll = async () => {
    if (queue.length === 0) return;
    setUploading(true);

    // Filter items that are eligible for upload (idle or error status)
    const pendingIndexes = queue
      .map((item, idx) => (item.status === "idle" || item.status === "error" ? idx : -1))
      .filter((idx) => idx !== -1);

    let hasErrors = false;

    for (const idx of pendingIndexes) {
      // Set status to uploading
      setQueue((prev) => {
        const next = [...prev];
        next[idx] = { ...next[idx], status: "uploading", message: undefined };
        return next;
      });

      try {
        const item = queue[idx];
        const res = await uploadAPI.upload(item.file, plantId);
        
        if (res.status !== "processed") {
          hasErrors = true;
        }

        setQueue((prev) => {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            status: res.status === "processed" ? "success" : "error",
            message: res.message || `Ingested successfully`,
          };
          return next;
        });
      } catch (e: any) {
        hasErrors = true;
        setQueue((prev) => {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            status: "error",
            message: e.response?.data?.detail || e.message || "Upload failed",
          };
          return next;
        });
      }
    }

    setUploading(false);
    if (onComplete) {
      // Succeeded if no errors occurred during upload, and no files currently remain with errors
      const currentQueueHasErrors = queue.some((item, idx) => {
        // If it was not in pendingIndexes but already had error (like size limit)
        if (!pendingIndexes.includes(idx) && item.status === "error") {
          return true;
        }
        return false;
      });
      onComplete(!hasErrors && !currentQueueHasErrors);
    }
  };

  return (
    <div className="w-full space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition
          ${dragging ? "border-brand bg-brand-50" : "border-slate-300 bg-white hover:border-brand hover:bg-slate-50"}`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <UploadCloud className="mx-auto text-brand mb-3" size={42} />
        <p className="text-slate-700 font-medium">
          Drop CSV or Excel files here, or click to browse
        </p>
        <p className="text-sm text-slate-500 mt-1">
          Support multiple uploads (up to 20MB per file)
        </p>
      </div>

      {queue.length > 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h4 className="font-semibold text-slate-800 text-sm">
              Files to Ingest ({queue.length})
            </h4>
            <div className="flex gap-2">
              <button
                onClick={clearQueue}
                className="text-xs text-slate-500 hover:text-slate-700 font-medium"
                disabled={uploading}
              >
                Clear All
              </button>
              <button
                onClick={uploadAll}
                className="bg-brand hover:bg-brand-700 text-white text-xs px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition shadow-sm"
                disabled={uploading || !queue.some((i) => i.status === "idle" || i.status === "error")}
              >
                {uploading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {uploading ? "Ingesting..." : "Ingest All"}
              </button>
            </div>
          </div>

          <div className="max-h-[30vh] overflow-y-auto space-y-2 pr-1">
            {queue.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg text-sm"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <FileSpreadsheet className="text-brand flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-800 truncate" title={item.file.name}>
                      {item.file.name}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {(item.file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 ml-4">
                  {item.status === "uploading" && (
                    <span className="flex items-center gap-1 text-xs text-slate-500 font-medium animate-pulse">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                      Uploading...
                    </span>
                  )}
                  {item.status === "success" && (
                    <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      Ingested
                    </span>
                  )}
                  {item.status === "error" && (
                    <span className="flex items-center gap-1 text-xs text-rose-600 font-semibold bg-rose-50 px-2 py-0.5 rounded-full" title={item.message}>
                      <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                      {item.message || "Failed"}
                    </span>
                  )}
                  {item.status === "idle" && (
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded-full">
                      Ready
                    </span>
                  )}

                  <button
                    onClick={() => removeItem(idx)}
                    className="p-1 text-slate-400 hover:text-rose-600 transition"
                    disabled={item.status === "uploading" || uploading}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
