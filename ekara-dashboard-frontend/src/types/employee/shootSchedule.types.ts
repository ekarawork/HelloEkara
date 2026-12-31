/* =========================================================
   EMPLOYEE SHOOT SCHEDULE STATUS
========================================================= */

export type EmployeeShootScheduleStatus =
  | "pending"
  | "confirmed"
  | "delayed"
  | "completed"
  | "cancelled";

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE CLIENT
========================================================= */

export interface EmployeeShootScheduleClient {
  id: number;
  uuid: string;
  first_name: string;
  last_name: string;
}

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE EMPLOYEE
========================================================= */

export interface EmployeeShootScheduleEmployee {
  id: number;
  uuid: string;
  first_name: string;
  last_name: string;
}

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE USER
========================================================= */

export interface EmployeeShootScheduleUser {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
}

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE
========================================================= */

export interface EmployeeShootSchedule {
  id: number;
  uuid: string;

  client_id: number;
  employee_id: number;

  start_date: string;
  end_date: string;

  start_time: string;
  end_time: string;

  notes: string | null;

  status: EmployeeShootScheduleStatus;

  cancellation_reason: string | null;

  cancelled_at: string | null;
  confirmed_at: string | null;
  completed_at: string | null;

  created_by: number | null;
  updated_by: number | null;

  createdAt: string;
  updatedAt: string;

  client?: EmployeeShootScheduleClient | null;

  employee?: EmployeeShootScheduleEmployee | null;

  createdBy?: EmployeeShootScheduleUser | null;

  updatedBy?: EmployeeShootScheduleUser | null;
}

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE DASHBOARD DATA
========================================================= */

export interface EmployeeShootScheduleDashboardData {
  rows: EmployeeShootSchedule[];

  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE DASHBOARD QUERY
========================================================= */

export interface EmployeeShootScheduleDashboardQuery {
  clientId?: number;

  startDate?: string;
  endDate?: string;

  status?: EmployeeShootScheduleStatus;

  search?: string;

  page?: number;
  limit?: number;
}

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE DETAILS DATA
========================================================= */

export interface GetEmployeeShootScheduleData {
  row: EmployeeShootSchedule;
}

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE STATS
========================================================= */

export interface EmployeeShootScheduleStats {
  total: number;

  pending: number;
  confirmed: number;
  delayed: number;
  completed: number;
  cancelled: number;
}

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE STATS QUERY
========================================================= */

export interface EmployeeShootScheduleStatsQuery {
  clientId?: number;

  startDate?: string;
  endDate?: string;
}

/* =========================================================
   EMPLOYEE UPCOMING SHOOT SCHEDULES QUERY
========================================================= */

export interface EmployeeUpcomingShootSchedulesQuery {
  currentDate: string;
}

/* =========================================================
   EMPLOYEE OVERDUE SHOOT SCHEDULES QUERY
========================================================= */

export interface EmployeeOverdueShootSchedulesQuery {
  currentDate: string;
}

/* =========================================================
   EMPLOYEE UPCOMING SHOOT SCHEDULES DATA
========================================================= */

export type EmployeeUpcomingShootSchedulesData =
  EmployeeShootSchedule[];

/* =========================================================
   EMPLOYEE OVERDUE SHOOT SCHEDULES DATA
========================================================= */

export type EmployeeOverdueShootSchedulesData =
  EmployeeShootSchedule[];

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
   EMPLOYEE SHOOT SCHEDULE DASHBOARD API RESPONSE
========================================================= */

export type GetEmployeeShootScheduleDashboardResponse =
  ApiResponse<EmployeeShootScheduleDashboardData>;

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE DETAILS API RESPONSE
========================================================= */

export type GetEmployeeShootScheduleResponse =
  ApiResponse<GetEmployeeShootScheduleData>;

/* =========================================================
   EMPLOYEE SHOOT SCHEDULE STATS API RESPONSE
========================================================= */

export type GetEmployeeShootScheduleStatsResponse =
  ApiResponse<EmployeeShootScheduleStats>;

/* =========================================================
   EMPLOYEE UPCOMING SHOOT SCHEDULES API RESPONSE
========================================================= */

export type GetEmployeeUpcomingShootSchedulesResponse =
  ApiResponse<EmployeeUpcomingShootSchedulesData>;

/* =========================================================
   EMPLOYEE OVERDUE SHOOT SCHEDULES API RESPONSE
========================================================= */

export type GetEmployeeOverdueShootSchedulesResponse =
  ApiResponse<EmployeeOverdueShootSchedulesData>;