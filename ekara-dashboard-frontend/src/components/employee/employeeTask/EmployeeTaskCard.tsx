
"use client";

import { Poppins } from "next/font/google";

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
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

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
    dot: string;
  }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },

  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-violet-50 text-violet-700",
    dot: "bg-violet-500",
  },

  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },

  OVERDUE: {
    label: "Overdue",
    className: "bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },

  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600",
    dot: "bg-slate-400",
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
    className: "bg-amber-50 text-amber-700",
  },

  HIGH: {
    label: "High",
    className: "bg-orange-50 text-orange-700",
  },

  URGENT: {
    label: "Urgent",
    className: "bg-rose-50 text-rose-700",
  },
};

/* =========================================================
   OVERDUE REVIEW CONFIG
========================================================= */

const OVERDUE_REVIEW_CONFIG = {
  PENDING: {
    label: "Awaiting Admin Review",
    className: "bg-amber-50 text-amber-700",
  },

  VALID: {
    label: "Reason Approved",
    className: "bg-emerald-50 text-emerald-700",
  },

  INVALID: {
    label: "Reason Rejected",
    className: "bg-rose-50 text-rose-700",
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
    STATUS_CONFIG[task.status] ?? STATUS_CONFIG.PENDING;

  const priority =
    PRIORITY_CONFIG[task.priority] ?? PRIORITY_CONFIG.MEDIUM;

  const isCompleted = task.status === "COMPLETED";
  const isCancelled = task.status === "CANCELLED";
  const isOverdue = task.status === "OVERDUE";

  const canComplete = !isCompleted && !isCancelled;

  const overdueReviewStatus = task.overdue_review_status;

  const overdueReview = overdueReviewStatus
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
      className={`
        ${poppins.className}
        group relative flex h-full min-w-0 flex-col
        overflow-visible rounded-xl border bg-white
        shadow-[0_2px_8px_rgba(15,23,42,0.05)]
        transition-all duration-200
        hover:-translate-y-0.5 hover:border-slate-300
        hover:shadow-[0_8px_20px_rgba(15,23,42,0.08)]
        ${
          isCompleted
            ? "border-emerald-200"
            : isOverdue
              ? "border-rose-200"
              : "border-slate-200"
        }
      `}
    >
      {/* TOP ACCENT */}

      <div
        className={`
          h-[3px] w-full shrink-0
          ${
            task.status === "PENDING"
              ? "bg-amber-400"
              : task.status === "IN_PROGRESS"
                ? "bg-violet-500"
                : task.status === "COMPLETED"
                  ? "bg-emerald-500"
                  : task.status === "OVERDUE"
                    ? "bg-rose-500"
                    : "bg-slate-400"
          }
        `}
      />

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">

        {/* TOP ROW */}

        <div className="flex items-start justify-between gap-2">

          {/* CATEGORY */}

          <div className="flex min-w-0 items-center gap-1.5">
            <Tag
              size={12}
              className="shrink-0 text-slate-400"
            />

            <span className="truncate text-[10px] font-medium text-slate-400">
              {task.category || "Personal Task"}
            </span>
          </div>

          {/* COMPLETE + ACTION MENU */}

          <div className="flex shrink-0 items-center gap-2">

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
              className="
                rounded-full text-slate-300
                transition hover:text-emerald-600
                disabled:cursor-not-allowed
                disabled:text-emerald-600
              "
            >
              {isCompleted ? (
                <CheckCircle2
                  size={19}
                  className="text-emerald-600"
                />
              ) : (
                <Circle
                  size={19}
                  strokeWidth={1.8}
                />
              )}
            </button>

            <EmployeeTaskActionMenu
              task={task}
              onStart={onStart}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        </div>

        {/* TITLE */}

        <h3
          className={`
            mt-2 line-clamp-2 min-h-[40px]
            break-words text-[13px] font-semibold
            leading-5 tracking-[-0.2px]
            ${
              isCompleted
                ? "text-slate-400 line-through"
                : "text-slate-800"
            }
          `}
        >
          {task.title}
        </h3>

        {/* DESCRIPTION */}

        <div className="mt-1 min-h-[42px]">
          {task.description ? (
            <p className="line-clamp-2 break-words text-[10px] leading-[19px] text-slate-500">
              {task.description}
            </p>
          ) : (
            <p className="text-[10px] italic text-slate-300">
              No description added
            </p>
          )}
        </div>

        {/* BADGES */}

        <div className="mt-3 flex flex-wrap items-center gap-1.5">

          {/* PRIORITY */}

          <span
            className={`
              inline-flex items-center gap-1
              rounded-full px-2 py-1
              text-[9px] font-semibold
              ${priority.className}
            `}
          >
            <Flag size={10} />
            {priority.label}
          </span>

          {/* STATUS */}

          <span
            className={`
              inline-flex items-center gap-1
              rounded-full px-2 py-1
              text-[9px] font-semibold
              ${status.className}
            `}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
            />
            {status.label}
          </span>
        </div>

        {/* OVERDUE REVIEW */}

        {isOverdue && overdueReview && (
          <div className="mt-2">
            <span
              className={`
                inline-flex rounded-md px-2 py-1
                text-[9px] font-medium
                ${overdueReview.className}
              `}
            >
              {overdueReview.label}
            </span>
          </div>
        )}

        {/* OVERDUE REASON */}

        {isOverdue && task.overdue_reason && (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5">

            <div>
              <p className="text-[10px] font-semibold text-slate-700">
                Your Submitted Reason
              </p>

              <p className="mt-1 whitespace-pre-wrap break-words text-[10px] leading-[18px] text-slate-500">
                {task.overdue_reason}
              </p>
            </div>

            {task.overdue_admin_remark && (
              <div className="border-t border-slate-200 pt-2">
                <p className="text-[10px] font-semibold text-slate-700">
                  Admin Remark
                </p>

                <p className="mt-1 whitespace-pre-wrap break-words text-[10px] leading-[18px] text-slate-500">
                  {task.overdue_admin_remark}
                </p>
              </div>
            )}
          </div>
        )}

        {/* SUBMIT REASON */}

        {canSubmitOverdueReason && (
          <button
            type="button"
            onClick={() => onSubmitOverdueReason(task)}
            className="
              mt-3 inline-flex w-fit items-center gap-1.5
              rounded-lg border border-[#2E3192]/15
              bg-[#2E3192]/[0.05] px-2.5 py-2
              text-[10px] font-semibold text-[#2E3192]
              transition hover:bg-[#2E3192]
              hover:text-white
            "
          >
            <MessageSquareText size={12} />
            Submit Reason
          </button>
        )}

        {/* SPACING */}

        <div className="flex-1" />

        {/* FOOTER */}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-3">

          {/* TASK DATE */}

          <div className="flex min-w-0 items-center gap-1.5 text-[9px] text-slate-400">
            <CalendarDays
              size={12}
              className="shrink-0"
            />

            <span className="truncate">
              {formatDate(task.task_date)}
            </span>
          </div>

          {/* DUE DATE */}

          <div
            className={`
              flex min-w-0 items-center gap-1.5
              text-[9px] font-medium
              ${
                isOverdue
                  ? "text-rose-600"
                  : "text-slate-500"
              }
            `}
          >
            {isOverdue ? (
              <AlertCircle
                size={12}
                className="shrink-0"
              />
            ) : (
              <Clock3
                size={12}
                className="shrink-0"
              />
            )}

            <span className="truncate">
              Due {formatDate(task.due_date)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
