
/* =========================================================
   SOCIAL CALENDAR ENUMS
========================================================= */

// Social Calendar Platform
export type SocialCalendarPlatform =
  | "instagram"
  | "facebook"
  | "linkedin"
  | "youtube";

// Social Calendar Post Status
export type SocialCalendarStatus =
  | "draft"
  | "approved"
  | "scheduled"
  | "published"
  | "Overdue";

// Social Calendar Content Type
export type SocialCalendarContentType =
  | "post"
  | "reel"
  | "carousel"
  | "story";

/* =========================================================
   CLIENT INFORMATION
========================================================= */

export interface SocialCalendarClient {
  id: number;
  uuid: string;
  name: string;
  email?: string;
  user_id?: number;
}

/* =========================================================
   USER INFORMATION
========================================================= */

export interface SocialCalendarUser {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
}

/* =========================================================
   SOCIAL CALENDAR POST
========================================================= */

export interface SocialCalendarPost {
  id: number;
  uuid: string;

  client_id: number;

  post_date: string;

  platform: SocialCalendarPlatform;

  status: SocialCalendarStatus;

  content_type: SocialCalendarContentType;

  note: string | null;

  scheduled_at: string | null;

  published_at: string | null;

  platform_post_id?: string | null;

  publish_error?: string | null;

  created_by: number | null;

  updated_by: number | null;

  createdAt: string;

  updatedAt: string;

  client?: SocialCalendarClient;

  createdBy?: SocialCalendarUser;

  updatedBy?: SocialCalendarUser;
}

/* =========================================================
   CREATE SOCIAL CALENDAR POST
========================================================= */

// Status is automatically set to draft by backend
export interface CreateSocialCalendarPostPayload {
  client_id: number;
  post_date: string;
  platform: SocialCalendarPlatform;
  content_type: SocialCalendarContentType;
  note?: string | null;
}

/* =========================================================
   UPDATE SOCIAL CALENDAR POST
========================================================= */

// Status and scheduling fields are managed by dedicated APIs
export interface UpdateSocialCalendarPostPayload {
  client_id?: number;
  post_date?: string;
  platform?: SocialCalendarPlatform;
  content_type?: SocialCalendarContentType;
  note?: string | null;
}

/* =========================================================
   SCHEDULE SOCIAL CALENDAR POST
========================================================= */

export interface ScheduleSocialCalendarPostPayload {
  scheduled_at: string;
}

/* =========================================================
   SOCIAL CALENDAR LIST QUERY
========================================================= */

export interface SocialCalendarListQuery {
  client_id?: number;
  start_date?: string;
  end_date?: string;
  platform?: SocialCalendarPlatform;
  status?: SocialCalendarStatus;
  content_type?: SocialCalendarContentType;
}

/* =========================================================
   SOCIAL CALENDAR LIST RESPONSE DATA
========================================================= */

export interface SocialCalendarListResponseData {
  rows: SocialCalendarPost[];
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

export type PublishSocialCalendarPostResponse =
  ApiResponse<SocialCalendarPost>;

/* =========================================================
   API RESPONSES
========================================================= */

export type CreateSocialCalendarPostResponse =
  ApiResponse<SocialCalendarPost>;

export type GetSocialCalendarPostResponse =
  ApiResponse<SocialCalendarPost>;

export type GetSocialCalendarPostsResponse =
  ApiResponse<SocialCalendarListResponseData>;

export type UpdateSocialCalendarPostResponse =
  ApiResponse<SocialCalendarPost>;

export type ScheduleSocialCalendarPostResponse =
  ApiResponse<SocialCalendarPost>;

export type DeleteSocialCalendarPostResponse =
  ApiResponse<null>;
