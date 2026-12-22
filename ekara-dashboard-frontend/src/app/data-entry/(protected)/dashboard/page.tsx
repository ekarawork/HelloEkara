"use client";

import {
  useCallback,
  useEffect,
} from "react";

import {
  RefreshCw,
  LayoutDashboard,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import DataEntryNavbar from "@/src/components/data-entry/DataEntryNavbar";

import DashboardWelcome from "@/src/components/data-entry/dashboard/DashboardWelcome";
import DashboardStats from "@/src/components/data-entry/dashboard/DashboardStats";
import DashboardRecentEntries from "@/src/components/data-entry/dashboard/DashboardRecentEntries";
import DashboardQuickActions from "@/src/components/data-entry/dashboard/DashboardQuickActions";
import DashboardProgress from "@/src/components/data-entry/dashboard/DashboardProgress";
import DashboardSkeleton from "@/src/components/data-entry/dashboard/DashboardSkeleton";

import useDataEntryDashboard from "@/src/hooks/dataEntry/useDashboard";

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

export default function DataEntryDashboardPage() {
  const {
    dashboard,
    getDashboard,
    isLoading,
    error,
    clearError,
  } = useDataEntryDashboard();

  /* =======================================================
     FETCH DASHBOARD
  ======================================================= */

  const fetchDashboard = useCallback(async () => {
    await getDashboard();
  }, [getDashboard]);

  /* =======================================================
     INITIAL FETCH
  ======================================================= */

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    clearError();
    await fetchDashboard();
  }, [clearError, fetchDashboard]);

  /* =======================================================
     LOADING STATE
  ======================================================= */

  const showInitialSkeleton = isLoading && !dashboard;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["DATA_ENTRY"]}>
      <div className={`${poppins.className} min-h-screen bg-[#F8FAFF] lg:pl-[72px]`}>

        {/* NAVBAR */}

        <DataEntryNavbar />

        {/* HEADER */}

        <motion.header
          variants={headerVariants}
          initial="hidden"
          animate="visible"
          className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-4 py-5 sm:px-5 lg:px-6 lg:py-6"
        >
          <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-indigo-50/70 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                <LayoutDashboard size={21} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Dashboard
                </h1>

                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                  Manage your daily entries and monitor your client
                  performance.
                </p>
              </div>
            </div>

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

        {/* ERROR */}

        {error && (
          <motion.section
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="w-full px-4 pt-5 sm:px-5 lg:px-6"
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
                disabled={isLoading}
                className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={14}
                  strokeWidth={1.8}
                  className={isLoading ? "animate-spin" : ""}
                />

                Try Again
              </button>

            </div>
          </motion.section>
        )}

        {/* DASHBOARD CONTENT */}

        <main className="w-full px-4 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-6 lg:pt-7">

          {showInitialSkeleton ? (
            <DashboardSkeleton />
          ) : (

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full space-y-5 lg:space-y-6"
            >

              {/* WELCOME */}

              <motion.div variants={itemVariants}>
                <DashboardWelcome
                  dashboard={dashboard}
                  isLoading={isLoading}
                />
              </motion.div>

              {/* STATS */}

              <motion.div variants={itemVariants}>
                <DashboardStats
                  dashboard={dashboard}
                  isLoading={isLoading}
                />
              </motion.div>

              {/* THREE COLUMN DASHBOARD */}

              <motion.div
                variants={itemVariants}
                className="grid w-full grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(230px,0.8fr)_minmax(230px,0.8fr)] xl:gap-5"
              >

                {/* LEFT - RECENT ENTRIES */}

                <motion.div
                  whileHover={{
                    y: -2,
                  }}
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className="min-w-0"
                >
                  <DashboardRecentEntries
                    entries={dashboard?.recent_entries || []}
                    isLoading={isLoading}
                  />
                </motion.div>

                {/* CENTER - ENTRY OVERVIEW */}

                <motion.div
                  whileHover={{
                    y: -2,
                  }}
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className="min-w-0"
                >
                  <DashboardProgress
                    dashboard={dashboard}
                    isLoading={isLoading}
                  />
                </motion.div>

                {/* RIGHT - QUICK ACTIONS */}

                <motion.div
                  whileHover={{
                    y: -2,
                  }}
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className="min-w-0"
                >
                  <DashboardQuickActions />
                </motion.div>

              </motion.div>

            </motion.div>

          )}

        </main>

      </div>
    </ProtectedRoute>
  );
}