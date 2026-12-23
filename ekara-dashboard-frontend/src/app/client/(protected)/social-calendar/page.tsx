"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  RefreshCw,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ClientNavbar from "@/src/components/client/ClientNavbar";
import ClientPortalGuard from "@/src/components/admin/auth/ClientPortalGuard";

import SocialCalendarToolbar from "@/src/components/client/social-calendar/SocialCalendarToolbar";
import SocialCalendarFilters from "@/src/components/client/social-calendar/SocialCalendarFilters";
import SocialCalendarCalendar from "@/src/components/client/social-calendar/SocialCalendarCalendar";
import SocialCalendarPostDetails from "@/src/components/client/social-calendar/SocialCalendarPostDetails";
import SocialCalendarSkeleton from "@/src/components/client/social-calendar/SocialCalendarSkeleton";
import SocialCalendarEmpty from "@/src/components/client/social-calendar/SocialCalendarEmpty";
import SocialCalendarInstagramPreview from "@/src/components/client/social-calendar/SocialCalendarInstagramPreview";

import useSocialCalendar from "@/src/hooks/client/useSocialCalendar";

import {
  ClientSocialCalendarPost,
  SocialCalendarContentType,
  SocialCalendarPlatform,
  SocialCalendarStatus,
} from "@/src/types/client/socialCalendar.types";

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
      staggerChildren: 0.1,
      delayChildren: 0.06,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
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
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

/* =========================================================
   HELPERS
========================================================= */

const getMonthStart = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  return `${year}-${month}-01`;
};

const getMonthEnd = (date: Date): string => {
  const year = date.getFullYear();
  const month = date.getMonth();

  const lastDay = new Date(
    year,
    month + 1,
    0
  ).getDate();

  return `${year}-${String(month + 1).padStart(
    2,
    "0"
  )}-${String(lastDay).padStart(2, "0")}`;
};

/* =========================================================
   PAGE
========================================================= */

