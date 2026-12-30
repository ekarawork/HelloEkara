"use client";

import { Poppins } from "next/font/google";

import {
  MessageSquareText,
  Clock3,
} from "lucide-react";

import EmployeeTaskFilters, {
  type EmployeeTaskFiltersValue,
} from "@/src/components/employee/task/EmployeeTaskFilters";

/* ========================= FONT ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* ========================= TYPES ========================= */

export interface EmployeeTaskRecentMessage {
  taskId: number;
  taskTitle: string;
  senderName: string;
  message: string;
  time: string;
}

interface EmployeeTaskWorkspaceNavProps {
  filters: EmployeeTaskFiltersValue;

  onFiltersChange: (
    value: EmployeeTaskFiltersValue
  ) => void;

  filtersLoading?: boolean;

  recentMessages?: EmployeeTaskRecentMessage[];

  onRecentMessageClick?: (
    taskId: number
  ) => void;
}

/* ========================= COMPONENT ========================= */

export default function EmployeeTaskWorkspaceNav({
  filters,
  onFiltersChange,
  filtersLoading = false,
  recentMessages = [],
  onRecentMessageClick,
}: EmployeeTaskWorkspaceNavProps) {
  return (
   <aside
  className={`
    ${poppins.className}
    flex
    h-full
    min-h-0
    w-full
    min-w-0
    flex-col
    overflow-hidden
    border-r-0
    border-slate-200
    bg-white
    sm:border-r
  `}
>
      {/* ========================= HEADER ========================= */}

      <div className="shrink-0 border-b border-slate-100 px-3 py-3 sm:px-4 sm:py-4">
        <h2 className="text-sm font-bold text-slate-900">
          Task Workspace
        </h2>

        <p className="mt-1 text-[10px] text-slate-400">
          Manage and track your tasks
        </p>
      </div>

      {/* ========================= SCROLLABLE CONTENT ========================= */}

      <div className="employee-task-workspace-scrollbar min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">

        {/* ========================= TASK FILTERS ========================= */}

        <div className="border-b border-slate-100 p-2.5 sm:p-3">
          <EmployeeTaskFilters
            value={filters}
            onChange={onFiltersChange}
            loading={filtersLoading}
          />
        </div>

        {/* ========================= RECENT TASK MESSAGES ========================= */}

        <div className="p-2.5 sm:p-3">

          <div className="mb-2.5 flex min-w-0 items-center justify-between gap-2 sm:mb-3">
            <div className="flex items-center gap-2">
              <MessageSquareText
                size={15}
                className="text-[#2E3192]"
              />

              <h3 className="text-[11px] font-semibold text-slate-800">
                Recent Task Messages
              </h3>
            </div>

            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[9px] font-semibold text-[#2E3192]">
              {recentMessages.length}
            </span>
          </div>

          {recentMessages.length === 0 ? (
<div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-2 py-6 text-center sm:px-3 sm:py-8">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50">
                <MessageSquareText
                  size={16}
                  className="text-slate-400"
                />
              </div>

              <p className="mt-2 text-[10px] font-semibold text-slate-600">
                No messages yet
              </p>

              <p className="mt-1 text-[9px] text-slate-400">
                Latest task messages will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">

              {recentMessages.map((item, index) => (
                <button
                  key={`${item.taskId}-${index}`}
                  type="button"
                  onClick={() =>
                    onRecentMessageClick?.(item.taskId)
                  }
                className="
                    group
                    block
                    w-full
                    min-w-0
                    overflow-hidden
                    rounded-xl
                    border
                    border-transparent
                    p-2
                    text-left
                    transition-all
                    duration-200
                    hover:border-indigo-100
                    hover:bg-indigo-50/60
                    sm:p-2.5
                    active:bg-slate-50
                  "
                >
                  {/* TASK TITLE */}

                  <p className="
                    truncate
                    text-[10px]
                    font-semibold
                    text-slate-800
                    transition-colors
                    group-hover:text-[#2E3192]
                  ">
                    {item.taskTitle}
                  </p>

                  {/* SENDER */}

                  <p className="mt-1.5 truncate text-[9px] font-semibold text-[#2E3192]">
                    {item.senderName}
                  </p>

                  {/* MESSAGE */}

                  <p className="mt-1 line-clamp-2 break-words text-[10px] leading-4 text-slate-500">
                    {item.message}
                  </p>

                  {/* TIME */}

                  <div className="mt-2 flex items-center justify-end gap-1">
                    <Clock3
                      size={10}
                      className="text-slate-400"
                    />

                    <span className="text-[9px] text-slate-400">
                      {item.time}
                    </span>
                  </div>
                </button>
              ))}

            </div>
          )}
        </div>
      </div>
    </aside>
  );
}