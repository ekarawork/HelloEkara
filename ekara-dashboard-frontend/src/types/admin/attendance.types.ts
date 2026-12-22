
/* =========================================================
   ADMIN ATTENDANCE STATUS
========================================================= */

export type AdminAttendanceStatus =
  | "WORKING"
  | "COMPLETED"
  | "ABSENT"
  | "LEAVE"
  | "HALF_DAY_LEAVE"
  | "PARTIAL_LEAVE";

export type StoredAttendanceStatus =
  | "WORKING"
  | "COMPLETED";

/* =========================================================
   ADMIN ATTENDANCE EMPLOYEE
========================================================= */

export interface AdminAttendanceEmployee {
  id: number;
  uuid: string;

  user_id?: number;

  first_name: string;
  last_name: string;

  email?: string;
  employee_code?: string;

  profile_image?: string | null;

  department?: string | null;
  designation?: string | null;

  status?: string;
}

/* =========================================================
   APPROVED EMPLOYEE LEAVE
========================================================= */

export type AdminAttendanceLeaveType =
  | "CASUAL"
  | "SICK"
  | "EARNED"
  | "UNPAID"
  | "EMERGENCY"
  | "OTHER";

export type AdminAttendanceLeaveDuration =
  | "FULL_DAY"
  | "HALF_DAY"
  | "HOURLY";

export type AdminAttendanceHalfDaySession =
  | "FIRST_HALF"
  | "SECOND_HALF";

/* =========================================================
   APPROVED EMPLOYEE LEAVE
========================================================= */

export interface AdminAttendanceLeave {
  id: number;
  uuid?: string;

  employee_id: number;

  leave_type: AdminAttendanceLeaveType;

  duration_type: AdminAttendanceLeaveDuration;

  start_date: string;
  end_date: string;

  half_day_session?: AdminAttendanceHalfDaySession | null;

  start_time?: string | null;
  end_time?: string | null;

  hours?: number | null;
  total_days?: number | null;

  status: "APPROVED";

  approved_at?: string | null;
}

/* =========================================================
   ADMIN ATTENDANCE SESSION
========================================================= */

export interface AdminAttendanceSession {
  id: number;
  uuid: string;

  attendance_id: number;

  check_in_at: string;
  check_out_at: string | null;

  working_seconds: number;

  createdAt?: string;
  updatedAt?: string;
}

/* =========================================================
   ADMIN ATTENDANCE RECORD
========================================================= */

export interface AdminAttendanceRecord {
  id: number;
  uuid: string | null;

  employee_id: number;
  employee_uuid?: string | null;

  attendance_date: string;

  status: AdminAttendanceStatus;

  total_working_seconds: number;

  first_check_in_at: string | null;
  last_check_out_at: string | null;

  createdAt?: string;
  updatedAt?: string;

  employee?: AdminAttendanceEmployee;

  sessions?: AdminAttendanceSession[];

  leave?: AdminAttendanceLeave | null;
}

/* =========================================================
   ADMIN ATTENDANCE TABLE RECORD
========================================================= */

export interface AdminAttendanceTableRecord
  extends AdminAttendanceRecord {
  employee: AdminAttendanceEmployee;
}

/* =========================================================
   ADMIN ATTENDANCE HISTORY RECORD
========================================================= */

export type AdminAttendanceHistoryRecord =
  AdminAttendanceRecord;

/* =========================================================
   PAGINATION
========================================================= */

export interface AdminAttendancePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/* =========================================================
   ADMIN ATTENDANCE LIST QUERY
========================================================= */

export interface AdminAttendanceListQuery {
  page?: number;
  limit?: number;

  search?: string;

  attendance_date?: string;

  start_date?: string;
  end_date?: string;

  employee_uuid?: string;

  status?: AdminAttendanceStatus | "ALL";

  department?: string;
  designation?: string;

  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

/* =========================================================
   ADMIN ATTENDANCE EXPORT QUERY
========================================================= */

export interface AdminAttendanceExportQuery {
  start_date: string;
  end_date: string;

  employee_uuid?: string;

  status?: AdminAttendanceStatus | "ALL";

