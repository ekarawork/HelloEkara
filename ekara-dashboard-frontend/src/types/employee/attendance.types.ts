
/* =========================================================
   EMPLOYEE ATTENDANCE STATUS
========================================================= */

export type EmployeeAttendanceStatus =
  | "WORKING"
  | "COMPLETED"
  | "LEAVE"
  | "HALF_DAY_LEAVE"
  | "PARTIAL_LEAVE"
  | "WEEKLY_OFF"
  | "ABSENT";

export type EmployeeAttendanceTodayStatus =
  | "NOT_STARTED"
  | "WORKING"
  | "COMPLETED";

/* =========================================================
   EMPLOYEE ATTENDANCE SESSION
========================================================= */

export interface EmployeeAttendanceSession {
  id: number;
  uuid: string;

  attendance_id: number;

  check_in_at: string;
  check_out_at: string | null;

  working_seconds: number;

  createdAt: string;
  updatedAt: string;
}

/* =========================================================
   EMPLOYEE ATTENDANCE LEAVE
========================================================= */

export interface EmployeeAttendanceLeave {
  id: number;
  uuid: string;

  employee_id: number;

  leave_type:
    | "CASUAL"
    | "SICK"
    | "EARNED"
    | "UNPAID"
    | "EMERGENCY"
    | "OTHER";

  duration_type:
    | "FULL_DAY"
    | "HALF_DAY"
    | "HOURLY";

  start_date: string;
  end_date: string;

  half_day_session:
    | "FIRST_HALF"
    | "SECOND_HALF"
    | null;

  start_time: string | null;
  end_time: string | null;

  hours: number | null;
  total_days: number | null;

  status: "APPROVED";

  approved_at?: string | null;
}

/* =========================================================
   EMPLOYEE ATTENDANCE EMPLOYEE
========================================================= */

export interface EmployeeAttendanceEmployee {
  id: number;
  first_name: string;
  last_name: string;

  email?: string;
  employee_code?: string;
}

/* =========================================================
   EMPLOYEE ATTENDANCE
========================================================= */

export interface EmployeeAttendance {
  id: number;
  uuid: string;

  employee_id: number;

  attendance_date: string;

  status: EmployeeAttendanceStatus;

  total_working_seconds: number;

  first_check_in_at: string;
  last_check_out_at: string | null;

  createdAt: string;
  updatedAt: string;

  employee?: EmployeeAttendanceEmployee;

  sessions?: EmployeeAttendanceSession[];
}

/* =========================================================
   CHECK IN EMPLOYEE PAYLOAD
========================================================= */

export interface CheckInEmployeePayload {}

/* =========================================================
   CHECK OUT EMPLOYEE PAYLOAD
========================================================= */

export interface CheckOutEmployeePayload {}

/* =========================================================
   TODAY EMPLOYEE ATTENDANCE DATA
========================================================= */

export interface TodayEmployeeAttendanceData {
  status: EmployeeAttendanceTodayStatus;

  attendance_date: string;

  attendance: EmployeeAttendance | null;

  sessions: EmployeeAttendanceSession[];

  total_working_seconds: number;

  first_check_in_at: string | null;
  last_check_out_at: string | null;
}

/* =========================================================
   EMPLOYEE ATTENDANCE HISTORY QUERY
========================================================= */

export interface EmployeeAttendanceHistoryQuery {
  start_date: string;
  end_date: string;

  status?: EmployeeAttendanceStatus;

  limit?: number;
  offset?: number;
}

/* =========================================================
   EMPLOYEE ATTENDANCE HISTORY ROW
========================================================= */

export interface EmployeeAttendanceHistoryRow {
  attendance_date: string;

  status: EmployeeAttendanceStatus;

  attendance: EmployeeAttendance | null;

  leave: EmployeeAttendanceLeave[] | null;

  total_working_seconds: number;

  first_check_in_at: string | null;
  last_check_out_at: string | null;

  sessions: EmployeeAttendanceSession[];
}

/* =========================================================
   EMPLOYEE ATTENDANCE HISTORY DATA
========================================================= */

export interface EmployeeAttendanceHistoryData {
  rows: EmployeeAttendanceHistoryRow[];
  count: number;
}

/* =========================================================
   GET EMPLOYEE ATTENDANCE DETAILS
========================================================= */

export type GetEmployeeAttendanceData =
  EmployeeAttendance;

export type GetTodayEmployeeAttendanceData =
  TodayEmployeeAttendanceData;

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
   EMPLOYEE ATTENDANCE EXPORT QUERY
========================================================= */

export interface EmployeeAttendanceExportQuery {
  start_date: string;
  end_date: string;
}

/* =========================================================
   EMPLOYEE ATTENDANCE EXPORT DATA
========================================================= */

export interface EmployeeAttendanceExportData {
  start_date: string;
  end_date: string;
  count: number;
  rows: EmployeeAttendanceHistoryRow[];
}

/* =========================================================
   CHECK IN RESPONSE
========================================================= */

export type CheckInEmployeeResponse =
  ApiResponse<EmployeeAttendance>;

/* =========================================================
   CHECK OUT RESPONSE
========================================================= */

export type CheckOutEmployeeResponse =
  ApiResponse<EmployeeAttendance>;

/* =========================================================
   TODAY ATTENDANCE RESPONSE
========================================================= */

export type GetTodayEmployeeAttendanceResponse =
  ApiResponse<TodayEmployeeAttendanceData>;

/* =========================================================
   ATTENDANCE HISTORY RESPONSE
========================================================= */

export type GetEmployeeAttendanceHistoryResponse =
  ApiResponse<EmployeeAttendanceHistoryData>;

/* =========================================================
   ATTENDANCE DETAILS RESPONSE
========================================================= */

export type GetEmployeeAttendanceResponse =
  ApiResponse<EmployeeAttendance>;

  /* =========================================================
   ATTENDANCE EXPORT RESPONSE
========================================================= */

export type GetEmployeeAttendanceExportResponse =
  ApiResponse<EmployeeAttendanceExportData>;