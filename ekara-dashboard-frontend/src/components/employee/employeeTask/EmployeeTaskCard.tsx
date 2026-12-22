
"use client";

import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  Circle,
  AlertCircle,
  Flag,
  Tag,
  MessageSquareText,
} from "lucide-react";

import type {
  EmployeeTask,
  EmployeeTaskStatus,
  EmployeeTaskPriority,
} from "@/src/types/employee/employeeTask.types";

import EmployeeTaskActionMenu from "./EmployeeTaskActionMenu";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskCardProps {
  task: EmployeeTask;
  onStart: (task: EmployeeTask) => void;
  onComplete: (task: EmployeeTask) => void;
  onView: (task: EmployeeTask) => void;
  onEdit: (task: EmployeeTask) => void;
  onDelete: (task: EmployeeTask) => void;
  onSubmitOverdueReason: (task: EmployeeTask) => void;
}

/* =========================================================
   STATUS CONFIG
========================================================= */

const STATUS_CONFIG: Record<
  EmployeeTaskStatus,
  {
    label: string;
    className: string;
  }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-amber-600/20",
  },

  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  },

  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },

  OVERDUE: {
    label: "Overdue",
    className: "bg-red-50 text-red-700 ring-red-600/20",
  },

  CANCELLED: {
    label: "Cancelled",
    className: "bg-gray-100 text-gray-600 ring-gray-500/20",
  },
};

/* =========================================================
   PRIORITY CONFIG
========================================================= */

const PRIORITY_CONFIG: Record<
  EmployeeTaskPriority,
  {
    label: string;
    className: string;
  }
> = {
  LOW: {
    label: "Low",
    className: "bg-slate-100 text-slate-600",
  },

  MEDIUM: {
    label: "Medium",
    className: "bg-blue-50 text-blue-700",
  },

  HIGH: {
    label: "High",
    className: "bg-orange-50 text-orange-700",
  },

  URGENT: {
    label: "Urgent",
    className: "bg-red-50 text-red-700",
  },
};

/* =========================================================
   OVERDUE REVIEW CONFIG
========================================================= */

const OVERDUE_REVIEW_CONFIG = {
  PENDING: {
    label: "Awaiting Admin Review",
    className: "bg-amber-50 text-amber-700 ring-amber-600/20",
  },

  VALID: {
    label: "Reason Approved",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },

  INVALID: {
    label: "Reason Rejected",
    className: "bg-red-50 text-red-700 ring-red-600/20",
  },
};

/* =========================================================
   DATE FORMATTER
========================================================= */