  search?: string;

  department?: string;
}

/* =========================================================
   ADMIN ATTENDANCE EXPORT DATA
========================================================= */

export interface AdminAttendanceExportData {
  start_date: string;
  end_date: string;

  count: number;

  rows: AdminAttendanceRecord[];
}
/* =========================================================
   ADMIN ATTENDANCE LIST DATA
========================================================= */

export interface AdminAttendanceListData {
  rows: AdminAttendanceTableRecord[];

  count: number;

  pagination: AdminAttendancePagination;
}

/* =========================================================
   ADMIN ATTENDANCE STATISTICS
========================================================= */

export interface AdminAttendanceStats {
  totalEmployees: number;

  totalPresent: number;

  totalWorking: number;

  totalCompleted: number;

  totalAbsent: number | null;

  totalLeave: number | null;

  totalHalfDayLeave: number | null;

  totalPartialLeave: number | null;

  totalWorkingSeconds: number;
}

/* =========================================================
   ADMIN ATTENDANCE STATISTICS QUERY
========================================================= */

export interface AdminAttendanceStatsQuery {
  attendance_date?: string;

  start_date?: string;
  end_date?: string;
}

/* =========================================================
   ADMIN ATTENDANCE CALENDAR QUERY
========================================================= */

export interface AdminAttendanceCalendarQuery {
  start_date: string;
  end_date: string;

  employee_uuid?: string;

  department?: string;
}

/* =========================================================
   ADMIN ATTENDANCE CALENDAR DATA
========================================================= */

export type AdminAttendanceCalendarData =
  AdminAttendanceRecord[];

/* =========================================================
   ADMIN EMPLOYEE ATTENDANCE DETAILS
========================================================= */

export interface AdminEmployeeAttendanceDetails {
  employee: AdminAttendanceEmployee;

  attendance: AdminAttendanceRecord | null;

  attendance_date: string;

  status: AdminAttendanceStatus;

  leave: AdminAttendanceLeave | null;

  total_working_seconds: number;

  first_check_in_at: string | null;

  last_check_out_at: string | null;

  sessions: AdminAttendanceSession[];
}

/* =========================================================
   ADMIN EMPLOYEE ATTENDANCE HISTORY QUERY
========================================================= */

export interface AdminEmployeeAttendanceHistoryQuery {
  page?: number;
  limit?: number;

  start_date?: string;
  end_date?: string;

  status?: AdminAttendanceStatus | "ALL";
}

/* =========================================================
   ADMIN EMPLOYEE ATTENDANCE HISTORY DATA
========================================================= */

export interface AdminEmployeeAttendanceHistoryData {
  rows: AdminAttendanceHistoryRecord[];

  count: number;

  pagination: AdminAttendancePagination;
}

/* =========================================================
   ADMIN ATTENDANCE EMPLOYEE QUERY
========================================================= */

export interface AdminAttendanceEmployeeQuery {
  search?: string;

  department?: string;
}

/* =========================================================
   ADMIN ATTENDANCE EMPLOYEE DATA
========================================================= */

export interface AdminAttendanceEmployeeData {
  rows: AdminAttendanceEmployee[];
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
   API RESPONSE TYPES
========================================================= */

export type GetAdminAttendanceListResponse =
  ApiResponse<AdminAttendanceListData>;

export type GetAdminAttendanceStatsResponse =
  ApiResponse<AdminAttendanceStats>;

export type GetAdminAttendanceCalendarResponse =
  ApiResponse<AdminAttendanceCalendarData>;

export type GetAdminAttendanceDetailsResponse =
  ApiResponse<AdminAttendanceRecord>;

export type GetAdminEmployeeAttendanceDetailsResponse =
  ApiResponse<AdminEmployeeAttendanceDetails>;

export type GetAdminEmployeeAttendanceHistoryResponse =
  ApiResponse<AdminEmployeeAttendanceHistoryData>;

export type GetAdminAttendanceEmployeesResponse =
  ApiResponse<AdminAttendanceEmployeeData>;

  export type GetAdminAttendanceExportResponse =
  ApiResponse<AdminAttendanceExportData>;