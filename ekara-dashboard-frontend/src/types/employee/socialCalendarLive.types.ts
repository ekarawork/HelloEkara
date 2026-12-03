
/* =========================================================
   SOCIAL CALENDAR LIVE PLATFORM
========================================================= */

export type SocialCalendarLivePlatform =
  | "meta"
  | "google";

/* =========================================================
   SOCIAL CALENDAR LIVE STATUS
========================================================= */

export type SocialCalendarLiveStatus =
  | "planned"
  | "live"
  | "completed"
  | "cancelled"
  | "Overdue";

/* =========================================================
   SOCIAL CALENDAR LIVE EMPLOYEE
========================================================= */

export interface EmployeeSocialCalendarLiveEmployee {
  id: number;
  first_name: string;
  last_name: string;
}

/* =========================================================
   SOCIAL CALENDAR LIVE USER
========================================================= */

export interface EmployeeSocialCalendarLiveUser {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
}

/* =========================================================
   EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

export interface EmployeeSocialCalendarLive {
  id: number;
  uuid: string;
  employee_id: number;
  post_date: string;
  platform: SocialCalendarLivePlatform;
  notes: string | null;
  status: SocialCalendarLiveStatus;
  created_by: number | null;
  updated_by: number | null;
  createdAt: string;
  updatedAt: string;

  employee?: EmployeeSocialCalendarLiveEmployee;
  createdBy?: EmployeeSocialCalendarLiveUser | null;
  updatedBy?: EmployeeSocialCalendarLiveUser | null;
}

/* =========================================================
   SOCIAL CALENDAR LIVE DASHBOARD DATA
========================================================= */

export interface EmployeeSocialCalendarLiveDashboardData {
  rows: EmployeeSocialCalendarLive[];
}

/* =========================================================
   SOCIAL CALENDAR LIVE DASHBOARD QUERY
========================================================= */

export interface EmployeeSocialCalendarLiveDashboardQuery {
  startDate?: string;
  endDate?: string;
  platform?: SocialCalendarLivePlatform;
  status?: SocialCalendarLiveStatus;
}

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE STATUS PAYLOAD
========================================================= */

export type UpdateEmployeeSocialCalendarLiveStatusPayload = {
  status: "live" | "completed";
};

/* =========================================================
   GET SOCIAL CALENDAR LIVE DETAILS DATA
========================================================= */

export interface GetEmployeeSocialCalendarLiveData {
  row: EmployeeSocialCalendarLive;
}

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE STATUS DATA
========================================================= */

export interface UpdateEmployeeSocialCalendarLiveStatusData {
  row: EmployeeSocialCalendarLive;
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
   SOCIAL CALENDAR LIVE DASHBOARD API RESPONSE
========================================================= */

export type GetEmployeeSocialCalendarLiveDashboardResponse =
  ApiResponse<EmployeeSocialCalendarLiveDashboardData>;

/* =========================================================
   SOCIAL CALENDAR LIVE DETAILS API RESPONSE
========================================================= */

export type GetEmployeeSocialCalendarLiveResponse =
  ApiResponse<GetEmployeeSocialCalendarLiveData>;

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE STATUS API RESPONSE
========================================================= */

export type UpdateEmployeeSocialCalendarLiveStatusResponse =
  ApiResponse<UpdateEmployeeSocialCalendarLiveStatusData>;
