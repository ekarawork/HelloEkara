"use client";

import type { ReactNode } from "react";

import {
  X,
  Pencil,
  CalendarDays,
  Clock3,
  Bell,
  Tag,
  Flag,
  FileText,
  StickyNote,
  UserRound,
  CheckCircle2,
  CalendarCheck,
  MessageSquareText,
  Database,
  ClipboardList,
  AlertCircle,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type { EmployeeTask } from "@/src/types/employee/employeeTask.types";
import EmployeeTaskStatusBadge from "./EmployeeTaskStatusBadge";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskDetailsProps {
  task: EmployeeTask;
  onClose: () => void;
  onEdit?: (task: EmployeeTask) => void;
  isLoading?: boolean;
}

/* =========================================================
   DATE FORMATTERS
========================================================= */

const formatDate = (
  value?: string | Date | null
): string => {
  if (!value) return "Not set";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (
  value?: string | Date | null
): string => {
  if (!value) return "Not set";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* =========================================================
   REVIEW CONFIG
========================================================= */

const OVERDUE_REVIEW_CONFIG = {
  PENDING: {
    label: "Awaiting Admin Review",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  VALID: {
    label: "Reason Approved",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  INVALID: {
    label: "Reason Rejected",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskDetails({
  task,
  onClose,
  onEdit,
  isLoading = false,
}: EmployeeTaskDetailsProps) {
  const isCompleted = task.status === "COMPLETED";
  const isCancelled = task.status === "CANCELLED";
  const canEdit = !isCompleted && !isCancelled;

  const overdueReviewStatus = task.overdue_review_status;

  const overdueReview = overdueReviewStatus
    ? OVERDUE_REVIEW_CONFIG[overdueReviewStatus]
    : null;

  const hasOverdueReason =
    task.status === "OVERDUE" &&
    Boolean(task.overdue_reason);

  const priorityConfig = {
    LOW: {
      label: "Low",
      color: "text-slate-600",
      background: "bg-slate-100",
    },
    MEDIUM: {
      label: "Medium",
      color: "text-blue-700",
      background: "bg-blue-50",
    },
    HIGH: {
      label: "High",
      color: "text-orange-700",
      background: "bg-orange-50",
    },
    URGENT: {
      label: "Urgent",
      color: "text-red-700",
      background: "bg-red-50",
    },
  };

  const priority =
    priorityConfig[task.priority] || priorityConfig.LOW;

  const initials = task.title
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className={`
        ${poppins.className}
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-slate-900/45
        p-2 backdrop-blur-[2px]
        sm:p-5
      `}
    >
      <div className="flex max-h-[calc(100vh-16px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[calc(100vh-40px)]">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5">

          <div className="flex min-w-0 items-center gap-2.5">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
              <FileText size={18} />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900">
                Task Details
              </h2>

              <p className="mt-0.5 text-[10px] text-slate-500">
                Complete information about your task
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={17} />
          </button>

        </div>

        {/* =====================================================
            CONTENT
        ===================================================== */}

        <div className="task-scroll min-h-0 flex-1 space-y-5 overflow-y-auto p-3 sm:p-5">

          {/* =====================================================
              TASK PROFILE HEADER
          ===================================================== */}

          <div className="relative w-full min-w-0 overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/60 p-3 sm:p-5">

            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

            <div className="relative flex min-w-0 items-center gap-2.5 sm:gap-3">

              {/* TASK AVATAR */}

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-sm font-bold text-[#2E3192] shadow-sm sm:h-14 sm:w-14">
                {initials || "TK"}
              </div>

              {/* TASK TITLE */}

              <div className="min-w-0 flex-1">

                <h3
                  className={`break-words text-sm font-bold sm:text-base ${
                    isCompleted
                      ? "text-slate-400 line-through"
                      : "text-slate-900"
                  }`}
                >
                  {task.title}
                </h3>

                <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">

                  <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                    {task.category || "General Task"}
                  </span>

                  <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />

                  <span className="text-[10px] font-medium text-[#2E3192]">
                    Employee Task
                  </span>

                </div>

              </div>

              <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white/80 text-[#2E3192] shadow-sm sm:flex">
                <ClipboardList size={19} strokeWidth={1.8} />
              </div>

            </div>

            {/* STATUS + PRIORITY */}

            <div className="relative mt-4 flex flex-wrap items-center gap-2">

              <EmployeeTaskStatusBadge
                status={task.status}
                showIcon
              />

              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold ${priority.background} ${priority.color}`}
              >
                <Flag size={11} />
                {priority.label} Priority
              </span>

              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 size={11} />
                  Completed
                </span>
              )}

            </div>

          </div>

          {/* =====================================================
              TASK INFORMATION
          ===================================================== */}

          <DetailSection
            title="Task Information"
            icon={<Database size={16} />}
          >

            <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

              <DetailItem
                icon={<CalendarDays size={16} />}
                label="Task Date"
                value={formatDate(task.task_date)}
              />

              <DetailItem
                icon={<Clock3 size={16} />}
                label="Due Date"
                value={formatDate(task.due_date)}
              />

              <DetailItem
                icon={<Bell size={16} />}
                label="Reminder"
                value={formatDateTime(task.reminder_at)}
              />

              <DetailItem
                icon={<CheckCircle2 size={16} />}
                label="Completed At"
                value={formatDateTime(task.completed_at)}
              />

              <DetailItem
                icon={<Tag size={16} />}
                label="Category"
                value={task.category || "Not categorized"}
              />

              <DetailItem
                icon={<Flag size={16} />}
                label="Priority"
                value={`${priority.label} Priority`}
              />

            </div>

          </DetailSection>

          {/* =====================================================
              DESCRIPTION
          ===================================================== */}

          <DetailSection
            title="Description"
            icon={<FileText size={16} />}
          >

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">

              <p className="whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">
                {task.description || "No description added."}
              </p>

            </div>

          </DetailSection>

          {/* =====================================================
              ADDITIONAL INFORMATION
          ===================================================== */}

          <DetailSection
            title="Additional Information"
            icon={<CalendarCheck size={16} />}
          >

            <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

              <DetailItem
                icon={<CalendarCheck size={16} />}
                label="Created At"
                value={formatDateTime(task.createdAt)}
              />

              <DetailItem
                icon={<Clock3 size={16} />}
                label="Last Updated"
                value={formatDateTime(task.updatedAt)}
              />

              <DetailItem
                icon={<UserRound size={16} />}
                label="Created By"
                value={task.createdBy?.name || "Not available"}
              />

            </div>

          </DetailSection>

          {/* =====================================================
              NOTES
          ===================================================== */}

          <DetailSection
            title="Notes"
            icon={<StickyNote size={16} />}
          >

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">

              <p className="whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">
                {task.notes || "No additional notes."}
              </p>

            </div>

          </DetailSection>

          {/* =====================================================
              OVERDUE REASON & ADMIN REVIEW
          ===================================================== */}

          {hasOverdueReason && (
            <DetailSection
              title="Overdue Reason & Admin Review"
              icon={<MessageSquareText size={16} />}
            >

              <div className="space-y-3">

                {/* REVIEW STATUS */}

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">

                  <div className="flex items-center gap-2">

                    <AlertCircle
                      size={15}
                      className="text-slate-400"
                    />

                    <span className="text-[10px] font-semibold text-slate-500">
                      Review Status
                    </span>

                  </div>

                  {overdueReview ? (
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold ${overdueReview.className}`}
                    >
                      {overdueReview.label}
                    </span>
                  ) : (
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                      Not Reviewed
                    </span>
                  )}

                </div>

                {/* SUBMITTED REASON */}

                <div className="rounded-xl border border-slate-200/80 bg-white p-3">

                  <p className="text-[10px] font-semibold text-slate-500">
                    Your Submitted Reason
                  </p>

                  <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-6 text-slate-700">
                    {task.overdue_reason}
                  </p>

                </div>

                {/* SUBMITTED DATE */}

                <DetailItem
                  icon={<CalendarCheck size={16} />}
                  label="Submitted At"
                  value={formatDateTime(
                    task.overdue_reason_submitted_at
                  )}
                />

                {/* REVIEWED DATE */}

                {task.overdue_reviewed_at && (
                  <DetailItem
                    icon={<Clock3 size={16} />}
                    label="Reviewed At"
                    value={formatDateTime(
                      task.overdue_reviewed_at
                    )}
                  />
                )}

                {/* ADMIN REMARK */}

                {task.overdue_admin_remark && (
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">

                    <p className="text-[10px] font-semibold text-indigo-800">
                      Admin Remark
                    </p>

                    <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">
                      {task.overdue_admin_remark}
                    </p>

                  </div>
                )}

                {/* REVIEW MESSAGES */}

                {task.overdue_review_status === "PENDING" && (
                  <ReviewMessage
                    color="amber"
                    message="Your reason has been submitted successfully and is waiting for admin review."
                  />
                )}

                {task.overdue_review_status === "VALID" && (
                  <ReviewMessage
                    color="emerald"
                    message="Your reason has been approved by admin. This overdue task will be exempted from the applicable overdue performance penalty."
                  />
                )}

                {task.overdue_review_status === "INVALID" && (
                  <ReviewMessage
                    color="red"
                    message="Your reason has been rejected by admin. This task will remain subject to the applicable overdue performance penalty."
                  />
                )}

              </div>

            </DetailSection>
          )}

        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:flex-row sm:justify-end sm:px-5">

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Close
          </button>

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              disabled={isLoading || !canEdit}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-xs font-semibold text-white transition hover:bg-[#252879] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil size={13} />
              Edit Task
            </button>
          )}

        </div>

      </div>
    </div>
  );
}

/* =========================================================
   DETAIL SECTION
========================================================= */

function DetailSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="w-full min-w-0 max-w-full">

      <div className="mb-3 flex min-w-0 items-center gap-2">

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
          {icon}
        </div>

        <h4 className="min-w-0 break-words text-[11px] font-bold uppercase tracking-[0.07em] text-slate-600">
          {title}
        </h4>

      </div>

      <div className="box-border w-full min-w-0 max-w-full rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_2px_10px_rgba(15,23,42,0.025)] transition-all duration-200 hover:border-indigo-100 sm:p-3">
        {children}
      </div>

    </section>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  icon,
  label,
  value,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="group box-border flex w-full min-w-0 max-w-full items-start gap-2 overflow-hidden rounded-xl border border-transparent bg-slate-50/70 px-2.5 py-3 transition-all duration-200 hover:border-indigo-100 hover:bg-indigo-50/40 sm:gap-3 sm:px-3">

      {icon && (
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-400 shadow-sm transition-colors duration-200 group-hover:border-indigo-100 group-hover:text-[#2E3192]">
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-medium text-slate-400">
          {label}
        </p>

        <p
          title={value}
          className="mt-1 break-words text-xs font-semibold leading-5 text-slate-700 [overflow-wrap:anywhere]"
        >
          {value}
        </p>

      </div>

    </div>
  );
}

/* =========================================================
   REVIEW MESSAGE
========================================================= */

function ReviewMessage({
  color,
  message,
}: {
  color: "amber" | "emerald" | "red";
  message: string;
}) {
  const colorClasses = {
    amber: "border-amber-100 bg-amber-50/60 text-amber-700",
    emerald: "border-emerald-100 bg-emerald-50/60 text-emerald-700",
    red: "border-red-100 bg-red-50/60 text-red-700",
  };

  return (
    <div
      className={`rounded-xl border p-3 text-[10px] leading-5 ${colorClasses[color]}`}
    >
      {message}
    </div>
  );
}