export default function ClientSocialCalendarPage() {
  /* =======================================================
     STATE
  ======================================================= */

  const [currentDate, setCurrentDate] =
    useState<Date>(new Date());

  const [platform, setPlatform] =
    useState<SocialCalendarPlatform | undefined>(
      undefined
    );

  const [status, setStatus] =
    useState<SocialCalendarStatus | undefined>(
      undefined
    );

  const [contentType, setContentType] =
    useState<SocialCalendarContentType | undefined>(
      undefined
    );

  const [selectedPost, setSelectedPost] =
    useState<ClientSocialCalendarPost | null>(
      null
    );

  const [isDetailsOpen, setIsDetailsOpen] =
    useState<boolean>(false);

  const [posts, setPosts] = useState<
    ClientSocialCalendarPost[]
  >([]);

  /* =======================================================
     SOCIAL CALENDAR HOOK
  ======================================================= */

  const {
    getSocialCalendarDashboard,
    approveSocialCalendarPost,
    isLoading,
    isApproving,
    approvingPostUuid,
    error,
    clearError,
  } = useSocialCalendar();

  /* =======================================================
     MONTH RANGE
  ======================================================= */

  const monthRange = useMemo(() => {
    return {
      startDate: getMonthStart(currentDate),
      endDate: getMonthEnd(currentDate),
    };
  }, [currentDate]);

  /* =======================================================
     LOAD CALENDAR DATA
  ======================================================= */

  const loadCalendarData = useCallback(
    async () => {
      const data =
        await getSocialCalendarDashboard({
          startDate: monthRange.startDate,
          endDate: monthRange.endDate,
          platform,
          status,
          contentType,
        });

      if (data) {
        setPosts(data.rows);
      } else {
        setPosts([]);
      }
    },
    [
      getSocialCalendarDashboard,
      monthRange.startDate,
      monthRange.endDate,
      platform,
      status,
      contentType,
    ]
  );

  /* =======================================================
     INITIAL / FILTER / MONTH FETCH
  ======================================================= */

  useEffect(() => {
    void loadCalendarData();
  }, [loadCalendarData]);

  /* =======================================================
     MONTH NAVIGATION
  ======================================================= */

  const handlePreviousMonth = useCallback(() => {
    clearError();

    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() - 1,
        1
      );
    });
  }, [clearError]);

  const handleNextMonth = useCallback(() => {
    clearError();

    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() + 1,
        1
      );
    });
  }, [clearError]);

  const handleToday = useCallback(() => {
    clearError();

    setCurrentDate(new Date());
  }, [clearError]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(() => {
    void loadCalendarData();
  }, [loadCalendarData]);

  /* =======================================================
     FILTERS
  ======================================================= */

  const handlePlatformChange = useCallback(
    (value?: SocialCalendarPlatform) => {
      clearError();
      setPlatform(value);
    },
    [clearError]
  );

  const handleStatusChange = useCallback(
    (value?: SocialCalendarStatus) => {
      clearError();
      setStatus(value);
    },
    [clearError]
  );

  const handleContentTypeChange = useCallback(
    (value?: SocialCalendarContentType) => {
      clearError();
      setContentType(value);
    },
    [clearError]
  );

  const handleResetFilters = useCallback(() => {
    clearError();

    setPlatform(undefined);
    setStatus(undefined);
    setContentType(undefined);
  }, [clearError]);

  /* =======================================================
     ACTIVE FILTERS
  ======================================================= */

  const hasActiveFilters =
    Boolean(platform) ||
    Boolean(status) ||
    Boolean(contentType);

  /* =======================================================
     POST DETAILS
  ======================================================= */

  const handlePostClick = useCallback(
    (post: ClientSocialCalendarPost) => {
      setSelectedPost(post);
      setIsDetailsOpen(true);
    },
    []
  );

  const handleCloseDetails = useCallback(() => {
    setIsDetailsOpen(false);
    setSelectedPost(null);
  }, []);

  /* =======================================================
     APPROVE POST
  ======================================================= */

  const handleApprovePost = useCallback(
    async (uuid: string): Promise<void> => {
      const updatedPost =
        await approveSocialCalendarPost(uuid);

      if (!updatedPost) {
        return;
      }

      // Update selected post in modal immediately.
      setSelectedPost((previousPost) => {
        if (previousPost?.uuid === updatedPost.uuid) {
          return updatedPost;
        }

        return previousPost;
      });

      // Update calendar posts.
      setPosts((previousPosts) => {
        if (status === "draft") {
          return previousPosts.filter(
            (post) => post.uuid !== updatedPost.uuid
          );
        }

        return previousPosts.map((post) =>
          post.uuid === updatedPost.uuid
            ? updatedPost
            : post
        );
      });

      // Refresh calendar data from backend.
      await loadCalendarData();
    },
    [
      approveSocialCalendarPost,
      status,
      loadCalendarData,
    ]
  );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ClientPortalGuard>
      <div
        className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}
      >
        {/* =================================================
            NAVBAR
        ================================================= */}

        <ClientNavbar />

        {/* =================================================
            MAIN PAGE - SIDEBAR OFFSET
        ================================================= */}

        <div className="w-full min-w-0 lg:pl-[72px]">

          {/* =================================================
              HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-4 py-5 sm:px-5 lg:px-6 lg:py-6"
          >
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <CalendarDays
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">

                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Social Calendar
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Plan, organize and manage your social media content.
                  </p>

                </div>

              </div>

              {/* REFRESH */}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={isLoading}
                className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <RefreshCw
                  size={15}
                  strokeWidth={2}
                  className={
                    isLoading ? "animate-spin" : ""
                  }
                />

                <span>
                  {isLoading ? "Refreshing..." : "Refresh"}
                </span>
              </button>

            </div>
          </motion.header>

          {/* =================================================
              ERROR ALERT
          ================================================= */}

          {error && !isLoading && (
            <motion.section
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
              className="w-full px-4 pt-5 sm:px-5 lg:px-6"
            >
              <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

                <div className="flex min-w-0 items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm">
                    <AlertCircle size={18} />
                  </div>

                  <div className="min-w-0">

                    <p className="text-xs font-bold text-red-700 sm:text-sm">
                      Failed to load Social Calendar
                    </p>

                    <p className="mt-1 break-words text-xs leading-5 text-red-600 sm:text-sm">
                      {error}
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isLoading}
                  className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={14}
                    strokeWidth={1.8}
                    className={
                      isLoading ? "animate-spin" : ""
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

          <main className="w-full min-w-0 px-4 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-6 lg:pt-7">

            {/* TOOLBAR */}

            <motion.div
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              className="mb-5"
            >
              <SocialCalendarToolbar
                currentDate={currentDate}
                isLoading={isLoading}
                onPreviousMonth={handlePreviousMonth}
                onNextMonth={handleNextMonth}
                onToday={handleToday}
                onRefresh={handleRefresh}
              />
            </motion.div>

            {/* LOADING */}

            {isLoading && posts.length === 0 ? (
              <SocialCalendarSkeleton />
            ) : (

              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full"
              >

                {/* =================================================
                    THREE COLUMN LAYOUT
                ================================================= */}

<div className="grid w-full grid-cols-1 items-start gap-5 xl:h-screen xl:min-h-[950px] xl:grid-cols-[250px_minmax(0,1fr)_380px] xl:grid-rows-[minmax(0,1fr)] xl:items-stretch xl:gap-5">
            
                  {/* =================================================
                      LEFT - FILTERS
                  ================================================= */}

                  <motion.aside
                    variants={itemVariants}
                    className="h-full min-h-0 min-w-0"
                  >
                    <SocialCalendarFilters
                      currentDate={currentDate}
                      onDateChange={setCurrentDate}
                      platform={platform}
                      status={status}
                      contentType={contentType}
                      onPlatformChange={handlePlatformChange}
                      onStatusChange={handleStatusChange}
                      onContentTypeChange={handleContentTypeChange}
                      onReset={handleResetFilters}
                    />
                  </motion.aside>

                  {/* =================================================
                      CENTER - CALENDAR
                  ================================================= */}

<motion.section
  variants={itemVariants}
  className="flex h-full min-h-0 min-w-0 flex-col"
>
  <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col transition-all duration-200 xl:hover:-translate-y-0.5">

                      {posts.length > 0 ? (
                        <SocialCalendarCalendar
                          currentDate={currentDate}
                          posts={posts}
                          onViewPost={handlePostClick}
                          onApprovePost={handleApprovePost}
                          isApproving={isApproving}
                          approvingPostUuid={approvingPostUuid}
                        />
                      ) : (
                        <SocialCalendarEmpty
                          hasFilters={hasActiveFilters}
                          onReset={
                            hasActiveFilters
                              ? handleResetFilters
                              : undefined
                          }
                        />
                      )}

                    </div>
                  </motion.section>

                  {/* =================================================
                      RIGHT - INSTAGRAM PREVIEW
                  ================================================= */}

                  <motion.aside
                    variants={itemVariants}
                    className="h-full min-h-0 min-w-0"
                  >
                    <div className="h-full min-h-0">

                      <SocialCalendarInstagramPreview
                        posts={posts}
                        onViewPost={handlePostClick}
                      />

                    </div>
                  </motion.aside>

                </div>

              </motion.div>
            )}

          </main>
        </div>

        {/* =================================================
            POST DETAILS MODAL
        ================================================= */}

        {isDetailsOpen && selectedPost && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget
              ) {
                handleCloseDetails();
              }
            }}
          >
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.96,
                y: 12,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              transition={{
                duration: 0.25,
                ease: "easeOut",
              }}
              className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >

              {/* MODAL HEADER */}

              <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
                    <CalendarDays
                      size={17}
                      strokeWidth={1.8}
                    />
                  </div>

                  <div>

                    <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
                      Post Details
                    </h2>

                    <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
                      View social media post information
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={handleCloseDetails}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2E3192]/10"
                  aria-label="Close post details"
                >
                  <span className="text-lg leading-none">
                    ×
                  </span>
                </button>

              </div>

              {/* MODAL CONTENT */}

              <div className="task-scroll max-h-[calc(90vh-73px)] overflow-y-auto bg-[#FAFBFF] px-4 py-5 sm:px-5">

                <SocialCalendarPostDetails
                  post={selectedPost}
                  onApprove={handleApprovePost}
                  isApproving={
                    isApproving &&
                    approvingPostUuid === selectedPost.uuid
                  }
                />

              </div>

            </motion.div>
          </div>
        )}

      </div>
    </ClientPortalGuard>
  );
}