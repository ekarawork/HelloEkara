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
  Clapperboard,
  Clock3,
  UserRound,
  Users,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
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
import SocialCalendarShootScheduleDetails from "@/src/components/client/social-calendar/SocialCalendarShootScheduleDetails";
import useSocialCalendar from "@/src/hooks/client/useSocialCalendar";
import useShootSchedule from "@/src/hooks/client/useShootSchedule";

import {
  ClientSocialCalendarPost,
  SocialCalendarContentType,
  SocialCalendarPlatform,
  SocialCalendarStatus,
} from "@/src/types/client/socialCalendar.types";
import type {
  ClientShootSchedule,
} from "@/src/types/client/shootSchedule.types";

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

    const [shootStatus, setShootStatus] =
  useState<ClientShootSchedule["status"] | undefined>(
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

  const [shootSchedules, setShootSchedules] =
  useState<ClientShootSchedule[]>([]);

const [selectedShootSchedule, setSelectedShootSchedule] =
  useState<ClientShootSchedule | null>(null);

const [isShootDetailsOpen, setIsShootDetailsOpen] =
  useState<boolean>(false);

  const [
  shootToApprove,
  setShootToApprove,
] = useState<ClientShootSchedule | null>(null);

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

const {
  getShootSchedules,
  getShootSchedule,
  approveShootSchedule,

  isLoading: isShootLoading,
  isDetailsLoading: isShootDetailsLoading,

  isApproving: isApprovingShoot,
  approvingShootUuid,

  error: shootError,
  clearError: clearShootError,
} = useShootSchedule();


const isCalendarLoading = isLoading || isShootLoading;
  /* =======================================================
     MONTH RANGE
  ======================================================= */

  const monthRange = useMemo(() => {
    return {
      startDate: getMonthStart(currentDate),
      endDate: getMonthEnd(currentDate),
    };
  }, [currentDate]);

  /* =========================================================
   LOAD SHOOT SCHEDULES
========================================================= */

const loadShootSchedules = useCallback(async () => {
  const data = await getShootSchedules({
    start_date: monthRange.startDate,
    end_date: monthRange.endDate,
    page: 1,
    limit: 100,
  });

  setShootSchedules(data?.rows ?? []);
}, [
  getShootSchedules,
  monthRange.startDate,
  monthRange.endDate,
]);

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

  useEffect(() => {
  void loadShootSchedules();
}, [loadShootSchedules]);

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
  clearError();
  clearShootError();

  void loadCalendarData();
  void loadShootSchedules();
}, [
  clearError,
  clearShootError,
  loadCalendarData,
  loadShootSchedules,
]);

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

  const handleShootStatusChange = useCallback(
  (value?: ClientShootSchedule["status"]) => {
    clearShootError();
    setShootStatus(value);
  },
  [clearShootError]
);

const handleResetFilters = useCallback(() => {
  clearError();
  clearShootError();

  setPlatform(undefined);
  setStatus(undefined);
  setContentType(undefined);
  setShootStatus(undefined);
}, [clearError, clearShootError]);

  /* =======================================================
     ACTIVE FILTERS
  ======================================================= */

const hasActiveFilters =
  Boolean(platform) ||
  Boolean(status) ||
  Boolean(contentType) ||
  Boolean(shootStatus);

  const filteredShootSchedules = useMemo(() => {
  if (!shootStatus) {
    return shootSchedules;
  }

  return shootSchedules.filter(
    (schedule) => schedule.status === shootStatus
  );
}, [shootSchedules, shootStatus]);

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
   SHOOT SCHEDULE DETAILS
======================================================= */

const handleViewShootSchedule = useCallback(
  (schedule: ClientShootSchedule) => {
    setSelectedShootSchedule(schedule);
    setIsShootDetailsOpen(true);
  },
  []
);

