/* =========================================================
   SHOOT SCHEDULE STATUS
========================================================= */

export type ShootScheduleStatus =
  | "pending"
  | "confirmed"
  | "delayed"
  | "completed"
  | "cancelled";

/* =========================================================
   CLIENT INFORMATION
========================================================= */

export interface ShootScheduleClient {
  id: number;
  uuid: string;
  name: string;
  email?: string | null;
  user_id?: number | null;
}

/* =========================================================
   EMPLOYEE INFORMATION
========================================================= */

export interface ShootScheduleEmployee {
  id: number;
  uuid?: string;
  first_name: string;
  last_name: string;
  email?: string | null;
}

/* =========================================================
   USER INFORMATION
========================================================= */

export interface ShootScheduleUser {
  id: number;
  first_name: string;
  last_name: string;
  email?: string | null;
}

/* =========================================================
   SHOOT SCHEDULE
========================================================= */

export interface ShootSchedule {
  id: number;
  uuid: string;

  client_id: number;

  employee_id: number;

  start_date: string;
  end_date: string;

  start_time: string;
  end_time: string;

  notes: string | null;

  status: ShootScheduleStatus;

  cancellation_reason: string | null;

  cancelled_at: string | null;

  confirmed_at: string | null;

  completed_at: string | null;

  created_by: number | null;

  updated_by: number | null;

  createdAt: string;

  updatedAt: string;

  client?: ShootScheduleClient | null;

  employee?: ShootScheduleEmployee | null;

  createdBy?: ShootScheduleUser | null;

  updatedBy?: ShootScheduleUser | null;
}

/* =========================================================
   CREATE SHOOT SCHEDULE
========================================================= */

// Status is automatically set to pending by backend

export interface CreateShootSchedulePayload {
  client_id: number;

  employee_id: number;

  start_date: string;
  end_date: string;

  start_time: string;
  end_time: string;

  notes?: string | null;
}

/* =========================================================
   UPDATE SHOOT SCHEDULE
========================================================= */

// Status changes are managed by dedicated APIs

export interface UpdateShootSchedulePayload {
  client_id?: number;

  employee_id?: number;

  start_date?: string;
  end_date?: string;

  start_time?: string;
  end_time?: string;

  notes?: string | null;
}

/* =========================================================
   CONFIRM SHOOT SCHEDULE
========================================================= */

export interface ConfirmShootSchedulePayload {
  // No additional fields required
}

/* =========================================================
   DELAY SHOOT SCHEDULE
========================================================= */

export interface DelayShootSchedulePayload {
  start_date: string;
  end_date: string;

  start_time: string;
  end_time: string;

  notes?: string | null;
}

/* =========================================================
   COMPLETE SHOOT SCHEDULE
========================================================= */

export interface CompleteShootSchedulePayload {
  // No additional fields required
}

/* =========================================================
   CANCEL SHOOT SCHEDULE
========================================================= */

export interface CancelShootSchedulePayload {
  cancellation_reason: string;
}

/* =========================================================
   SHOOT SCHEDULE LIST QUERY
========================================================= */

export interface ShootScheduleListQuery {
  page?: number;

  limit?: number;

  search?: string;

  client_id?: number;

  employee_id?: number;

  status?: ShootScheduleStatus;

  start_date?: string;

  end_date?: string;
}

/* =========================================================
   SHOOT SCHEDULE LIST RESPONSE DATA
========================================================= */

export interface ShootScheduleListResponseData {
  rows: ShootSchedule[];

  count?: number;

  total?: number;

  page?: number;

  limit?: number;

  totalPages?: number;
}

/* =========================================================
   GENERIC API RESPONSE
========================================================= */

export interface ApiResponse<T> {
  success: boolean;

  statusCode: number;

  message: string;

  data: T | null;

  errors: unknown;

  timestamp: string;
}

/* =========================================================
   API RESPONSES
========================================================= */

// Create

export type CreateShootScheduleResponse =
  ApiResponse<ShootSchedule>;

// Get Details

export type GetShootScheduleResponse =
  ApiResponse<ShootSchedule>;

// Get List

export type GetShootSchedulesResponse =
  ApiResponse<ShootScheduleListResponseData>;

// Update

export type UpdateShootScheduleResponse =
  ApiResponse<ShootSchedule>;

// Confirm

export type ConfirmShootScheduleResponse =
  ApiResponse<ShootSchedule>;

// Delay

export type DelayShootScheduleResponse =
  ApiResponse<ShootSchedule>;

// Complete

export type CompleteShootScheduleResponse =
  ApiResponse<ShootSchedule>;

// Cancel

export type CancelShootScheduleResponse =
  ApiResponse<ShootSchedule>;

// Delete

export type DeleteShootScheduleResponse =
  ApiResponse<null>;