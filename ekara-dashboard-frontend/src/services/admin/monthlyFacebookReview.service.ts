
import {
  monthlyFacebookReviewApi,
} from "@/src/api/admin/monthlyFacebookReview.api";

import {
  AdminMonthlyFacebookReviewListQuery,
  AdminMonthlyFacebookReviewExportQuery,
  AdminMonthlyFacebookReviewExportData,
  AdminMonthlyFacebookReviewListData,
  AdminMonthlyFacebookReviewStats,
  AdminMonthlyFacebookReviewTableRecord,
  GetAdminMonthlyFacebookReviewDetailsResponse,
} from "@/src/types/admin/MonthlyFacebookReview.types";

/* =========================================================
   GET ALL MONTHLY FACEBOOK REVIEWS - ADMIN
========================================================= */

const getAllMonthlyFacebookReviews = async (
  query?: AdminMonthlyFacebookReviewListQuery
): Promise<AdminMonthlyFacebookReviewListData> => {
  const response =
    await monthlyFacebookReviewApi.getAllMonthlyFacebookReviews(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch monthly Facebook reviews."
    );
  }

  return response.data;
};

/* =========================================================
   GET MONTHLY FACEBOOK REVIEW STATISTICS - ADMIN
========================================================= */

const getMonthlyFacebookReviewStats =
  async (): Promise<AdminMonthlyFacebookReviewStats> => {
    const response =
      await monthlyFacebookReviewApi.getMonthlyFacebookReviewStats();

    if (!response.success || !response.data) {
      throw new Error(
        response.message ||
          "Failed to fetch monthly Facebook review statistics."
      );
    }

    return response.data;
  };

/* =========================================================
   GET MONTHLY FACEBOOK REVIEW DETAILS - ADMIN
========================================================= */

const getMonthlyFacebookReviewDetails = async (
  uuid: string
): Promise<AdminMonthlyFacebookReviewTableRecord> => {
  const response =
    await monthlyFacebookReviewApi.getMonthlyFacebookReviewDetails(
      uuid
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch monthly Facebook review details."
    );
  }

  return response.data;
};

/* =========================================================
   EXPORT MONTHLY FACEBOOK REVIEWS - ADMIN
========================================================= */

const exportMonthlyFacebookReviews = async (
  query?: AdminMonthlyFacebookReviewExportQuery
): Promise<AdminMonthlyFacebookReviewExportData> => {
  const response =
    await monthlyFacebookReviewApi.exportMonthlyFacebookReviews(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to export monthly Facebook reviews."
    );
  }

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const monthlyFacebookReviewService = {
  getAllMonthlyFacebookReviews,
  getMonthlyFacebookReviewStats,
  getMonthlyFacebookReviewDetails,
  exportMonthlyFacebookReviews,
};