const handleCloseShootDetails = useCallback(() => {
  setIsShootDetailsOpen(false);
  setSelectedShootSchedule(null);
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
   OPEN SHOOT APPROVAL CONFIRMATION
======================================================= */

const handleApproveShootSchedule = useCallback(
  (schedule: ClientShootSchedule) => {
    if (
      schedule.status !== "pending" ||
      isApprovingShoot
    ) {
      return;
    }

    setShootToApprove(schedule);
  },
  [isApprovingShoot]
);

/* =======================================================
   CLOSE SHOOT APPROVAL CONFIRMATION
======================================================= */

const handleCloseShootApproval = useCallback(() => {
  if (isApprovingShoot) return;

  setShootToApprove(null);
}, [isApprovingShoot]);

/* =======================================================
   CONFIRM SHOOT APPROVAL
======================================================= */

const handleConfirmShootApproval = useCallback(
  async (): Promise<void> => {
    if (!shootToApprove || isApprovingShoot) {
      return;
    }

    const updatedSchedule =
      await approveShootSchedule(
        shootToApprove.uuid
      );

    if (!updatedSchedule) {
      return;
    }

    // Update calendar immediately.
    setShootSchedules((previousSchedules) =>
      previousSchedules.map((schedule) =>
        schedule.uuid === updatedSchedule.uuid
          ? updatedSchedule
          : schedule
      )
    );

    // Update details modal if currently open.
    setSelectedShootSchedule((previousSchedule) => {
      if (
        previousSchedule?.uuid === updatedSchedule.uuid
      ) {
        return updatedSchedule;
      }

      return previousSchedule;
    });

    // Close confirmation modal.
    setShootToApprove(null);

    // Refresh schedules from backend.
    await loadShootSchedules();
  },
  [
    shootToApprove,
    isApprovingShoot,
    approveShootSchedule,
    loadShootSchedules,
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

{/* MAIN PAGE - DYNAMIC SIDEBAR SPACING */}

<div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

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
                disabled={isCalendarLoading}
                className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <RefreshCw
                  size={15}
                  strokeWidth={2}
                 className={
                    isCalendarLoading ? "animate-spin" : ""
                  }
                />

                <span>
  {isCalendarLoading ? "Refreshing..." : "Refresh"}
</span>
              </button>

            </div>
          </motion.header>

          {/* =================================================
              ERROR ALERT
          ================================================= */}

          {(error || shootError) && !isCalendarLoading && (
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
                      {error || shootError}
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isCalendarLoading}
                  className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={14}
                    strokeWidth={1.8}
                    className={
                      isCalendarLoading ? "animate-spin" : ""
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
                isLoading={isCalendarLoading}
                onPreviousMonth={handlePreviousMonth}
                onNextMonth={handleNextMonth}
                onToday={handleToday}
                onRefresh={handleRefresh}
              />
            </motion.div>

            {/* LOADING */}

            {isCalendarLoading &&
 posts.length === 0 &&
 shootSchedules.length === 0 ? (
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
                    shootStatus={shootStatus}

                    onPlatformChange={handlePlatformChange}
                    onStatusChange={handleStatusChange}
                    onContentTypeChange={handleContentTypeChange}
                    onShootStatusChange={handleShootStatusChange}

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

                      {posts.length > 0 || filteredShootSchedules.length > 0 ? (
                        <SocialCalendarCalendar
                          currentDate={currentDate}
                          posts={posts}
                          shootSchedules={filteredShootSchedules}

                          onViewPost={handlePostClick}
                          onApprovePost={handleApprovePost}

                          onViewShootSchedule={handleViewShootSchedule}

                          onApproveShootSchedule={
                            handleApproveShootSchedule
                          }

                          isApproving={isApproving}
                          approvingPostUuid={approvingPostUuid}

                          isApprovingShoot={isApprovingShoot}
                          approvingShootUuid={approvingShootUuid}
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
              {/* =================================================
            SHOOT SCHEDULE DETAILS MODAL
        ================================================= */}

        {isShootDetailsOpen && selectedShootSchedule && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                handleCloseShootDetails();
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
              role="dialog"
              aria-modal="true"
              aria-labelledby="shoot-schedule-details-title"
              className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              {/* MODAL HEADER */}

              <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192]">
                    <Clapperboard
                      size={18}
                      strokeWidth={1.8}
                    />
                  </div>

                  <div className="min-w-0">

                    <h2
                      id="shoot-schedule-details-title"
                      className="text-sm font-semibold text-slate-900 sm:text-base"
                    >
                      Shoot Schedule Details
                    </h2>

                    <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
                      View your shoot schedule information
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={handleCloseShootDetails}
                  aria-label="Close shoot schedule details"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2E3192]/10"
                >
                  <X size={17} />
                </button>

              </div>

              {/* MODAL CONTENT */}

              <div className="task-scroll max-h-[calc(90vh-73px)] overflow-y-auto bg-[#FAFBFF] px-4 py-5 sm:px-5">

                <SocialCalendarShootScheduleDetails
                  schedule={selectedShootSchedule}
                  onApprove={() =>
                    handleApproveShootSchedule(
                      selectedShootSchedule
                    )
                  }
                  isApproving={
                    isApprovingShoot &&
                    approvingShootUuid ===
                      selectedShootSchedule.uuid
                  }
                />

              </div>

            </motion.div>
          </div>
        )}
        {/* =================================================
    SHOOT APPROVAL CONFIRMATION MODAL
================================================= */}

{shootToApprove && (
  <div
    className="
      fixed inset-0 z-[60]
      flex items-center justify-center
      bg-slate-950/50 px-4 py-6
      backdrop-blur-sm
    "
    onMouseDown={(event) => {
      if (
        event.target === event.currentTarget &&
        !isApprovingShoot
      ) {
        handleCloseShootApproval();
      }
    }}
  >
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.95,
        y: 12,
      }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
      }}
      transition={{
        duration: 0.2,
        ease: "easeOut",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="approve-shoot-title"
      className="
        w-full max-w-md overflow-hidden
        rounded-2xl border border-slate-200
        bg-white shadow-2xl
      "
    >
      {/* HEADER */}

      <div
        className="
          flex items-center justify-between
          border-b border-slate-100 px-5 py-4
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-10 w-10 items-center
              justify-center rounded-xl
              bg-emerald-50 text-emerald-600
            "
          >
            <CheckCircle2 size={21} />
          </div>

          <div>
            <h2
              id="approve-shoot-title"
              className="
                text-base font-semibold
                text-slate-900
              "
            >
              Confirm Shoot Schedule
            </h2>

            <p className="text-xs text-slate-500">
              Shoot schedule approval
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCloseShootApproval}
          disabled={isApprovingShoot}
          aria-label="Close approval confirmation"
          className="
            flex h-8 w-8 items-center
            justify-center rounded-lg
            border border-slate-200
            text-slate-500 hover:bg-slate-50
            disabled:opacity-50
          "
        >
          <X size={16} />
        </button>
      </div>

      {/* CONTENT */}

      <div className="space-y-4 px-5 py-5">
        <div
          className="
            flex items-start gap-3 rounded-xl
            border border-amber-200
            bg-amber-50 p-3
          "
        >
          <AlertTriangle
            size={19}
            className="
              mt-0.5 shrink-0 text-amber-600
            "
          />

          <p
            className="
              text-sm leading-6 text-amber-800
            "
          >
            Are you sure you want to confirm
            this shoot schedule?
          </p>
        </div>

        <div
          className="
            space-y-3 rounded-xl border
            border-slate-200 bg-slate-50 p-4
          "
        >
          <div className="flex items-center gap-2">
            <CalendarDays
              size={16}
              className="text-[#2E3192]"
            />

            <span className="text-sm text-slate-700">
              {shootToApprove.start_date?.slice(0, 10)}
              {" - "}
              {shootToApprove.end_date?.slice(0, 10)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock3
              size={16}
              className="text-[#2E3192]"
            />

            <span className="text-sm text-slate-700">
              {shootToApprove.start_time || "--:--"}
              {" - "}
              {shootToApprove.end_time || "--:--"}
            </span>
          </div>
        </div>

        <p className="text-xs leading-5 text-slate-500">
          After confirmation, the schedule status
          will change from pending to confirmed.
        </p>
      </div>

      {/* ACTIONS */}

      <div
        className="
          flex items-center justify-end gap-2
          border-t border-slate-100
          bg-slate-50 px-5 py-4
        "
      >
        <button
          type="button"
          onClick={handleCloseShootApproval}
          disabled={isApprovingShoot}
          className="
            rounded-xl border border-slate-200
            bg-white px-4 py-2.5 text-sm
            font-semibold text-slate-600
            hover:bg-slate-100
            disabled:opacity-50
          "
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleConfirmShootApproval}
          disabled={isApprovingShoot}
          className="
            inline-flex items-center justify-center
            gap-2 rounded-xl bg-emerald-600
            px-4 py-2.5 text-sm font-semibold
            text-white shadow-sm transition
            hover:bg-emerald-700
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        >
          {isApprovingShoot ? (
            <>
              <Loader2
                size={16}
                className="animate-spin"
              />
              Confirming...
            </>
          ) : (
            <>
              <CheckCircle2 size={16} />
              Confirm Schedule
            </>
          )}
        </button>
      </div>
    </motion.div>
  </div>
)}
    </ClientPortalGuard>
  );
}