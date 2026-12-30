"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  motion,
  type Variants,
} from "framer-motion";

import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import DataEntryNavbar from "@/src/components/data-entry/DataEntryNavbar";

import DataEntryPerformanceDashboardStats from "@/src/components/data-entry/client-performance/DataEntryPerformanceDashboardStats";

import DataEntryPerformanceDailyLeadsChart from "@/src/components/data-entry/client-performance/DataEntryPerformanceDailyLeadsChart";

import DataEntryPerformanceSkeleton from "@/src/components/data-entry/client-performance/DataEntryPerformanceSkeleton";

import DataEntryPerformanceMonthlyComparisonChart from "@/src/components/data-entry/client-performance/DataEntryPerformanceMonthlyComparisonChart";

import useDataEntryPerformance from "@/src/hooks/dataEntry/useDataEntryPerformance";

import {
  ClientPerformanceDashboardData,
  ClientPerformanceServiceName,
} from "@/src/types/admin/clientPerformance.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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

export default function DataEntryPerformancePage() {
  /* =======================================================
     STATE
  ======================================================= */

  const [dashboardData, setDashboardData] =
    useState<ClientPerformanceDashboardData | null>(null);

  const [serviceName, setServiceName] =
    useState<ClientPerformanceServiceName | "">("");

  const [hasLoadedDashboard, setHasLoadedDashboard] =
    useState(false);

  /* =======================================================
     HOOK
  ======================================================= */

  const {
    getDashboardPerformance,
    clearError,
  } = useDataEntryPerformance();

  /* =======================================================
     LOAD DASHBOARD
  ======================================================= */

  const loadDashboard = useCallback(async () => {
    const data = await getDashboardPerformance({
      serviceName: serviceName || undefined,
    });

    if (data) {
      setDashboardData(data);
    }

    setHasLoadedDashboard(true);
  }, [
    getDashboardPerformance,
    serviceName,
  ]);

  /* =======================================================
     INITIAL / FILTER LOAD
  ======================================================= */

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    clearError();
    setHasLoadedDashboard(false);

    await loadDashboard();
  }, [
    clearError,
    loadDashboard,
  ]);

  /* =======================================================
     LOADING STATE
  ======================================================= */

  const isLoading = !hasLoadedDashboard;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["DATA_ENTRY"]}>
      <div
  className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}
>
        {/* NAVBAR */}

<DataEntryNavbar />

{/* MAIN CONTENT WRAPPER */}

<div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

{/* HEADER */}

        <motion.header
          variants={headerVariants}
          initial="hidden"
          animate="visible"
          className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-4 py-5 sm:px-5 lg:px-6 lg:py-6"
        >
          {/* BACKGROUND DECORATION */}

          <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-indigo-50/70 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* PAGE TITLE */}

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                <ChartNoAxesCombined
                  size={21}
                  strokeWidth={1.8}
                />
              </div>

              <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Performance
                </h1>

                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                  Monitor agency performance, daily leads and monthly growth.
                </p>
              </div>
            </div>

            {/* REFRESH BUTTON */}

            <button
              type="button"
              onClick={() => {
                void handleRefresh();
              }}
              disabled={isLoading}
              className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              <RefreshCw
                size={15}
                strokeWidth={2}
                className={isLoading ? "animate-spin" : ""}
              />

              <span>
                {isLoading ? "Refreshing..." : "Refresh"}
              </span>
            </button>
          </div>
        </motion.header>

        {/* MAIN CONTENT */}

        <main className="w-full px-4 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-6 lg:pt-7">
          {isLoading ? (
            <DataEntryPerformanceSkeleton />
          ) : dashboardData ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full space-y-5 lg:space-y-6"
            >
              {/* DASHBOARD STATS */}

              <motion.div variants={itemVariants}>
                <DataEntryPerformanceDashboardStats
                  stats={dashboardData.stats}
                />
              </motion.div>

              {/* DAILY LEADS CHART */}

              <motion.div
                variants={itemVariants}
                whileHover={{
                  y: -2,
                }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="min-w-0"
              >
                <DataEntryPerformanceDailyLeadsChart
                  dailyLeads={dashboardData.dailyLeads}
                />
              </motion.div>

              {/* MONTHLY COMPARISON CHART */}

              <motion.div
                variants={itemVariants}
                whileHover={{
                  y: -2,
                }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="min-w-0"
              >
                <DataEntryPerformanceMonthlyComparisonChart
                  data={dashboardData.monthlyComparison}
                />
              </motion.div>
            </motion.div>
          ) : (
            /* ERROR STATE */

            <motion.div
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.4,
                ease: "easeOut",
              }}
              className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-500">
                <ChartNoAxesCombined size={25} />
              </div>

              <h2 className="mt-4 text-sm font-bold text-slate-800">
                Unable to load performance dashboard
              </h2>

              <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
                Something went wrong while loading performance data. Please try again.
              </p>

              <button
                type="button"
                onClick={() => {
                  void handleRefresh();
                }}
                className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-indigo-800 hover:shadow-md active:scale-95"
              >
                <RefreshCw size={14} />

                Try Again
              </button>
            </motion.div>
          )}
        </main>

        </div>
      </div>
    </ProtectedRoute>
  );
}