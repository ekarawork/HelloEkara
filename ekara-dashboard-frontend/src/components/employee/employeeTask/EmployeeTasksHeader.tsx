
"use client";

import { Poppins } from "next/font/google";

import {
  Plus,
  RefreshCw,
  Trash2,
  ClipboardList,
} from "lucide-react";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTasksHeaderProps {
  onRefresh: () => void;
  onCreateTask: () => void;
  onViewTrash: () => void;
  isRefreshing?: boolean;
  isLoading?: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTasksHeader({
  onRefresh,
  onCreateTask,
  onViewTrash,
  isRefreshing = false,
  isLoading = false,
}: EmployeeTasksHeaderProps) {

  const isRefreshDisabled =
    isRefreshing || isLoading;

  return (
    <section
      className={`${poppins.className} w-full`}
    >
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] sm:p-5 lg:flex-row lg:items-center lg:justify-between">

        {/* =====================================================
            HEADING
        ===================================================== */}

        <div className="flex min-w-0 items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <ClipboardList
              size={22}
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0">

            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              My Personal Tasks
            </h1>

            <p className="mt-1 text-[11px] font-medium leading-5 text-slate-500 sm:text-xs">
              Create, organize and track your daily tasks.
            </p>

          </div>

        </div>

        {/* =====================================================
            ACTIONS
        ===================================================== */}

        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:justify-end">

          {/* REFRESH BUTTON */}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshDisabled}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:px-4"
          >
            <RefreshCw
              size={15}
              className={
                isRefreshDisabled
                  ? "animate-spin"
                  : ""
              }
            />

            {isRefreshDisabled
              ? "Refreshing..."
              : "Refresh"}
          </button>

          {/* DELETED TASKS BUTTON */}

          <button
            type="button"
            onClick={onViewTrash}
            title="Deleted tasks"
            aria-label="View deleted tasks"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 active:scale-[0.98]"
          >
            <Trash2
              size={17}
              strokeWidth={1.8}
            />
          </button>

          {/* CREATE TASK BUTTON */}

          <button
            type="button"
            onClick={onCreateTask}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-4 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#27297f] hover:shadow-md active:translate-y-0 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#2E3192] focus:ring-offset-2 sm:flex-none sm:px-5"
          >
            <Plus
              size={17}
              strokeWidth={2.2}
            />

            Create Task
          </button>

        </div>

      </div>
    </section>
  );
}
