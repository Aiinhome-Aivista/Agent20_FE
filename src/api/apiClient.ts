import axios, { AxiosInstance } from "axios";

const BASE_URL = (import.meta as any).env?.VITE_API_BASE || "/api";

const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 120000,
  headers: { "Content-Type": "application/json" },
});

// ===== Types =====
export interface UploadedFileItem {
  id: number;
  filename: string;
  row_count: number;
  column_count: number;
  status: string;
  plant_id: string | null;
  uploaded_at: string;
  error_message: string | null;
}

export interface KPISummary {
  category: string;
  period_start: string;
  period_end: string;
  // spend
  total_actual_spend: number;
  total_budget_spend: number;
  spend_vs_budget_pct: number;
  spend_variance_abs: number;
  // savings
  total_savings_realized: number;
  total_savings_target: number;
  savings_attainment_pct: number;
  total_at_risk_savings: number;
  // vendor concentration
  avg_hhi_index: number;
  avg_top_vendor_share_pct: number;
  avg_top10_vendor_share_pct: number;
  // payment hygiene
  total_overdue_ap_amount: number;
  total_overdue_ap_count: number;
  total_overdue_0_30: number;
  total_overdue_31_60: number;
  total_overdue_61_90: number;
  total_overdue_90_plus: number;
  avg_dpo_days: number;
  // price variance
  total_ppv_amount: number;
  // maverick
  total_maverick_spend_amount: number;
  avg_maverick_spend_pct: number;
  record_count: number;
}

export interface KPIRecord {
  id: number;
  category: string;
  business_unit: string | null;
  vendor_id: string | null;
  vendor_name: string | null;
  period_date: string;
  actual_spend: number;
  budget_spend: number;
  savings_realized: number;
  savings_target: number;
  hhi_index: number;
  overdue_ap_amount: number;
  overdue_ap_count: number;
  ppv_amount: number;
  maverick_spend_pct: number;
  dpo_days: number;
}

export interface Report {
  id: number;
  report_uuid: string;
  title: string;
  plant_id: string | null;
  period_start: string;
  period_end: string;
  period_type: string;
  status: string;
  executive_summary?: string | null;
  narrative_full?: string | null;
  findings_json?: any;
  recommendations?: any;
  anomalies_json?: any;
  kpi_snapshot?: any;
  docx_path?: string | null;
  pdf_path?: string | null;
  tokens_used: number;
  generation_seconds: number;
  approved_by?: string | null;
  approved_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReportListItem {
  id: number;
  report_uuid: string;
  title: string;
  plant_id: string | null;
  period_start: string;
  period_end: string;
  status: string;
  created_at: string;
}

export interface ChatResponse {
  session_uuid: string;
  role: string;
  content: string;
  sources: { title: string; snippet: string; type: string }[];
  tokens: number;
}

export interface ChatHistory {
  session_uuid: string;
  messages: {
    id: number;
    role: string;
    content: string;
    sources_json?: any;
    created_at: string;
  }[];
}

// ===== Upload =====
export const uploadAPI = {
  upload: async (file: File, plantId?: string) => {
    const fd = new FormData();
    fd.append("file", file);
    if (plantId) fd.append("plant_id", plantId);
    fd.append("uploaded_by", "ui-user");
    const { data } = await client.post("/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
  list: async (): Promise<UploadedFileItem[]> => {
    const { data } = await client.get("/upload/files");
    return data;
  },
  delete: async (id: number) => {
    const { data } = await client.delete(`/upload/files/${id}`);
    return data;
  },
};

// ===== KPI =====
export const kpiAPI = {
  summary: async (params: {
    category?: string;
    plant_id?: string;
    vendor_id?: string;
    period_start?: string;
    period_end?: string;
  }): Promise<KPISummary> => {
    const { data } = await client.get("/kpi/summary", { params });
    return data;
  },
  list: async (params: {
    category?: string;
    plant_id?: string;
    vendor_id?: string;
    period_start?: string;
    period_end?: string;
    limit?: number;
  }): Promise<KPIRecord[]> => {
    const { data } = await client.get("/kpi/list", { params });
    return data;
  },
  variance: async (params: {
    category?: string;
    plant_id?: string;
    vendor_id?: string;
    period_start?: string;
    period_end?: string;
  }) => {
    const { data } = await client.get("/kpi/variance", { params });
    return data;
  },
  categories: async (): Promise<string[]> => {
    const { data } = await client.get("/kpi/categories");
    return data.categories || data.plants || [];
  },
  // backward-compat alias
  plants: async (): Promise<string[]> => {
    const { data } = await client.get("/kpi/plants");
    return data.plants || [];
  },
  drivers: async (params: {
    category?: string;
    plant_id?: string;
    vendor_id?: string;
    period_start?: string;
    period_end?: string;
  }) => {
    const { data } = await client.get("/kpi/drivers", { params });
    return data;
  },
  vendors: async (): Promise<{ id: string; name: string }[]> => {
    const { data } = await client.get("/kpi/vendors");
    return data.vendors || [];
  },
  vendorAiAnalysis: async (params: {
    vendor_id: string;
    period_start?: string;
    period_end?: string;
  }): Promise<{ reasoning: string }> => {
    const { data } = await client.get("/kpi/vendor-ai-analysis", { params });
    return data;
  },
};

// ===== Reports =====
export const reportAPI = {
  generate: async (req: {
    plant_id?: string;
    vendor_id?: string;
    period_start: string;
    period_end: string;
    period_type?: string;
    title?: string;
  }): Promise<Report> => {
    const { data } = await client.post("/reports/generate", req);
    return data;
  },
  list: async (): Promise<ReportListItem[]> => {
    const { data } = await client.get("/reports/list");
    return data;
  },
  get: async (id: number): Promise<Report> => {
    const { data } = await client.get(`/reports/${id}`);
    return data;
  },
  approve: async (id: number, approvedBy: string) => {
    const { data } = await client.post(`/reports/${id}/approve`, { approved_by: approvedBy });
    return data;
  },
  delete: async (id: number) => {
    const { data } = await client.delete(`/reports/${id}`);
    return data;
  },
  downloadDocxUrl: (id: number) => `${BASE_URL}/reports/${id}/download/docx`,
  downloadPdfUrl: (id: number) => `${BASE_URL}/reports/${id}/download/pdf`,
};

// ===== Chat =====
export const chatAPI = {
  send: async (req: {
    session_uuid?: string;
    report_id?: number;
    message: string;
    user_id?: string;
  }): Promise<ChatResponse> => {
    const { data } = await client.post("/chat", req);
    return data;
  },
  history: async (sessionUuid: string): Promise<ChatHistory> => {
    const { data } = await client.get(`/chat/history/${sessionUuid}`);
    return data;
  },
  sessions: async (userId = "anonymous") => {
    const { data } = await client.get("/chat/sessions", { params: { user_id: userId } });
    return data;
  },
  renameSession: async (sessionUuid: string, title: string) => {
    const { data } = await client.put(`/chat/sessions/${sessionUuid}/title`, { title });
    return data;
  },
  deleteSession: async (sessionUuid: string) => {
    const { data } = await client.delete(`/chat/sessions/${sessionUuid}`);
    return data;
  },
};

// ===== Auth =====
export interface UserSession {
  username: string;
  role: string;
  full_name: string | null;
}

export const authAPI = {
  login: async (username: string, password: string): Promise<UserSession> => {
    const { data } = await client.post("/auth/login", { username, password });
    return data;
  },
};

export default client;
