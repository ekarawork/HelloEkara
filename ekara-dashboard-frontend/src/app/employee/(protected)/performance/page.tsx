
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
  TrendingUp,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";
import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";

/* =========================================================
   PERFORMANCE COMPONENTS
========================================================= */

import EmployeePerformanceOverview from "@/src/components/employee/performance/EmployeePerformanceOverview";
import EmployeePerformanceProgress from "@/src/components/employee/performance/EmployeePerformanceProgress";
import EmployeePerformanceHistory from "@/src/components/employee/performance/EmployeePerformanceHistory";

/* =========================================================
   HOOKS
========================================================= */

import useEmployeePerformance from "@/src/hooks/employee/useEmployeePerformance";
import useWelcome from "@/src/hooks/common/useWelcome";

/* =========================================================
   TYPES
========================================================= */

import type {
  EmployeeMonthlyPerformanceData,
  EmployeeMonthlyHistoryData,
} from "@/src/types/employee/employeePerformance.types";

import type {
  WelcomeData,
} from "@/src/types/common/welcome.types";

import WelcomePopup from "@/src/components/common/WelcomePopup";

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
   PAGE
========================================================= */

export default function EmployeePerformancePage() {
  /* =======================================================
     PERFORMANCE HOOK
  ======================================================= */

  const {
    getMonthlyPerformance,
    getMonthlyHistory,
    isMonthlyLoading,
    isHistoryLoading,
  } = useEmployeePerformance();

  /* =======================================================
     WELCOME HOOK
  ======================================================= */

  const {
    getWelcomeData,
  } = useWelcome();

  /* =======================================================
     STATES
  ======================================================= */

  const [monthlyPerformance, setMonthlyPerformance] =
    useState<EmployeeMonthlyPerformanceData | null>(null);

  const [monthlyHistory, setMonthlyHistory] =
    useState<EmployeeMonthlyHistoryData | null>(null);

  const [welcomeData, setWelcomeData] =
    useState<WelcomeData | null>(null);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const [selectedHistoryYear, setSelectedHistoryYear] =
    useState<number>(new Date().getFullYear());

  /* =======================================================
     FETCH MONTHLY PERFORMANCE
  ======================================================= */

  const fetchMonthlyPerformance = useCallback(async () => {
    const currentDate = new Date();

    const data = await getMonthlyPerformance({
      month: currentDate.getMonth() + 1,
      year: currentDate.getFullYear(),
    });

    if (data) {
      setMonthlyPerformance(data);
    }
  }, [getMonthlyPerformance]);

  /* =======================================================
     FETCH MONTHLY HISTORY
  ======================================================= */

  const fetchMonthlyHistory = useCallback(
    async (year: number = selectedHistoryYear) => {
      const data = await getMonthlyHistory({
        year,
      });

      if (data) {
        setMonthlyHistory(data);
        setSelectedHistoryYear(year);
      }
    },
    [getMonthlyHistory, selectedHistoryYear]
  );

  /* =======================================================
     REFRESH PERFORMANCE
  ======================================================= */

  const refreshPerformance = useCallback(async () => {
    if (isRefreshing) {
      return;
    }

    setIsRefreshing(true);

    try {
      await Promise.all([
        fetchMonthlyPerformance(),
        fetchMonthlyHistory(selectedHistoryYear),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [
    fetchMonthlyPerformance,
    fetchMonthlyHistory,
    selectedHistoryYear,
    isRefreshing,
  ]);

  /* =======================================================
     INITIAL LOAD
  ======================================================= */

  useEffect(() => {
    void fetchMonthlyPerformance();
    void fetchMonthlyHistory(new Date().getFullYear());
  }, [fetchMonthlyPerformance, fetchMonthlyHistory]);

  /* =======================================================
     FETCH WELCOME DATA
  ======================================================= */

  useEffect(() => {
    let isMounted = true;

    const fetchWelcome = async () => {
      const data = await getWelcomeData("EMPLOYEE");

      if (isMounted && data?.show) {
        setWelcomeData(data);
      }
    };

    void fetchWelcome();

    return () => {
      isMounted = false;
    };
  }, [getWelcomeData]);

  /* =======================================================
     HISTORY YEAR CHANGE
  ======================================================= */

  const handleHistoryYearChange = useCallback(
    async (year: number) => {
      setSelectedHistoryYear(year);

      const data = await getMonthlyHistory({
        year,
      });

      if (data) {
        setMonthlyHistory(data);
      }
    },
    [getMonthlyHistory]
  );

  /* =======================================================
     LOADING STATE
  ======================================================= */

  const isPageLoading =
    isRefreshing ||
    isMonthlyLoading ||
    isHistoryLoading;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div
        className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}
      >
        {/* =================================================
            NAVBAR
        ================================================= */}

        <EmployeeNavbar />

        {/* =================================================
            WELCOME POPUP
        ================================================= */}

        {welcomeData?.show && (
          <WelcomePopup
            data={welcomeData}
            onClose={() => setWelcomeData(null)}
          />
        )}

        {/* =================================================
            MAIN PAGE
        ================================================= */}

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
                  <TrendingUp
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">

                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    My Performance
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Track your productivity, task completion, and monthly performance.
                  </p>

                </div>
              </div>

              {/* REFRESH BUTTON */}

              <button
                type="button"
                onClick={() => {
                  void refreshPerformance();
                }}
                disabled={isPageLoading}
                className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto sm:text-sm"
              >
                <RefreshCw
                  size={15}
                  strokeWidth={2}
                  className={
                    isPageLoading
                      ? "animate-spin"
                      : ""
                  }
                />

                <span>
                  {isPageLoading
                    ? "Refreshing..."
                    : "Refresh"}
                </span>
              </button>

            </div>
          </motion.header>

          {/* =================================================
              PERFORMANCE CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-4 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-6 lg:pt-7">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full space-y-5 lg:space-y-6"
            >

              {/* =============================================
                  MONTHLY PERFORMANCE OVERVIEW
              ============================================= */}

              <motion.div variants={itemVariants}>
                <EmployeePerformanceOverview
                  performance={monthlyPerformance}
                  isLoading={
                    isMonthlyLoading && !monthlyPerformance
                  }
                />
              </motion.div>

              {/* =============================================
                  PERFORMANCE PROGRESS
              ============================================= */}

              <motion.div variants={itemVariants}>
                <EmployeePerformanceProgress
                  summary={
                    monthlyPerformance?.summary ?? null
                  }
                  isLoading={
                    isMonthlyLoading && !monthlyPerformance
                  }
                />
              </motion.div>

              {/* =============================================
                  PERFORMANCE HISTORY
              ============================================= */}

              <motion.div variants={itemVariants}>
                <EmployeePerformanceHistory
                  history={monthlyHistory}
                  isLoading={
                    isHistoryLoading && !monthlyHistory
                  }
                  onYearChange={handleHistoryYearChange}
                />
              </motion.div>

            </motion.div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
