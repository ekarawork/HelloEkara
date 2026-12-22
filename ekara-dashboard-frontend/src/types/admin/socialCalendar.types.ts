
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

// Social Account Status
export type SocialAccountStatus =
  | "pending"
  | "connected"
  | "expired"
  | "disconnected"
  | "error";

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
   SOCIAL ACCOUNT INFORMATION
========================================================= */

export interface SocialCalendarSocialAccount {
  id: number;
  uuid: string;
  client_id: number;

  platform: SocialCalendarPlatform;

  platform_user_id: string | null;

  username: string | null;

  display_name: string | null;

  profile_url: string | null;

  profile_picture_url: string | null;

  status: SocialAccountStatus;

  is_primary: boolean;

  connected_at?: string | null;

  last_synced_at?: string | null;

  connection_error?: string | null;

  createdAt?: string;

  updatedAt?: string;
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
   SOCIAL CALENDAR POST MEDIA
========================================================= */

export type SocialCalendarMediaType =
  | "thumbnail"
  | "image"
  | "video";

export interface SocialCalendarPostMedia {
  id: number;
  uuid?: string;
  social_calendar_post_id: number;

  media_type: SocialCalendarMediaType;

  file_url: string;
  public_id: string;

  mime_type: string | null;
  file_size: number | null;

  sort_order: number;

  createdAt?: string;
  updatedAt?: string;
}

/* =========================================================
   SOCIAL CALENDAR POST
========================================================= */

export interface SocialCalendarPost {
  id: number;
  uuid: string;

  client_id: number;

  social_account_id: number | null;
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

  socialAccount?: SocialCalendarSocialAccount | null;

  createdBy?: SocialCalendarUser;

  updatedBy?: SocialCalendarUser;
  media?: SocialCalendarPostMedia[];
}

/* =========================================================
   CREATE SOCIAL CALENDAR POST
========================================================= */

// Status is automatically set to draft by backend
export interface CreateSocialCalendarPostPayload {
  client_id: number;

  social_account_id?: number | null;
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

  social_account_id?: number | null;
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
   CLIENT SOCIAL ACCOUNTS QUERY
========================================================= */

export interface GetClientSocialAccountsQuery {
  client_id: number;
  platform?: SocialCalendarPlatform;
}

/* =========================================================
   CLIENT SOCIAL ACCOUNTS RESPONSE DATA
========================================================= */

export interface ClientSocialAccountsResponseData {
  rows: SocialCalendarSocialAccount[];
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

export type GetClientSocialAccountsResponse =
  ApiResponse<ClientSocialAccountsResponseData>;
