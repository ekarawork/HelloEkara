
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
  LayoutDashboard,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import DashboardStats from "@/src/components/admin/dashboard/DashboardStats";
import DailyPerformanceCharts from "@/src/components/admin/dashboard/DailyPerformanceCharts";
import ClientOverview from "@/src/components/admin/dashboard/ClientOverview";
import IndividualClientPerformance from "@/src/components/admin/dashboard/IndividualClientPerformance";
import TodaySharedNotes from "@/src/components/admin/dashboard/TodaySharedNotes";
import useSharedNote from "@/src/hooks/common/useSharedNote";
import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import useDashboard from "@/src/hooks/admin/useDashboard";

import {
  DashboardResponseData,
} from "@/src/types/admin/dashboard.types";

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
   COMPONENT
========================================================= */

export default function DashboardPage() {

  /* =======================================================
     DASHBOARD HOOK
  ======================================================= */

  const {
    getDashboardData,
    isLoading: isDashboardLoading,
  } = useDashboard();


  /* =======================================================
     SHARED NOTES HOOK
  ======================================================= */

  const {
    notes: sharedNotes,
    getAllSharedNotes,
    isLoading: isNotesLoading,
  } = useSharedNote();


  /* =======================================================
     DASHBOARD STATE
  ======================================================= */

  const [dashboardData, setDashboardData] =
    useState<DashboardResponseData | null>(null);

  const [error, setError] = useState<string | null>(null);

  /* =======================================================
     FETCH DASHBOARD
  ======================================================= */

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await getDashboardData({
        days: 365,
      });

      if (data) {
        setDashboardData(data);
        setError(null);
      } else {
        setError("Unable to load dashboard data. Please try again.");
      }
    } catch {
      setError("Something went wrong while loading the dashboard.");
    }
  }, [getDashboardData]);

  /* =======================================================
     INITIAL FETCH
  ======================================================= */

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  /* =======================================================
   FETCH TODAY'S SHARED NOTES
======================================================= */

useEffect(() => {
  void getAllSharedNotes({});
}, [getAllSharedNotes]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    setError(null);
    await fetchDashboard();
  }, [fetchDashboard]);

  /* =======================================================
     INITIAL LOADING
  ======================================================= */

const showInitialSkeleton =
  isDashboardLoading && !dashboardData;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["SUPER_ADMIN", "ADMIN"]}>
      <div className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}>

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
className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-3 py-4 sm:px-4 lg:px-5 lg:py-5"
          >
            {/* Decorative Background */}

            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-indigo-50/70 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <LayoutDashboard size={21} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Dashboard
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Monitor your agency performance and manage client accounts.
                  </p>
                </div>
              </div>

              {/* REFRESH BUTTON */}

              <button
                type="button"
                onClick={() => {
                  void handleRefresh();
                }}
                disabled={isDashboardLoading}
                className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <RefreshCw
                  size={15}
                  strokeWidth={2}
                  className={isDashboardLoading  ? "animate-spin" : ""}
                />

                <span>
                  {isDashboardLoading  ? "Refreshing..." : "Refresh"}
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
              <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm">
                    <RefreshCw size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-red-700 sm:text-sm">
                      Failed to load dashboard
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
                  disabled={isDashboardLoading }
                  className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={14}
                    strokeWidth={1.8}
                    className={isDashboardLoading  ? "animate-spin" : ""}
                  />

                  Try Again
                </button>
              </div>
            </motion.section>
          )}

          {/* =================================================
              DASHBOARD CONTENT
          ================================================= */}

<main className="w-full px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

{/* =================================================
    TODAY'S SHARED NOTES
================================================= */}

<div className="mb-3 lg:mb-4">

  <TodaySharedNotes
    notes={sharedNotes}
    isLoading={isNotesLoading}
  />

</div>

            {showInitialSkeleton ? (
<div className="space-y-2 lg:space-y-3">

                <DashboardStats
                  stats={null}
                  isLoading={true}
                />

                <DailyPerformanceCharts
                  dailyPerformance={null}
                  isLoading={true}
                />

                <ClientOverview
                  clients={[]}
                  clientPerformance={[]}
                  stats={null}
                  isLoading={true}
                />

                <IndividualClientPerformance
                  clientPerformance={[]}
                  isLoading={true}
                />

              </div>
            ) : (
              <motion.div
  variants={containerVariants}
  initial="hidden"
  animate="visible"
  className="w-full space-y-1.5 lg:space-y-2"
>


                {/* =================================================
                    DASHBOARD STATS
                ================================================= */}

                <motion.div variants={itemVariants}>
                  <DashboardStats
                    stats={dashboardData?.stats ?? null}
                    isLoading={isDashboardLoading }
                  />
                </motion.div>

                {/* =================================================
                    DAILY PERFORMANCE CHARTS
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
                  <DailyPerformanceCharts
                    dailyPerformance={
                      dashboardData?.dailyPerformance ?? null
                    }
                    isLoading={isDashboardLoading }
                  />
                </motion.div>

                {/* =================================================
                    CLIENT OVERVIEW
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
                  <ClientOverview
                    clients={dashboardData?.clients ?? []}
                    clientPerformance={
                      dashboardData?.clientPerformance ?? []
                    }
                    stats={dashboardData?.stats ?? null}
                    isLoading={isDashboardLoading }
                  />
                </motion.div>

                {/* =================================================
                    INDIVIDUAL CLIENT PERFORMANCE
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
                  <IndividualClientPerformance
                    clientPerformance={
                      dashboardData?.clientPerformance ?? []
                    }
                    isLoading={isDashboardLoading }
                  />
                </motion.div>

              </motion.div>
            )}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
