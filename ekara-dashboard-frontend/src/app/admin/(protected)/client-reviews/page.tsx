"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { Download } from "lucide-react";
import * as XLSX from "xlsx";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import ClientReviewHeader from "@/src/components/admin/client-reviews/ClientReviewHeader";
import ClientReviewStats from "@/src/components/admin/client-reviews/ClientReviewStats";
import ClientReviewFilters, {
  type ClientReviewFilterRating,
} from "@/src/components/admin/client-reviews/ClientReviewFilters";

import ClientReviewTable, {
  type ClientReviewTableRecord,
} from "@/src/components/admin/client-reviews/ClientReviewTable";

import ClientReviewDetailsModal from "@/src/components/admin/client-reviews/ClientReviewDetailsModal";

import useMonthlyFacebookReview from "@/src/hooks/admin/useMonthlyFacebookReview";

import {
  type AdminMonthlyFacebookReviewClient,
  type AdminMonthlyFacebookReviewListQuery,
  type AdminMonthlyFacebookReviewTableRecord,
  type AdminMonthlyFacebookReviewStats,
} from "@/src/types/admin/MonthlyFacebookReview.types";

/* =========================================================
   HELPERS
========================================================= */

const getCurrentMonth = () => {
  return new Date()
    .toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    })
    .slice(0, 7);
};