const formatDate = (
  date?: string | Date | null
): string => {
  if (!date) return "Not set";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not set";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskCard({
  task,
  onStart,
  onComplete,
  onView,
  onEdit,
  onDelete,
  onSubmitOverdueReason,
}: EmployeeTaskCardProps) {

  const status =
    STATUS_CONFIG[task.status] ??
    STATUS_CONFIG.PENDING;

  const priority =
    PRIORITY_CONFIG[task.priority] ??
    PRIORITY_CONFIG.MEDIUM;

  const isCompleted = task.status === "COMPLETED";
  const isCancelled = task.status === "CANCELLED";
  const canComplete = !isCompleted && !isCancelled;
  const isOverdue = task.status === "OVERDUE";

const overdueReviewStatus = task.overdue_review_status;

const overdueReview =
  overdueReviewStatus
    ? OVERDUE_REVIEW_CONFIG[overdueReviewStatus]
    : null;

const canSubmitOverdueReason =
  isOverdue &&
  !task.overdue_reason &&
  !overdueReviewStatus;


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`group rounded-lg border bg-white p-3.5 shadow-sm transition-all duration-200 hover:border-[#2E3192]/20 hover:shadow-md sm:p-4 ${
        isCompleted
          ? "border-emerald-100"
          : "border-slate-200"
      }`}
    >

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

        {/* ========================= TASK DETAILS ========================= */}

        <div className="flex min-w-0 flex-1 gap-2.5">

          {/* Complete Button */}

          <button
            type="button"
            onClick={() => onComplete(task)}
            disabled={!canComplete}
            aria-label={
              isCompleted
                ? "Task completed"
                : "Mark task as completed"
            }
            title={
              isCompleted
                ? "Completed"
                : "Mark as completed"
            }
            className="mt-0.5 shrink-0 text-slate-400 transition hover:text-emerald-600 disabled:cursor-not-allowed disabled:text-emerald-600"
          >
            {isCompleted ? (
              <CheckCircle2
                size={19}
                className="text-emerald-600"
              />
            ) : (
              <Circle
                size={19}
                className="transition hover:fill-emerald-50"
              />
            )}
          </button>

          {/* Content */}

          <div className="min-w-0 flex-1">

            {/* Title */}

            <h3
              className={`break-words text-xs font-semibold sm:text-sm ${
                isCompleted
                  ? "text-slate-400 line-through"
                  : "text-slate-800"
              }`}
            >
              {task.title}
            </h3>

            {/* Description */}

            {task.description && (
              <p className="mt-1 line-clamp-2 text-[10px] leading-5 text-slate-400 sm:text-[11px]">
                {task.description}
              </p>
            )}

            {/* Badges */}

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">

              {/* Status */}

              <span
                className={`inline-flex items-center rounded-full px-2 py-1 text-[9px] font-semibold ring-1 ring-inset sm:text-[10px] ${status.className}`}
              >
                {status.label}
              </span>

              {/* Priority */}

              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-semibold sm:text-[10px] ${priority.className}`}
              >
                <Flag size={11} />
                {priority.label}
              </span>

              {/* Category */}

              {task.category && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[9px] font-medium text-slate-600 sm:text-[10px]">
                  <Tag size={11} />
                  {task.category}
                </span>
              )}

{/* Overdue Review Status */}

{isOverdue && overdueReview && (
  <span
    className={`inline-flex items-center rounded-full px-2 py-1 text-[9px] font-semibold ring-1 ring-inset sm:text-[10px] ${overdueReview.className}`}
  >
    {overdueReview.label}
  </span>
)}

            </div>

            {/* Dates */}

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[9px] text-slate-400 sm:text-[10px]">

              <div className="flex items-center gap-1.5">
                <CalendarDays
                  size={12}
                  className="shrink-0 text-slate-400"
                />

                <span>
                  Task Date: {formatDate(task.task_date)}
                </span>
              </div>

              <div
                className={`flex items-center gap-1.5 ${
                  task.status === "OVERDUE"
                    ? "font-medium text-red-600"
                    : ""
                }`}
              >
                {task.status === "OVERDUE" ? (
                  <AlertCircle size={12} />
                ) : (
                  <Clock3 size={12} />
                )}

                <span>
                  Due: {formatDate(task.due_date)}
                </span>
              </div>

            </div>
{/* Overdue Reason Details */}

{isOverdue && task.overdue_reason && (
  <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">

    <div>
      <p className="text-[10px] font-bold text-slate-700">
        Your Submitted Reason
      </p>

      <p className="mt-1 whitespace-pre-wrap break-words text-[10px] leading-5 text-slate-600 sm:text-[11px]">
        {task.overdue_reason}
      </p>
    </div>

    {task.overdue_admin_remark && (
      <div className="border-t border-slate-200 pt-2">
        <p className="text-[10px] font-bold text-slate-700">
          Admin Remark
        </p>

        <p className="mt-1 whitespace-pre-wrap break-words text-[10px] leading-5 text-slate-600 sm:text-[11px]">
          {task.overdue_admin_remark}
        </p>
      </div>
    )}

  </div>
)}
          </div>
        </div>

        {/* ========================= ACTION MENU ========================= */}

        <div className="relative flex shrink-0 items-center justify-end border-t border-slate-100 pt-2.5 sm:border-0 sm:pt-0">

{canSubmitOverdueReason && (
  <button
    type="button"
    onClick={() => onSubmitOverdueReason(task)}
    className="mr-2 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#2E3192]/[0.07] px-3 text-[10px] font-semibold text-[#2E3192] transition hover:bg-[#2E3192] hover:text-white sm:text-[11px]"
  >
    <MessageSquareText size={13} />
    Submit Reason
  </button>
)}

          <EmployeeTaskActionMenu
  task={task}
  onStart={onStart}
  onView={onView}
  onEdit={onEdit}
  onDelete={onDelete}
/>

        </div>

      </div>
    </div>
  );
}
