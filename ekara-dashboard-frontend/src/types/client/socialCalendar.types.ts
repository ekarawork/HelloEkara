
 // =========================================================
 // Social Calendar Platform
 // =========================================================

export type SocialCalendarPlatform =
  | "instagram"
  | "facebook"
  | "linkedin"
  | "youtube";

// =========================================================
// Social Calendar Status
// =========================================================

export type SocialCalendarStatus =
  | "draft"
  | "approved"
  | "scheduled"
  | "published"
  | "Overdue";

// =========================================================
// Social Calendar Content Type
// =========================================================

export type SocialCalendarContentType =
  | "post"
  | "reel"
  | "carousel"
  | "story";

// =========================================================
// Social Calendar Media Type
// =========================================================

export type ClientSocialCalendarMediaType =
  | "thumbnail"
  | "image"
  | "video";

// =========================================================
// Social Calendar Post Media
// =========================================================

export interface ClientSocialCalendarPostMedia {
  id: number;
  uuid: string;
  social_calendar_post_id: number;
  media_type: ClientSocialCalendarMediaType;
  file_url: string;
  mime_type: string | null;
  file_size: number | null;
  sort_order: number;
}

// =========================================================
// Client Social Account Status
// =========================================================

export type ClientSocialAccountStatus =
  | "pending"
  | "connected"
  | "expired"
  | "disconnected"
  | "error";

// =========================================================
// Client Social Account
// =========================================================

export interface ClientSocialCalendarSocialAccount {
  id: number;
  uuid: string;
  client_id: number;
  platform: SocialCalendarPlatform;
  username: string | null;
  display_name: string | null;
  profile_url: string | null;
  profile_picture_url: string | null;
  status: ClientSocialAccountStatus;
  is_primary: boolean;
}

// =========================================================
// Client Profile
// =========================================================

export interface ClientSocialCalendarClient {
  id: number;
  uuid: string;
  name: string;
  email: string;
  profile_photo: string | null;
}

// =========================================================
// Social Calendar Post
// =========================================================

export interface ClientSocialCalendarPost {
  id: number;
  uuid: string;
  client_id: number;
  social_account_id?: number | null;
  post_date: string;
  platform: SocialCalendarPlatform;
  status: SocialCalendarStatus;
  content_type: SocialCalendarContentType;
  note: string | null;
  scheduled_at: string | null;
  published_at: string | null;
  createdAt: string;
  updatedAt: string;

  // Associated client
  client: ClientSocialCalendarClient | null;

  // Associated media
  media: ClientSocialCalendarPostMedia[];

  // Associated social account
  socialAccount: ClientSocialCalendarSocialAccount | null;
}

// =========================================================
// Social Calendar Dashboard Response Data
// =========================================================

export interface ClientSocialCalendarDashboardData {
  rows: ClientSocialCalendarPost[];
}

// =========================================================
// Social Calendar Dashboard Query
// =========================================================

export interface ClientSocialCalendarDashboardQuery {
  startDate?: string;
  endDate?: string;
  platform?: SocialCalendarPlatform;
  status?: SocialCalendarStatus;
  contentType?: SocialCalendarContentType;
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
// Social Calendar Dashboard API Response
// =========================================================

export type GetClientSocialCalendarDashboardResponse =
  ApiResponse<ClientSocialCalendarDashboardData>;

// =========================================================
// APPROVE SOCIAL CALENDAR POST RESPONSE DATA
// =========================================================

export interface ApproveClientSocialCalendarPostData {
  row: ClientSocialCalendarPost;
}

// =========================================================
// APPROVE SOCIAL CALENDAR POST API RESPONSE
// =========================================================

export type ApproveClientSocialCalendarPostResponse =
  ApiResponse<ApproveClientSocialCalendarPostData>;