const formatReviewMonth = (value: string) => {
  if (!value) return "-";

  const date = new Date(
    `${value.slice(0, 7)}-01T12:00:00`
  );

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

const normalizeReviewMonth = (value: string) => {
  if (!value) return undefined;

  return `${value}-01`;
};

const getClientName = (
  client: AdminMonthlyFacebookReviewClient | null | undefined
): string => {
  return client?.name || "Unknown Client";
};

/* =========================================================
   MAP API REVIEW TO TABLE RECORD
========================================================= */

const mapReviewToTableRecord = (
  review: AdminMonthlyFacebookReviewTableRecord
): ClientReviewTableRecord => {
  const client = review.client;

  return {
    id: review.id,

    uuid: review.uuid,

    client: client
      ? {
          id: client.id,
          uuid: client.uuid,
          name: client.name,
          email: client.email,
          profile_photo: client.profile_photo ?? null,
        }
      : null,

    review_month: review.review_month,

    rating: review.rating,

    review_text: review.review_text,

    heard_about_us: review.heard_about_us,

    selected_emoji: review.selected_emoji,

    submitted_at: review.submitted_at,
  };
};

/* =========================================================
   COMPONENT
========================================================= */

export default function AdminClientReviewsPage() {
  /* =========================================================
     CUSTOM HOOK
  ========================================================= */

  const {
    getAllMonthlyFacebookReviews,
    getMonthlyFacebookReviewStats,
    getMonthlyFacebookReviewDetails,
    exportMonthlyFacebookReviews,

    isExporting,
  } = useMonthlyFacebookReview();

  /* =========================================================
     FILTER STATES
  ========================================================= */

  const [search, setSearch] = useState("");

  const [reviewMonth, setReviewMonth] = useState("");

  const [rating, setRating] =
    useState<ClientReviewFilterRating>("ALL");

  /* =========================================================
     DATA STATES
  ========================================================= */

  const [reviews, setReviews] =
    useState<ClientReviewTableRecord[]>([]);

  const [stats, setStats] =
    useState<AdminMonthlyFacebookReviewStats>({
      totalReviews: 0,
      averageRating: 0,
      currentMonthReviews: 0,
      highRatedReviews: 0,
    });

  /* =========================================================
     LOADING STATES
  ========================================================= */

  const [isLoading, setIsLoading] =
    useState<boolean>(true);

  const [isRefreshing, setIsRefreshing] =
    useState<boolean>(false);

  /* =========================================================
     DETAILS STATES
  ========================================================= */

  const [selectedReview, setSelectedReview] =
    useState<ClientReviewTableRecord | null>(null);

  const [isDetailsOpen, setIsDetailsOpen] =
    useState<boolean>(false);

  /* =========================================================
     BUILD API QUERY
  ========================================================= */

  const buildReviewQuery =
    useCallback((): AdminMonthlyFacebookReviewListQuery => {
      return {
        page: 1,

        limit: 100,

        search: search.trim(),

        review_month: normalizeReviewMonth(reviewMonth),

        rating:
          rating === "ALL"
            ? "ALL"
            : Number(rating),

        sortBy: "review_month",

        sortOrder: "DESC",
      };
    }, [search, reviewMonth, rating]);

  /* =========================================================
     LOAD REVIEWS AND STATISTICS
  ========================================================= */

  const loadReviewData = useCallback(
    async (refresh = false) => {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        const query = buildReviewQuery();

        const [
          reviewsResult,
          statsResult,
        ] = await Promise.all([
          getAllMonthlyFacebookReviews(query),

          getMonthlyFacebookReviewStats(),
        ]);

        if (reviewsResult) {
          setReviews(
            reviewsResult.rows.map(
              mapReviewToTableRecord
            )
          );
        }

        if (statsResult) {
          setStats(statsResult);
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [
      buildReviewQuery,
      getAllMonthlyFacebookReviews,
      getMonthlyFacebookReviewStats,
    ]
  );

  /* =========================================================
     INITIAL LOAD AND FILTER CHANGE
  ========================================================= */

  useEffect(() => {
    void loadReviewData();
  }, [loadReviewData]);

  /* =========================================================
     REFRESH
  ========================================================= */

  const handleRefresh = useCallback(() => {
    void loadReviewData(true);
  }, [loadReviewData]);

  /* =========================================================
     FILTER HANDLERS
  ========================================================= */

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
    },
    []
  );

  const handleMonthChange = useCallback(
    (value: string) => {
      setReviewMonth(value);
    },
    []
  );

  const handleRatingChange = useCallback(
    (value: ClientReviewFilterRating) => {
      setRating(value);
    },
    []
  );

  const handleResetFilters = useCallback(() => {
    setSearch("");
    setReviewMonth("");
    setRating("ALL");
  }, []);

  /* =========================================================
     VIEW REVIEW DETAILS
  ========================================================= */

  const handleViewDetails = useCallback(
    async (review: ClientReviewTableRecord) => {
      setIsDetailsOpen(true);
      setSelectedReview(null);

      const result =
        await getMonthlyFacebookReviewDetails(
          review.uuid
        );

      if (result) {
        setSelectedReview(
          mapReviewToTableRecord(result)
        );
      } else {
        setIsDetailsOpen(false);
      }
    },
    [getMonthlyFacebookReviewDetails]
  );

  /* =========================================================
     CLOSE DETAILS
  ========================================================= */

  const handleCloseDetails = useCallback(() => {
    setIsDetailsOpen(false);
    setSelectedReview(null);
  }, []);

  /* =========================================================
     EXPORT REVIEWS TO EXCEL
  ========================================================= */

  const handleExportReviews = useCallback(
    async () => {
      try {
        const result =
          await exportMonthlyFacebookReviews({
            search: search.trim(),

            review_month:
              normalizeReviewMonth(reviewMonth),

            rating:
              rating === "ALL"
                ? "ALL"
                : Number(rating),
          });

        if (!result || !result.rows.length) {
          return;
        }

        const excelData = result.rows.map((review) => ({
          "Client Name":
            getClientName(review.client),

          "Email":
            review.client?.email || "",

          "Review Month":
            formatReviewMonth(review.review_month),

          "Rating":
            review.rating,

          "Review":
            review.review_text,

          "Heard About EKARA":
            review.heard_about_us,

          "Selected Emoji":
            review.selected_emoji,

          "Submitted Date":
            review.submitted_at
              ? new Date(review.submitted_at).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Kolkata",
                })
              : "",
        }));

        const worksheet =
          XLSX.utils.json_to_sheet(excelData);

        worksheet["!cols"] = [
          { wch: 28 },
          { wch: 30 },
          { wch: 20 },
          { wch: 12 },
          { wch: 65 },
          { wch: 25 },
          { wch: 18 },
          { wch: 25 },
        ];

        const workbook =
          XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
          workbook,
          worksheet,
          "Client Reviews"
        );

        const fileName =
          `EKARA_Client_Reviews_${getCurrentMonth()}.xlsx`;

        XLSX.writeFile(workbook, fileName);
      } catch (error) {
        console.error(
          "Client reviews export error:",
          error
        );
      }
    },
    [
      exportMonthlyFacebookReviews,
      search,
      reviewMonth,
      rating,
    ]
  );

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <ProtectedRoute
      allowedRoles={["SUPER_ADMIN", "ADMIN"]}
    >
      <div className="min-h-screen bg-slate-50">

        {/* NAVBAR */}

        <AdminNavbar />

        <main className="w-full">
          <div className="mx-auto w-full max-w-[1700px] space-y-5 px-4 py-6 sm:px-5 lg:px-6 xl:px-8">

            {/* HEADER */}

            <ClientReviewHeader
              onRefresh={handleRefresh}
              isRefreshing={isRefreshing}
            />

            {/* STATISTICS */}

            <ClientReviewStats
              totalReviews={stats.totalReviews}
              averageRating={stats.averageRating}
              currentMonthReviews={
                stats.currentMonthReviews
              }
              highRatedReviews={
                stats.highRatedReviews
              }
              isLoading={isLoading}
            />

            {/* FILTERS */}

            <ClientReviewFilters
              search={search}
              reviewMonth={reviewMonth}
              rating={rating}
              onSearchChange={handleSearchChange}
              onMonthChange={handleMonthChange}
              onRatingChange={handleRatingChange}
              onReset={handleResetFilters}
            />

            {/* EXPORT REVIEWS */}

            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Export Client Reviews
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Download filtered client reviews as an Excel file.
                </p>
              </div>

              <button
                type="button"
                onClick={handleExportReviews}
                disabled={
                  isExporting || isLoading
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#242675] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isExporting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />

                    Exporting...
                  </>
                ) : (
                  <>
                    <Download size={17} />

                    Export Excel
                  </>
                )}
              </button>

            </div>

            {/* CLIENT REVIEWS TABLE */}

            <ClientReviewTable
              records={reviews}
              isLoading={isLoading}
              onViewDetails={handleViewDetails}
              onRefresh={handleRefresh}
            />

          </div>
        </main>

        {/* REVIEW DETAILS MODAL */}

        <ClientReviewDetailsModal
          review={selectedReview}
          isOpen={isDetailsOpen}
          onClose={handleCloseDetails}
        />

      </div>
    </ProtectedRoute>
  );
}