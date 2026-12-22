
/* =========================================================
   EMPLOYEE LEAVE TYPE
========================================================= */

export type EmployeeLeaveType =
  | "CASUAL"
  | "SICK"
  | "EARNED"
  | "UNPAID"
  | "EMERGENCY"
  | "OTHER";

/* =========================================================
   EMPLOYEE LEAVE DURATION TYPE
========================================================= */

export type EmployeeLeaveDurationType =
  | "FULL_DAY"
  | "HALF_DAY"
  | "HOURLY";

/* =========================================================
   EMPLOYEE LEAVE STATUS
========================================================= */

export type EmployeeLeaveStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

/* =========================================================
   EMPLOYEE HALF DAY SESSION
========================================================= */

export type EmployeeLeaveHalfDaySession =
  | "FIRST_HALF"
  | "SECOND_HALF";

/* =========================================================
   EMPLOYEE LEAVE EMPLOYEE
========================================================= */

export interface EmployeeLeaveEmployee {
  id: number;
  uuid?: string;

  first_name: string;
  last_name: string;

  email?: string;
  employee_code?: string;

  department?: string | null;
  designation?: string | null;
}

/* =========================================================
   EMPLOYEE LEAVE USER
========================================================= */

export interface EmployeeLeaveUser {
  id: number;

  first_name: string;
  last_name: string;

  email?: string;
}

/* =========================================================
   EMPLOYEE LEAVE
========================================================= */

export interface EmployeeLeave {
  id: number;
  uuid: string;

  employee_id: number;

  leave_type: EmployeeLeaveType;
  duration_type: EmployeeLeaveDurationType;

  start_date: string;
  end_date: string;

  half_day_session: EmployeeLeaveHalfDaySession | null;

  start_time: string | null;
  end_time: string | null;
  hours: number | null;

  total_days: number;

  reason: string;
  attachment: string | null;

  status: EmployeeLeaveStatus;

  approved_by: number | null;
  approved_at: string | null;

  rejected_by: number | null;
  rejected_at: string | null;

  admin_remarks: string | null;

  createdAt: string;
  updatedAt: string;

  employee?: EmployeeLeaveEmployee;

  approvedBy?: EmployeeLeaveUser | null;
  rejectedBy?: EmployeeLeaveUser | null;
}

/* =========================================================
   CREATE EMPLOYEE LEAVE PAYLOAD
========================================================= */

export interface CreateEmployeeLeavePayload {
  leave_type: EmployeeLeaveType;
  duration_type: EmployeeLeaveDurationType;

  start_date: string;
  end_date: string;

  half_day_session?: EmployeeLeaveHalfDaySession;

  start_time?: string;
  hours?: 1 | 2;

  reason: string;
  attachment?: File | null;
}

/* =========================================================
   EMPLOYEE LEAVE DASHBOARD DATA
========================================================= */

export interface EmployeeLeaveDashboardData {
  rows: EmployeeLeave[];
}

/* =========================================================
   EMPLOYEE LEAVE DASHBOARD QUERY
========================================================= */

export interface EmployeeLeaveDashboardQuery {
  leave_type?: EmployeeLeaveType;
  duration_type?: EmployeeLeaveDurationType;
  status?: EmployeeLeaveStatus;

  start_date?: string;
  end_date?: string;
}

/* =========================================================
   ADMIN EMPLOYEE LEAVE DASHBOARD QUERY
========================================================= */

export interface AdminEmployeeLeaveDashboardQuery
  extends EmployeeLeaveDashboardQuery {
  employee_id?: number;
}

/* =========================================================
   ADMIN EMPLOYEE LEAVE STATISTICS
========================================================= */

export interface AdminEmployeeLeaveStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  cancelled: number;
}

/* =========================================================
   APPROVE EMPLOYEE LEAVE PAYLOAD
========================================================= */

export interface ApproveEmployeeLeavePayload {
  admin_remarks?: string | null;
}

/* =========================================================
   REJECT EMPLOYEE LEAVE PAYLOAD
========================================================= */

export interface RejectEmployeeLeavePayload {
  admin_remarks: string;
}

/* =========================================================
   EMPLOYEE LEAVE DATA TYPES
========================================================= */

export type GetEmployeeLeaveData = EmployeeLeave;

export type CancelEmployeeLeaveData = EmployeeLeave;

export type GetAdminEmployeeLeaveData = EmployeeLeave;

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
   API RESPONSE TYPES
========================================================= */

export type CreateEmployeeLeaveResponse =
  ApiResponse<EmployeeLeave>;

export type GetEmployeeLeaveDashboardResponse =
  ApiResponse<EmployeeLeaveDashboardData>;

export type GetEmployeeLeaveResponse =
  ApiResponse<EmployeeLeave>;

export type CancelEmployeeLeaveResponse =
  ApiResponse<EmployeeLeave>;

export type GetAdminEmployeeLeaveDashboardResponse =
  ApiResponse<EmployeeLeaveDashboardData>;

export type GetAdminEmployeeLeaveStatsResponse =
  ApiResponse<AdminEmployeeLeaveStats>;

export type GetAdminEmployeeLeaveResponse =
  ApiResponse<EmployeeLeave>;

export type ApproveEmployeeLeaveResponse =
  ApiResponse<EmployeeLeave>;

export type RejectEmployeeLeaveResponse =
  ApiResponse<EmployeeLeave>;
