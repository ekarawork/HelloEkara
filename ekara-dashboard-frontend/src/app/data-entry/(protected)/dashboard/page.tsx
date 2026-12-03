
"use client";

import {
  useCallback,
  useEffect,
} from "react";

import {
  RefreshCw,
} from "lucide-react";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import DataEntryNavbar from "@/src/components/data-entry/DataEntryNavbar";

import DashboardWelcome from "@/src/components/data-entry/dashboard/DashboardWelcome";
import DashboardStats from "@/src/components/data-entry/dashboard/DashboardStats";
import DashboardRecentEntries from "@/src/components/data-entry/dashboard/DashboardRecentEntries";
import DashboardQuickActions from "@/src/components/data-entry/dashboard/DashboardQuickActions";
import DashboardProgress from "@/src/components/data-entry/dashboard/DashboardProgress";
import DashboardNotifications from "@/src/components/data-entry/dashboard/DashboardNotifications";
import DashboardSkeleton from "@/src/components/data-entry/dashboard/DashboardSkeleton";

import useDataEntryDashboard from "@/src/hooks/dataEntry/useDashboard";

/* =========================================================
   COMPONENT
========================================================= */

export default function DataEntryDashboardPage() {
  /* =======================================================
     HOOK
  ======================================================= */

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
  }, [
    clearError,
    fetchDashboard,
  ]);

  /* =======================================================
     LOADING STATE
  ======================================================= */

  const showInitialSkeleton = isLoading && !dashboard;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["DATA_ENTRY"]}>
      <div className="min-h-screen bg-slate-50">

        {/* =================================================
            NAVBAR
        ================================================= */}

        <DataEntryNavbar />

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="w-full px-4 pt-5 sm:px-5 lg:px-6 lg:pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

            {/* Title */}

            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Dashboard
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage your daily entries and monitor your client performance.
              </p>
            </div>

            {/* Refresh */}

            <button
              type="button"
              onClick={() => {
                void handleRefresh();
              }}
              disabled={isLoading}
              className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                strokeWidth={1.8}
                className={
                  isLoading ? "animate-spin" : ""
                }
              />

              <span>
                {isLoading ? "Refreshing..." : "Refresh"}
              </span>
            </button>

          </div>
        </header>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <section className="w-full px-4 pt-5 sm:px-5 lg:px-6">
            <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="min-w-0">
                <p className="text-sm font-semibold text-red-700">
                  Failed to load dashboard
                </p>

                <p className="mt-1 text-sm text-red-600">
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  void handleRefresh();
                }}
                disabled={isLoading}
                className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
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
          </section>
        )}

        {/* =================================================
            DASHBOARD CONTENT
        ================================================= */}

        <main className="w-full px-4 pb-8 pt-5 sm:px-5 lg:px-6 lg:pt-6">

          {/* Initial Loading */}

          {showInitialSkeleton ? (
            <DashboardSkeleton />
          ) : (
            <div className="w-full space-y-5">

              {/* =========================================
                  WELCOME
              ========================================= */}

              <DashboardWelcome
                dashboard={dashboard}
                isLoading={isLoading}
              />

              {/* =========================================
                  STATS
              ========================================= */}

              <DashboardStats
                dashboard={dashboard}
                isLoading={isLoading}
              />

              {/* =========================================
                  MAIN CONTENT GRID
              ========================================= */}

              <div className="grid w-full grid-cols-1 gap-5 xl:grid-cols-3">

                {/* LEFT CONTENT */}

                <div className="min-w-0 space-y-5 xl:col-span-2">

                  {/* Recent Entries */}

                  <DashboardRecentEntries
                    entries={dashboard?.recent_entries || []}
                    isLoading={isLoading}
                  />

                  {/* Notifications */}

                  <DashboardNotifications
                    isLoading={isLoading}
                  />

                </div>

                {/* RIGHT SIDEBAR */}

                <div className="min-w-0 space-y-5">

                  {/* Quick Actions */}

                  <DashboardQuickActions />

                  {/* Progress */}

                  <DashboardProgress
                    dashboard={dashboard}
                    isLoading={isLoading}
                  />

                </div>

              </div>

            </div>
          )}

        </main>

      </div>
    </ProtectedRoute>
  );
}
