
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import DataEntryNavbar from "@/src/components/data-entry/DataEntryNavbar";

import DataEntryPerformanceDashboardStats from "@/src/components/data-entry/client-performance/DataEntryPerformanceDashboardStats";

import DataEntryPerformanceDailyLeadsChart from "@/src/components/data-entry/client-performance/DataEntryPerformanceDailyLeadsChart";

import DataEntryPerformanceSkeleton from "@/src/components/data-entry/client-performance/DataEntryPerformanceSkeleton";

import useDataEntryPerformance from "@/src/hooks/dataEntry/useDataEntryPerformance";

import {
  ClientPerformanceDashboardData,
  ClientPerformanceServiceName,
} from "@/src/types/admin/clientPerformance.types";

export default function DataEntryPerformancePage() {
  /* -------------------------------------------------------------------------- */
  /* STATE                                                                      */
  /* -------------------------------------------------------------------------- */

  const [dashboardData, setDashboardData] =
    useState<ClientPerformanceDashboardData | null>(null);

  const [serviceName, setServiceName] =
    useState<ClientPerformanceServiceName | "">("");

  const [hasLoadedDashboard, setHasLoadedDashboard] =
    useState(false);

  /* -------------------------------------------------------------------------- */
  /* HOOK                                                                       */
  /* -------------------------------------------------------------------------- */

  const {
    getDashboardPerformance,
    clearError,
  } = useDataEntryPerformance();

  /* -------------------------------------------------------------------------- */
  /* LOAD DASHBOARD                                                             */
  /* -------------------------------------------------------------------------- */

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

  /* -------------------------------------------------------------------------- */
  /* INITIAL / FILTER LOAD                                                      */
  /* -------------------------------------------------------------------------- */

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  /* -------------------------------------------------------------------------- */
  /* REFRESH                                                                    */
  /* -------------------------------------------------------------------------- */

  const handleRefresh = useCallback(async () => {
    clearError();
    setHasLoadedDashboard(false);

    await loadDashboard();
  }, [
    clearError,
    loadDashboard,
  ]);

  /* -------------------------------------------------------------------------- */
  /* RENDER                                                                     */
  /* -------------------------------------------------------------------------- */

  return (
    <ProtectedRoute allowedRoles={["DATA_ENTRY"]}>
      <div className="min-h-screen bg-slate-50">
        <DataEntryNavbar />

        <main className="w-full">
          <div className="mx-auto w-full max-w-[1700px] px-4 py-6 sm:px-5 lg:px-6 xl:px-8">

            {/* Header */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                  Performance
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Overview of agency performance and daily leads.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={!hasLoadedDashboard}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 7v5h-5" />
                  <path d="M4 17v-5h5" />
                  <path d="M5.64 9A8 8 0 0 1 19 7l1 5" />
                  <path d="M18.36 15A8 8 0 0 1 5 17l-1-5" />
                </svg>

                Refresh
              </button>
            </div>

            {/* Dashboard */}
            {!hasLoadedDashboard ? (
              <DataEntryPerformanceSkeleton />
            ) : dashboardData ? (
              <div className="space-y-5">

                {/* Dashboard Stats */}
                <DataEntryPerformanceDashboardStats
                  stats={dashboardData.stats}
                />

                {/* Daily Leads Chart */}
                <DataEntryPerformanceDailyLeadsChart
                  dailyLeads={dashboardData.dailyLeads}
                />

              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center">
                <p className="text-sm font-medium text-slate-700">
                  Unable to load performance dashboard.
                </p>

                <button
                  type="button"
                  onClick={handleRefresh}
                  className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  Try Again
                </button>
              </div>
            )}

          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
