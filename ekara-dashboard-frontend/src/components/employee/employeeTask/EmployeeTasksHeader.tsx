
"use client";

import {
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

/* =========================================================
   Props
========================================================= */

interface EmployeeTasksHeaderProps {
  onRefresh: () => void;
  onCreateTask: () => void;
  onViewTrash: () => void;
  isRefreshing?: boolean;
  isLoading?: boolean;
}

/* =========================================================
   Component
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
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

      {/* ========================= Heading ========================= */}

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          My Personal Tasks
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Create, organize and track your daily tasks.
        </p>
      </div>

      {/* ========================= Actions ========================= */}

      <div className="flex flex-wrap items-center gap-2">

        {/* Refresh Button */}

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshDisabled}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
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

        {/* Deleted Tasks Button */}

        <button
          type="button"
          onClick={onViewTrash}
          title="Deleted tasks"
          aria-label="View deleted tasks"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#2E3192] bg-white text-[#2E3192] shadow-sm transition-all duration-200 hover:bg-[#2E3192]/5 active:scale-[0.98]"
        >
          <Trash2
            size={17}
            strokeWidth={1.8}
          />
        </button>

        {/* Create Task Button */}

        <button
          type="button"
          onClick={onCreateTask}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#27297f] focus:outline-none focus:ring-2 focus:ring-[#2E3192] focus:ring-offset-2"
        >
          <Plus size={18} />

          Create Task
        </button>

      </div>
    </div>
  );
}
