/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW CLIENT
========================================================= */

export interface AdminMonthlyFacebookReviewClient {
  id: number;
  uuid: string;

  name: string;

  email: string;

  profile_photo?: string | null;
}

/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW EMOJI
========================================================= */

export type AdminMonthlyFacebookReviewEmoji =
  | "angry"
  | "sad"
  | "unhappy"
  | "sleepy"
  | "neutral"
  | "happy"
  | "excited"
  | "love"
  | "fire"
  | "rocket";

/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW SOURCE
========================================================= */

export type AdminMonthlyFacebookReviewSource =
  | "Social media"
  | "Streaming service ad"
  | "Google search"
  | "Friends";

/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW RECORD
========================================================= */

export interface AdminMonthlyFacebookReviewRecord {
  id: number;
  uuid: string;

  client_id: number;

  review_month: string;

  rating: number;

  review_text: string;

  heard_about_us: AdminMonthlyFacebookReviewSource;

  selected_emoji: AdminMonthlyFacebookReviewEmoji;

  submitted_at: string;

  createdAt?: string;
  updatedAt?: string;

  client?: AdminMonthlyFacebookReviewClient | null;
}

/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW TABLE RECORD
========================================================= */

export interface AdminMonthlyFacebookReviewTableRecord
  extends AdminMonthlyFacebookReviewRecord {
  client: AdminMonthlyFacebookReviewClient;
}

/* =========================================================
   PAGINATION
========================================================= */

export interface AdminMonthlyFacebookReviewPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW LIST QUERY
========================================================= */

export interface AdminMonthlyFacebookReviewListQuery {
  page?: number;

  limit?: number;

  search?: string;

  review_month?: string;

  rating?: number | "ALL";

  start_date?: string;

  end_date?: string;

  sortBy?: string;

  sortOrder?: "ASC" | "DESC";
}

/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW LIST DATA
========================================================= */

export interface AdminMonthlyFacebookReviewListData {
  rows: AdminMonthlyFacebookReviewTableRecord[];

  count: number;

  pagination: AdminMonthlyFacebookReviewPagination;
}

/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW STATISTICS
========================================================= */

export interface AdminMonthlyFacebookReviewStats {
  totalReviews: number;

  averageRating: number;

  currentMonthReviews: number;

  highRatedReviews: number;
}

/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW EXPORT QUERY
========================================================= */

export interface AdminMonthlyFacebookReviewExportQuery {
  search?: string;

  review_month?: string;

  rating?: number | "ALL";

  start_date?: string;

  end_date?: string;
}

/* =========================================================
   ADMIN MONTHLY FACEBOOK REVIEW EXPORT DATA
========================================================= */

export interface AdminMonthlyFacebookReviewExportData {
  count: number;

  rows: AdminMonthlyFacebookReviewTableRecord[];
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

export type GetAdminMonthlyFacebookReviewsResponse =
  ApiResponse<AdminMonthlyFacebookReviewListData>;

export type GetAdminMonthlyFacebookReviewDetailsResponse =
  ApiResponse<AdminMonthlyFacebookReviewTableRecord>;

export type GetAdminMonthlyFacebookReviewStatsResponse =
  ApiResponse<AdminMonthlyFacebookReviewStats>;

export type GetAdminMonthlyFacebookReviewExportResponse =
  ApiResponse<AdminMonthlyFacebookReviewExportData>;