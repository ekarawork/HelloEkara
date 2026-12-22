
import axiosInstance from "@/src/lib/axios";

import {
  AdminMonthlyFacebookReviewListQuery,
  AdminMonthlyFacebookReviewExportQuery,
  GetAdminMonthlyFacebookReviewsResponse,
  GetAdminMonthlyFacebookReviewDetailsResponse,
  GetAdminMonthlyFacebookReviewStatsResponse,
  GetAdminMonthlyFacebookReviewExportResponse,
} from "@/src/types/admin/MonthlyFacebookReview.types";

/* =========================================================
   GET ALL MONTHLY FACEBOOK REVIEWS - ADMIN
========================================================= */

const getAllMonthlyFacebookReviews = async (
  query: AdminMonthlyFacebookReviewListQuery = {}
): Promise<GetAdminMonthlyFacebookReviewsResponse> => {
  const response =
    await axiosInstance.get<GetAdminMonthlyFacebookReviewsResponse>(
      "/admin/monthly-facebook-reviews/list",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET MONTHLY FACEBOOK REVIEW STATISTICS - ADMIN
========================================================= */

const getMonthlyFacebookReviewStats =
  async (): Promise<GetAdminMonthlyFacebookReviewStatsResponse> => {
    const response =
      await axiosInstance.get<GetAdminMonthlyFacebookReviewStatsResponse>(
        "/admin/monthly-facebook-reviews/stats"
      );

    return response.data;
  };

/* =========================================================
   GET MONTHLY FACEBOOK REVIEW DETAILS - ADMIN
========================================================= */

const getMonthlyFacebookReviewDetails = async (
  uuid: string
): Promise<GetAdminMonthlyFacebookReviewDetailsResponse> => {
  const response =
    await axiosInstance.get<GetAdminMonthlyFacebookReviewDetailsResponse>(
      `/admin/monthly-facebook-reviews/list/${uuid}`
    );

  return response.data;
};

/* =========================================================
   EXPORT MONTHLY FACEBOOK REVIEWS - ADMIN
========================================================= */

const exportMonthlyFacebookReviews = async (
  query: AdminMonthlyFacebookReviewExportQuery = {}
): Promise<GetAdminMonthlyFacebookReviewExportResponse> => {
  const response =
    await axiosInstance.get<GetAdminMonthlyFacebookReviewExportResponse>(
      "/admin/monthly-facebook-reviews/export",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const monthlyFacebookReviewApi = {
  getAllMonthlyFacebookReviews,
  getMonthlyFacebookReviewStats,
  getMonthlyFacebookReviewDetails,
  exportMonthlyFacebookReviews,
};
