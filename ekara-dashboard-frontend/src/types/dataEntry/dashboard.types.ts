
/* =========================================================
   DATA ENTRY DASHBOARD TYPES
========================================================= */

/* =========================
   Dashboard Employee
========================= */

export interface DataEntryDashboardEmployee {
  id: number;
  uuid: string;

  first_name: string;
  last_name: string | null;

  email: string;

  role: "DATA_ENTRY";

  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
}

/* =========================
   Dashboard Summary
========================= */

export interface DataEntryDashboardSummary {
  clients_worked_on: number;
  today_entries: number;
  monthly_entries: number;
  total_entries: number;
}

/* =========================
   Recent Entry Client
========================= */
export interface DataEntryDashboardClient {
  id: number;
  uuid: string;
  name: string;
  profile_photo?: string | null;
}

/* =========================
   Recent Entry Client Service
========================= */

export interface DataEntryDashboardClientService {
  id: number;
  uuid: string;
  service_name: string;
}

/* =========================
   Recent Dashboard Entry
========================= */

export interface DataEntryDashboardRecentEntry {
  id: number;
  uuid: string;

  client_id: number;
  client_service_id: number | null;

  performance_date: string;

  daily_spend: number;
  impressions: number;
  clicks: number;
  leads: number;

  createdAt: string;

  client: DataEntryDashboardClient | null;

  clientService: DataEntryDashboardClientService | null;
}

/* =========================
   Dashboard Date Range
========================= */

export interface DataEntryDashboardDateRange {
  today: string;
  month_start: string;
  month_end: string;
}

/* =========================
   Dashboard Data
========================= */

export interface DataEntryDashboardData {
  employee: DataEntryDashboardEmployee;

  summary: DataEntryDashboardSummary;

  recent_entries: DataEntryDashboardRecentEntry[];

  date_range: DataEntryDashboardDateRange;
}

/* =========================
   Dashboard API Response
========================= */

export interface DataEntryDashboardResponse {
  success: boolean;
  statusCode: number;
  message: string;

  data: DataEntryDashboardData;

  errors: unknown | null;
  timestamp: string;
}
