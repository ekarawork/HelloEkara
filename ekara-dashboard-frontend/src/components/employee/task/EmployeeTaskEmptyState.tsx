"use client";

import { Poppins } from "next/font/google";

import {
  ClipboardList,
  MessageSquare,
  RotateCcw,
  Search,
} from "lucide-react";

/* ========================= Font ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* ========================= Types ========================= */

export type EmployeeTaskEmptyStateType =
  | "no-tasks"
  | "no-results"
  | "no-selection";

interface EmployeeTaskEmptyStateProps {
  type?: EmployeeTaskEmptyStateType;

  title?: string;
  description?: string;

  onResetFilters?: () => void;

  className?: string;
}

/* ========================= Component ========================= */

export default function EmployeeTaskEmptyState({
  type = "no-tasks",
  title,
  description,
  onResetFilters,
  className = "",
}: EmployeeTaskEmptyStateProps) {
  const config = getEmptyStateConfig(type);

  const finalTitle = title ?? config.title;

  const finalDescription =
    description ?? config.description;

  const Icon = config.icon;

  return (
    <div
      className={`
        ${poppins.className}
        relative
        flex
        min-h-[360px]
        w-full
        flex-col
        items-center
        justify-center
        overflow-hidden
        px-6
        py-10
        text-center
        ${className}
      `}
    >
      {/* ========================= Background Decoration ========================= */}

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-100/20 blur-3xl" />

      {/* ========================= Icon ========================= */}

      <div className="relative mb-6 flex h-[76px] w-[76px] items-center justify-center rounded-[24px] border border-indigo-100/80 bg-white shadow-[0_8px_28px_rgba(46,49,146,0.09)]">

        <div className="flex h-[58px] w-[58px] items-center justify-center rounded-[19px] bg-gradient-to-br from-indigo-50 via-indigo-50 to-blue-100/80 text-[#2E3192]">

          <Icon
            size={28}
            strokeWidth={1.8}
          />

        </div>

      </div>

      {/* ========================= Title ========================= */}

      <h3 className="relative text-[15px] font-semibold tracking-tight text-slate-800 sm:text-base">
        {finalTitle}
      </h3>

      {/* ========================= Description ========================= */}

      <p className="relative mt-2 max-w-sm text-[11px] font-normal leading-6 text-slate-500 sm:text-xs">
        {finalDescription}
      </p>

      {/* ========================= Decorative Line ========================= */}

      <div className="relative mt-5 h-1 w-10 rounded-full bg-gradient-to-r from-[#2E3192] to-indigo-300" />

      {/* ========================= Actions ========================= */}

      {type === "no-results" && onResetFilters && (
        <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2">

          <button
            type="button"
            onClick={onResetFilters}
            className="
              group
              inline-flex
              min-h-10
              items-center
              gap-2
              rounded-xl
              border
              border-indigo-100
              bg-white
              px-4
              py-2.5
              text-[11px]
              font-semibold
              text-[#2E3192]
              shadow-[0_2px_8px_rgba(46,49,146,0.05)]
              transition-all
              duration-200
              hover:-translate-y-0.5
              hover:border-indigo-200
              hover:bg-indigo-50
              hover:shadow-[0_5px_14px_rgba(46,49,146,0.10)]
              active:translate-y-0
              focus:outline-none
              focus:ring-4
              focus:ring-[#2E3192]/10
            "
          >
            <RotateCcw
              size={14}
              className="transition-transform duration-300 group-hover:-rotate-45"
            />

            Reset Filters
          </button>

        </div>
      )}
    </div>
  );
}

/* ========================= Configuration ========================= */

interface EmptyStateConfig {
  icon: typeof ClipboardList;
  title: string;
  description: string;
}

function getEmptyStateConfig(
  type: EmployeeTaskEmptyStateType
): EmptyStateConfig {
  switch (type) {
    case "no-results":
      return {
        icon: Search,
        title: "No tasks found",
        description:
          "We couldn't find any tasks matching your search or selected filters.",
      };

    case "no-selection":
      return {
        icon: MessageSquare,
        title: "Select a task",
        description:
          "Select a task from the list to view its conversation and details.",
      };

    case "no-tasks":
    default:
      return {
        icon: ClipboardList,
        title: "No tasks assigned",
        description:
          "You don't have any assigned tasks yet. Your assigned tasks will appear here.",
      };
  }
}