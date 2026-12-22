// =========================================================
// Client Monthly Facebook Review
// =========================================================

export interface ClientMonthlyFacebookReview {
  id: number;
  uuid: string;
  client_id: number;
  review_month: string;

  rating: number;
  review_text: string;
  heard_about_us: string;
  emoji: string;

  facebook_review_url: string | null;
  screenshot_url: string | null;

  submitted_at: string;
  created_at: string;
  updated_at: string;
}

// =========================================================
// Get Monthly Facebook Review Status Data
// =========================================================

export interface GetMonthlyFacebookReviewStatusData {
  show: boolean;
  alreadySubmitted: boolean;

  reviewMonth?: string;
  periodKey?: string;
  monthLabel?: string;

  title?: string;
  message?: string;

  review: ClientMonthlyFacebookReview | null;
}

// =========================================================
// Get Monthly Facebook Review Status Response
// =========================================================

export interface GetMonthlyFacebookReviewStatusResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: GetMonthlyFacebookReviewStatusData | null;
  errors: unknown;
  timestamp: string;
}

// =========================================================
// Submit Monthly Facebook Review Request
// =========================================================

export type ClientMonthlyFacebookReviewEmoji =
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

export type ClientMonthlyFacebookReviewSource =
  | "Social media"
  | "Streaming service ad"
  | "Google search"
  | "Friends";

export interface SubmitMonthlyFacebookReviewRequest {
  rating: number;
  review_text: string;
  heard_about_us: ClientMonthlyFacebookReviewSource;
  emoji: ClientMonthlyFacebookReviewEmoji;

  facebook_review_url?: string | null;
  screenshot_url?: string | null;
}

// =========================================================
// Submit Monthly Facebook Review Data
// =========================================================

export interface SubmitMonthlyFacebookReviewData {
  alreadySubmitted: boolean;
  review: ClientMonthlyFacebookReview | null;
}

// =========================================================
// Submit Monthly Facebook Review Response
// =========================================================

export interface SubmitMonthlyFacebookReviewResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: SubmitMonthlyFacebookReviewData | null;
  errors: unknown;
  timestamp: string;
}