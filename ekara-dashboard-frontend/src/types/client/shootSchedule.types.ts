// =========================================================
// Shoot Schedule Status
// =========================================================

export type ClientShootScheduleStatus =
  | "pending"
  | "confirmed"
  | "delayed"
  | "completed"
  | "cancelled";

// =========================================================
// Client Information
// =========================================================

export interface ClientShootScheduleClient {
  id: number;
  uuid: string;
  name: string;
  email?: string | null;
  user_id?: number | null;
  profile_photo?: string | null;
}

// =========================================================
// Employee Information
// =========================================================

export interface ClientShootScheduleEmployee {
  id: number;
  uuid: string;
  name: string;
  email?: string | null;
}

// =========================================================
// Created By / Updated By
// =========================================================

export interface ClientShootScheduleUser {
  id: number;
  uuid: string;
  name: string;
  email?: string | null;
}

// =========================================================
// Shoot Schedule
// =========================================================

export interface ClientShootSchedule {
  id: number;
  uuid: string;

  client_id: number;
  employee_id: number;

  start_date: string;
  end_date: string;

  start_time: string;
  end_time: string;

  notes: string | null;

  status: ClientShootScheduleStatus;

  cancellation_reason: string | null;

  cancelled_at: string | null;
  confirmed_at: string | null;
  completed_at: string | null;

  created_by: number | null;
  updated_by: number | null;

  createdAt: string;
  updatedAt: string;

  // Associated client
  client?: ClientShootScheduleClient | null;

  // Associated employee
  employee?: ClientShootScheduleEmployee | null;

  // Associated users
  createdBy?: ClientShootScheduleUser | null;
  updatedBy?: ClientShootScheduleUser | null;
}

// =========================================================
// Shoot Schedule List Query
// =========================================================

export interface ClientShootScheduleListQuery {
  status?: ClientShootScheduleStatus;

  start_date?: string;
  end_date?: string;

  search?: string;

  page?: number;
  limit?: number;
}

// =========================================================
// Shoot Schedule Stats Query
// =========================================================

export interface ClientShootScheduleStatsQuery {
  start_date?: string;
  end_date?: string;
}

// =========================================================
// Shoot Schedule Pagination
// =========================================================

export interface ClientShootSchedulePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// =========================================================
// Shoot Schedule List Response Data
// =========================================================

export interface ClientShootScheduleListData {
  rows: ClientShootSchedule[];

  pagination: ClientShootSchedulePagination;
}

// =========================================================
// Shoot Schedule Details Response Data
// =========================================================

export interface ClientShootScheduleDetailsData {
  row: ClientShootSchedule;
}

// =========================================================
// Upcoming Shoot Schedules Response Data
// =========================================================

export interface ClientUpcomingShootSchedulesData {
  rows: ClientShootSchedule[];
}

// =========================================================
// Overdue Shoot Schedules Response Data
// =========================================================

export interface ClientOverdueShootSchedulesData {
  rows: ClientShootSchedule[];
}

// =========================================================
// Shoot Schedule Statistics
// =========================================================

export interface ClientShootScheduleStats {
  total: number;

  pending: number;
  confirmed: number;
  delayed: number;
  completed: number;
  cancelled: number;
}

// =========================================================
// Generic API Response
// =========================================================

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  errors: unknown;
  timestamp: string;
}

// =========================================================
// Shoot Schedule List API Response
// =========================================================

export type GetClientShootSchedulesResponse =
  ApiResponse<ClientShootScheduleListData>;

// =========================================================
// Shoot Schedule Details API Response
// =========================================================

export type GetClientShootScheduleResponse =
  ApiResponse<ClientShootScheduleDetailsData>;

// =========================================================
// Shoot Schedule Stats API Response
// =========================================================

export type GetClientShootScheduleStatsResponse =
  ApiResponse<ClientShootScheduleStats>;

// =========================================================
// Upcoming Shoot Schedules API Response
// =========================================================

export type GetClientUpcomingShootSchedulesResponse =
  ApiResponse<ClientUpcomingShootSchedulesData>;

// =========================================================
// Overdue Shoot Schedules API Response
// =========================================================

export type GetClientOverdueShootSchedulesResponse =
  ApiResponse<ClientOverdueShootSchedulesData>;