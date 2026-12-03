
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
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div className="min-h-screen bg-slate-50">

        {/* =================================================
            NAVBAR
        ================================================= */}

        <EmployeeNavbar />

        {/* =================================================
            MAIN CONTENT
        ================================================= */}

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">

          <div className="w-full space-y-6">

            {/* =============================================
                PAGE HEADER
            ============================================= */}

            <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-6 w-6 text-indigo-600" />

                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    My Performance
                  </h1>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  Track your productivity, task completion, and monthly performance.
                </p>
              </div>

              {/* Refresh Button */}

              <button
                type="button"
                onClick={refreshPerformance}
                disabled={
                  isRefreshing ||
                  isMonthlyLoading ||
                  isHistoryLoading
                }
                className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    isRefreshing ||
                    isMonthlyLoading ||
                    isHistoryLoading
                      ? "animate-spin"
                      : ""
                  }`}
                />

                {isRefreshing ||
                isMonthlyLoading ||
                isHistoryLoading
                  ? "Refreshing..."
                  : "Refresh"}
              </button>

            </section>

            {/* =============================================
                MONTHLY PERFORMANCE OVERVIEW
            ============================================= */}

            <EmployeePerformanceOverview
              performance={monthlyPerformance}
              isLoading={
                isMonthlyLoading && !monthlyPerformance
              }
            />

            {/* =============================================
                PERFORMANCE PROGRESS
            ============================================= */}

            <EmployeePerformanceProgress
              summary={
                monthlyPerformance?.summary ?? null
              }
              isLoading={
                isMonthlyLoading && !monthlyPerformance
              }
            />

            {/* =============================================
                PERFORMANCE HISTORY
            ============================================= */}

            <EmployeePerformanceHistory
              history={monthlyHistory}
              isLoading={
                isHistoryLoading && !monthlyHistory
              }
              onYearChange={handleHistoryYearChange}
            />

          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

