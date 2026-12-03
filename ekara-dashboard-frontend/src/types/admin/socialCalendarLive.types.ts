
/* =========================================================
   SOCIAL CALENDAR LIVE ENUMS
========================================================= */

// Social Calendar Live Platform
export type SocialCalendarLivePlatform =
  | "meta"
  | "google";

// Social Calendar Live Status
export type SocialCalendarLiveStatus =
  | "planned"
  | "live"
  | "completed"
  | "cancelled"
  | "Overdue";

/* =========================================================
   EMPLOYEE INFORMATION
========================================================= */

export interface SocialCalendarLiveEmployee {
  id: number;
  uuid?: string;
  first_name: string;
  last_name: string;
  email?: string;
  user_id?: number;
}

/* =========================================================
   USER INFORMATION
========================================================= */

export interface SocialCalendarLiveUser {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
}

/* =========================================================
   SOCIAL CALENDAR LIVE
========================================================= */

export interface SocialCalendarLive {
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

  employee?: SocialCalendarLiveEmployee;

  createdBy?: SocialCalendarLiveUser;

  updatedBy?: SocialCalendarLiveUser;
}

/* =========================================================
   CREATE SOCIAL CALENDAR LIVE
========================================================= */

// Status is automatically set to planned by backend
export interface CreateSocialCalendarLivePayload {
  employee_id: number;
  post_date: string;
  platform: SocialCalendarLivePlatform;
  notes?: string | null;
}

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE
========================================================= */

// Status is managed through a dedicated API
export interface UpdateSocialCalendarLivePayload {
  employee_id?: number;
  post_date?: string;
  platform?: SocialCalendarLivePlatform;
  notes?: string | null;
}

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE STATUS
========================================================= */

// Employee/Admin status update
export interface UpdateSocialCalendarLiveStatusPayload {
  status: "live" | "completed";
}

/* =========================================================
   SOCIAL CALENDAR LIVE LIST QUERY
========================================================= */

export interface SocialCalendarLiveListQuery {
  employee_id?: number;
  start_date?: string;
  end_date?: string;
  platform?: SocialCalendarLivePlatform;
  status?: SocialCalendarLiveStatus;
}

/* =========================================================
   SOCIAL CALENDAR LIVE LIST RESPONSE DATA
========================================================= */

export interface SocialCalendarLiveListResponseData {
  rows: SocialCalendarLive[];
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

export type CreateSocialCalendarLiveResponse =
  ApiResponse<SocialCalendarLive>;

export type GetSocialCalendarLiveResponse =
  ApiResponse<SocialCalendarLive>;

export type GetSocialCalendarLivesResponse =
  ApiResponse<SocialCalendarLiveListResponseData>;

export type UpdateSocialCalendarLiveResponse =
  ApiResponse<SocialCalendarLive>;

export type UpdateSocialCalendarLiveStatusResponse =
  ApiResponse<SocialCalendarLive>;

export type DeleteSocialCalendarLiveResponse =
  ApiResponse<null>;
