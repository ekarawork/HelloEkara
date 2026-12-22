
"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
  monthlyFacebookReviewService,
} from "@/src/services/admin/monthlyFacebookReview.service";

import {
  AdminMonthlyFacebookReviewListQuery,
  AdminMonthlyFacebookReviewExportQuery,
  AdminMonthlyFacebookReviewExportData,
  AdminMonthlyFacebookReviewListData,
  AdminMonthlyFacebookReviewStats,
  AdminMonthlyFacebookReviewTableRecord,
} from "@/src/types/admin/MonthlyFacebookReview.types";

/* =========================================================
   HOOK RETURN TYPE
========================================================= */

interface UseMonthlyFacebookReviewReturn {
  getAllMonthlyFacebookReviews: (
    query?: AdminMonthlyFacebookReviewListQuery
  ) => Promise<AdminMonthlyFacebookReviewListData | null>;

  getMonthlyFacebookReviewStats: () =>
    Promise<AdminMonthlyFacebookReviewStats | null>;

  getMonthlyFacebookReviewDetails: (
    uuid: string
  ) => Promise<AdminMonthlyFacebookReviewTableRecord | null>;

  exportMonthlyFacebookReviews: (
    query?: AdminMonthlyFacebookReviewExportQuery
  ) => Promise<AdminMonthlyFacebookReviewExportData | null>;

  refreshMonthlyFacebookReviews: (
    query?: AdminMonthlyFacebookReviewListQuery
  ) => Promise<boolean>;

  isLoading: boolean;
  isRefreshing: boolean;
  isExporting: boolean;

  error: string | null;
  clearError: () => void;
}

/* =========================================================
   ERROR HELPER
========================================================= */

const getErrorMessage = (
  error: unknown,
  fallbackMessage: string
): string => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    if (response?.data?.message) {
      return response.data.message;
    }
  }

  if (
    error instanceof Error &&
    error.message
  ) {
    return error.message;
  }

  return fallbackMessage;
};

/* =========================================================
   HOOK
========================================================= */

const useMonthlyFacebookReview =
  (): UseMonthlyFacebookReviewReturn => {
    const [isLoading, setIsLoading] =
      useState<boolean>(false);

    const [isRefreshing, setIsRefreshing] =
      useState<boolean>(false);

    const [isExporting, setIsExporting] =
      useState<boolean>(false);

    const [error, setError] =
      useState<string | null>(null);

    /* =========================================================
       GET ALL MONTHLY FACEBOOK REVIEWS
    ========================================================= */

    const getAllMonthlyFacebookReviews = useCallback(
      async (
        query?: AdminMonthlyFacebookReviewListQuery
      ): Promise<AdminMonthlyFacebookReviewListData | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await monthlyFacebookReviewService
              .getAllMonthlyFacebookReviews(query);

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to fetch monthly Facebook reviews."
          );

          setError(message);

          toast.error(
            "Failed to load monthly Facebook reviews",
            {
              description: message,
            }
          );

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* =========================================================
       GET MONTHLY FACEBOOK REVIEW STATISTICS
    ========================================================= */

    const getMonthlyFacebookReviewStats = useCallback(
      async (): Promise<AdminMonthlyFacebookReviewStats | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await monthlyFacebookReviewService
              .getMonthlyFacebookReviewStats();

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to fetch monthly Facebook review statistics."
          );

          setError(message);

          toast.error(
            "Failed to load review statistics",
            {
              description: message,
            }
          );

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* =========================================================
       GET MONTHLY FACEBOOK REVIEW DETAILS
    ========================================================= */

    const getMonthlyFacebookReviewDetails = useCallback(
      async (
        uuid: string
      ): Promise<AdminMonthlyFacebookReviewTableRecord | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await monthlyFacebookReviewService
              .getMonthlyFacebookReviewDetails(uuid);

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to fetch monthly Facebook review details."
          );

          setError(message);

          toast.error(
            "Failed to load review details",
            {
              description: message,
            }
          );

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* =========================================================
       EXPORT MONTHLY FACEBOOK REVIEWS
    ========================================================= */

    const exportMonthlyFacebookReviews = useCallback(
      async (
        query?: AdminMonthlyFacebookReviewExportQuery
      ): Promise<AdminMonthlyFacebookReviewExportData | null> => {
        try {
          setIsExporting(true);
          setError(null);

          const data =
            await monthlyFacebookReviewService
              .exportMonthlyFacebookReviews(query);

          if (!data.rows.length) {
            toast.info(
              "No monthly Facebook reviews found for export."
            );

            return data;
          }

          toast.success(
            "Monthly Facebook review export data fetched successfully."
          );

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to export monthly Facebook reviews."
          );

          setError(message);

          toast.error(
            "Monthly Facebook review export failed",
            {
              description: message,
            }
          );

          return null;
        } finally {
          setIsExporting(false);
        }
      },
      []
    );

    /* =========================================================
       REFRESH MONTHLY FACEBOOK REVIEWS
    ========================================================= */

    const refreshMonthlyFacebookReviews = useCallback(
      async (
        query?: AdminMonthlyFacebookReviewListQuery
      ): Promise<boolean> => {
        try {
          setIsRefreshing(true);
          setError(null);

          const [
            reviewsResult,
            statsResult,
          ] = await Promise.all([
            monthlyFacebookReviewService
              .getAllMonthlyFacebookReviews(query),

            monthlyFacebookReviewService
              .getMonthlyFacebookReviewStats(),
          ]);

          if (!reviewsResult || !statsResult) {
            throw new Error(
              "Unable to refresh monthly Facebook review data."
            );
          }

          toast.success(
            "Monthly Facebook reviews refreshed successfully."
          );

          return true;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to refresh monthly Facebook review data."
          );

          setError(message);

          toast.error(
            "Monthly Facebook review refresh failed",
            {
              description: message,
            }
          );

          return false;
        } finally {
          setIsRefreshing(false);
        }
      },
      []
    );

    /* =========================================================
       CLEAR ERROR
    ========================================================= */

    const clearError = useCallback((): void => {
      setError(null);
    }, []);

    /* =========================================================
       RETURN
    ========================================================= */

    return {
      getAllMonthlyFacebookReviews,
      getMonthlyFacebookReviewStats,
      getMonthlyFacebookReviewDetails,
      exportMonthlyFacebookReviews,
      refreshMonthlyFacebookReviews,

      isLoading,
      isRefreshing,
      isExporting,

      error,
      clearError,
    };
  };

export default useMonthlyFacebookReview;
