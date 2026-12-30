
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Download,
  RefreshCw,
  MessageSquareText,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import * as XLSX from "xlsx";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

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
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   ANIMATION VARIANTS
========================================================= */

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.08,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 18,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
};

const headerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -12,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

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
  /* =======================================================
     CUSTOM HOOK
  ======================================================= */

  const {
    getAllMonthlyFacebookReviews,
    getMonthlyFacebookReviewStats,
    getMonthlyFacebookReviewDetails,
    exportMonthlyFacebookReviews,

    isExporting,
  } = useMonthlyFacebookReview();

  /* =======================================================
     FILTER STATES
  ======================================================= */

  const [search, setSearch] = useState("");

  const [reviewMonth, setReviewMonth] = useState("");

  const [rating, setRating] =
    useState<ClientReviewFilterRating>("ALL");

  /* =======================================================
     DATA STATES
  ======================================================= */

  const [reviews, setReviews] =
    useState<ClientReviewTableRecord[]>([]);

  const [stats, setStats] =
    useState<AdminMonthlyFacebookReviewStats>({
      totalReviews: 0,
      averageRating: 0,
      currentMonthReviews: 0,
      highRatedReviews: 0,
    });

  /* =======================================================
     LOADING STATES
  ======================================================= */

  const [isLoading, setIsLoading] =
    useState<boolean>(true);

  const [isRefreshing, setIsRefreshing] =
    useState<boolean>(false);

  const [error, setError] = useState<string | null>(null);

  /* =======================================================
     DETAILS STATES
  ======================================================= */

  const [selectedReview, setSelectedReview] =
    useState<ClientReviewTableRecord | null>(null);

  const [isDetailsOpen, setIsDetailsOpen] =
    useState<boolean>(false);

  /* =======================================================
     BUILD API QUERY
  ======================================================= */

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

  /* =======================================================
     LOAD REVIEWS AND STATISTICS
  ======================================================= */

  const loadReviewData = useCallback(
    async (refresh = false) => {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        setError(null);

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

        if (!reviewsResult || !statsResult) {
          setError(
            "Unable to load client reviews. Please try again."
          );
        }
      } catch {
        setError(
          "Something went wrong while loading client reviews."
        );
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

  /* =======================================================
     INITIAL LOAD AND FILTER CHANGE
  ======================================================= */

  useEffect(() => {
    void loadReviewData();
  }, [loadReviewData]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    setError(null);
    await loadReviewData(true);
  }, [loadReviewData]);

  /* =======================================================
     FILTER HANDLERS
  ======================================================= */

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

  /* =======================================================
     VIEW REVIEW DETAILS
  ======================================================= */

  const handleViewDetails = useCallback(
    async (review: ClientReviewTableRecord) => {
      setIsDetailsOpen(true);
      setSelectedReview(null);

      try {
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
      } catch (error) {
        console.error(
          "Client review details error:",
          error
        );

        setIsDetailsOpen(false);
      }
    },
    [getMonthlyFacebookReviewDetails]
  );

  /* =======================================================
     CLOSE DETAILS
  ======================================================= */

  const handleCloseDetails = useCallback(() => {
    setIsDetailsOpen(false);
    setSelectedReview(null);
  }, []);

  /* =======================================================
     EXPORT REVIEWS TO EXCEL
  ======================================================= */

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

  /* =======================================================
     INITIAL LOADING
  ======================================================= */

  const showInitialSkeleton = isLoading && reviews.length === 0;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute
      allowedRoles={["SUPER_ADMIN", "ADMIN"]}
    >
      <div
        className={`
          ${poppins.className}
          min-h-screen bg-[#F8FAFF]
        `}
      >
        {/* =================================================
            NAVBAR
        ================================================= */}

        <AdminNavbar />

        {/* =================================================
            MAIN CONTENT WRAPPER
        ================================================= */}

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* =================================================
              HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="
              relative w-full overflow-hidden
              border-b border-slate-200/70
              bg-white px-3 py-4
              sm:px-4 lg:px-5 lg:py-5
            "
          >
            {/* DECORATIVE BACKGROUND */}

            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-indigo-50/70 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <MessageSquareText
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Client Monthly Reviews
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Monitor client feedback, ratings and monthly satisfaction.
                  </p>
                </div>
              </div>

              {/* REFRESH BUTTON */}

              <button
                type="button"
                onClick={() => {
                  void handleRefresh();
                }}
                disabled={isRefreshing}
                className="
                  inline-flex h-10 w-fit shrink-0
                  items-center justify-center gap-2
                  rounded-xl border border-indigo-100
                  bg-white px-4
                  text-xs font-semibold text-[#2E3192]
                  shadow-sm transition-all duration-200
                  hover:border-indigo-200 hover:bg-indigo-50
                  hover:shadow-md active:scale-95
                  disabled:cursor-not-allowed disabled:opacity-60
                  sm:text-sm
                "
              >
                <RefreshCw
                  size={15}
                  strokeWidth={2}
                  className={
                    isRefreshing ? "animate-spin" : ""
                  }
                />

                <span>
                  {isRefreshing ? "Refreshing..." : "Refresh"}
                </span>
              </button>
            </div>
          </motion.header>

          {/* =================================================
              ERROR MESSAGE
          ================================================= */}

          {error && (
            <motion.section
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
              className="w-full px-3 pt-3 sm:px-4 lg:px-5"
            >
              <div
                className="
                  flex flex-col gap-3
                  rounded-xl border border-red-200
                  bg-red-50/80 px-4 py-4 shadow-sm
                  sm:flex-row sm:items-center sm:justify-between
                "
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm">
                    <RefreshCw size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-red-700 sm:text-sm">
                      Failed to load client reviews
                    </p>

                    <p className="mt-1 break-words text-xs leading-5 text-red-600 sm:text-sm">
                      {error}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void handleRefresh();
                  }}
                  disabled={isRefreshing}
                  className="
                    inline-flex h-9 w-fit shrink-0
                    items-center justify-center gap-2
                    rounded-lg border border-red-200
                    bg-white px-3
                    text-xs font-semibold text-red-700
                    transition-all duration-200
                    hover:bg-red-100 active:scale-95
                    disabled:cursor-not-allowed disabled:opacity-60
                  "
                >
                  <RefreshCw
                    size={14}
                    strokeWidth={1.8}
                    className={
                      isRefreshing ? "animate-spin" : ""
                    }
                  />

                  Try Again
                </button>
              </div>
            </motion.section>
          )}

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="w-full px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full space-y-3 lg:space-y-3.5"
            >

              {/* =================================================
                  REVIEW STATISTICS
              ================================================= */}

              <motion.div
                variants={itemVariants}
                className="min-w-0"
              >
                <ClientReviewStats
                  totalReviews={stats.totalReviews}
                  averageRating={stats.averageRating}
                  currentMonthReviews={
                    stats.currentMonthReviews
                  }
                  highRatedReviews={
                    stats.highRatedReviews
                  }
                  isLoading={showInitialSkeleton}
                />
              </motion.div>

              {/* =================================================
                  REVIEW FILTERS
              ================================================= */}

              <motion.div
                variants={itemVariants}
                className="min-w-0"
              >
                <ClientReviewFilters
                  search={search}
                  reviewMonth={reviewMonth}
                  rating={rating}
                  onSearchChange={handleSearchChange}
                  onMonthChange={handleMonthChange}
                  onRatingChange={handleRatingChange}
                  onReset={handleResetFilters}
                />
              </motion.div>

              {/* =================================================
                  EXPORT REVIEWS
              ================================================= */}

              <motion.div
                variants={itemVariants}
                className="min-w-0"
              >
                <div
                  className="
                    relative flex flex-col gap-3
                    overflow-hidden rounded-2xl
                    border border-slate-200/80
                    bg-white p-4
                    shadow-[0_2px_10px_rgba(15,23,42,0.025)]
                    transition-all duration-200
                    hover:border-indigo-100
                    sm:flex-row sm:items-center sm:justify-between
                    sm:px-5
                  "
                >
                  {/* DECORATIVE BACKGROUND */}

                  <div className="pointer-events-none absolute -right-8 -top-12 h-32 w-32 rounded-full bg-indigo-50/60 blur-2xl" />

                  <div className="relative flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                      <Download size={19} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-slate-800 sm:text-sm">
                        Export Client Reviews
                      </h3>

                      <p className="mt-1 text-[10px] leading-5 text-slate-500 sm:text-xs">
                        Download filtered client reviews as an Excel file.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      void handleExportReviews();
                    }}
                    disabled={isExporting || isLoading}
                    className="
                      relative inline-flex h-10 shrink-0
                      items-center justify-center gap-2
                      rounded-xl bg-[#2E3192]
                      px-4 text-xs font-semibold text-white
                      shadow-sm shadow-indigo-200
                      transition-all duration-200
                      hover:bg-[#242675] hover:shadow-md
                      active:scale-95
                      disabled:cursor-not-allowed disabled:opacity-60
                    "
                  >
                    {isExporting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Exporting...
                      </>
                    ) : (
                      <>
                        <Download size={15} />
                        Export Excel
                      </>
                    )}
                  </button>
                </div>
              </motion.div>

              {/* =================================================
                  CLIENT REVIEWS TABLE
              ================================================= */}

              <motion.div
                variants={itemVariants}
                whileHover={{ y: -2 }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="min-w-0"
              >
                <ClientReviewTable
                  records={reviews}
                  isLoading={isLoading}
                  onViewDetails={handleViewDetails}
                  onRefresh={handleRefresh}
                />
              </motion.div>

            </motion.div>
          </main>
        </div>

        {/* =================================================
            REVIEW DETAILS MODAL
        ================================================= */}

        <ClientReviewDetailsModal
          review={selectedReview}
          isOpen={isDetailsOpen}
          onClose={handleCloseDetails}
        />

      </div>
    </ProtectedRoute>
  );
}
