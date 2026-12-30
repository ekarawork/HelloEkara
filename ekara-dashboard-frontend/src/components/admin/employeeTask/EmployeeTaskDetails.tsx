
"use client";

import {
  X,
  FileText,
  User,
  Mail,
  Phone,
  Hash,
  Building2,
  Briefcase,
  CalendarDays,
  Clock3,
  Bell,
  Tag,
  Flag,
  CheckCircle2,
  StickyNote,
  CalendarPlus,
  CalendarClock,
  UserRound,
  MessageSquareText,
  ShieldCheck,
  ShieldX,
  Database,
  ClipboardList,
  AlertCircle,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import { Poppins } from "next/font/google";

import type {
  EmployeeTask,
  ReviewEmployeeTaskOverdueReasonPayload,
} from "@/src/types/admin/employeeTask.types";

import EmployeeTaskStatusBadge from "./EmployeeTaskStatusBadge";
import EmployeeTaskPriorityBadge from "./EmployeeTaskPriorityBadge";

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
  task: EmployeeTask | null;
  isOpen: boolean;
  onClose: () => void;
  onReview: (
    payload: ReviewEmployeeTaskOverdueReasonPayload
  ) => void;
  isReviewing: boolean;
}

/* =========================================================
   DATE FORMATTERS
========================================================= */

const formatDate = (
  date: string | null | undefined
): string => {
  if (!date) return "Not added";

  const parsedDate = new Date(
    `${date.slice(0, 10)}T00:00:00`
  );

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (
  date: string | null | undefined
): string => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* =========================================================
   OVERDUE REVIEW CONFIG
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
  isOpen,
  onClose,
  onReview,
  isReviewing,
}: EmployeeTaskDetailsProps) {
  const [adminRemark, setAdminRemark] = useState("");

  useEffect(() => {
    setAdminRemark("");
  }, [task?.uuid]);

  if (!isOpen || !task) {
    return null;
  }

  /* =====================================================
     TASK DATA
  ===================================================== */

  const employeeName =
    `${task.employee?.first_name || ""} ${
      task.employee?.last_name || ""
    }`.trim() || "Unknown Employee";

  const employeeInitials = (
    `${task.employee?.first_name?.[0] || ""}${
      task.employee?.last_name?.[0] || ""
    }`
  ).toUpperCase();

  const overdueReviewStatus = task.overdue_review_status;

  const overdueReview = overdueReviewStatus
    ? OVERDUE_REVIEW_CONFIG[overdueReviewStatus]
    : null;

  const hasOverdueReason =
    task.status === "OVERDUE" &&
    Boolean(task.overdue_reason);

  const canReviewOverdueReason =
    hasOverdueReason &&
    overdueReviewStatus !== "VALID" &&
    overdueReviewStatus !== "INVALID";

  /* =====================================================
     REVIEW HANDLER
  ===================================================== */

  const handleReview = (
    reviewStatus: "VALID" | "INVALID"
  ) => {
    if (!task.overdue_reason || isReviewing) {
      return;
    }

    onReview({
      review_status: reviewStatus,
      admin_remark: adminRemark.trim() || null,
    });
  };

  /* =====================================================
     RENDER
  ===================================================== */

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
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-task-details-title"
        className="flex max-h-[calc(100vh-16px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[calc(100vh-40px)]"
        onClick={(event) => event.stopPropagation()}
      >

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5">

          <div className="flex min-w-0 items-center gap-2.5">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
              <FileText size={18} />
            </div>

            <div className="min-w-0">
              <h2
                id="employee-task-details-title"
                className="text-sm font-bold text-slate-900"
              >
                Employee Task Details
              </h2>

              <p className="mt-0.5 text-[10px] text-slate-500">
                Complete task and employee information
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
                <span className="text-sm font-bold">
                  {employeeInitials || "ET"}
                </span>
              </div>

              {/* TASK INFORMATION */}

              <div className="min-w-0 flex-1">

                <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
                  {task.title}
                </h3>

                <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">

                  <span className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
                    {task.category || "General Task"}
                  </span>

                  <span className="h-1 w-1 shrink-0 rounded-full bg-slate-300" />

                  <span className="text-[10px] font-medium text-[#2E3192]">
                    {employeeName}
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
              />

              <EmployeeTaskPriorityBadge
                priority={task.priority}
              />

            </div>

          </div>

          {/* =====================================================
              EMPLOYEE INFORMATION
          ===================================================== */}

          <DetailSection
            title="Employee Information"
            icon={<UserRound size={16} />}
          >

            <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

              <DetailItem
                icon={<User size={16} />}
                label="Employee Name"
                value={employeeName}
              />

              <DetailItem
                icon={<Hash size={16} />}
                label="Employee Code"
                value={task.employee?.employee_code || "Not available"}
              />

              <DetailItem
                icon={<Mail size={16} />}
                label="Email Address"
                value={task.employee?.email || "Not available"}
              />

              <DetailItem
                icon={<Phone size={16} />}
                label="Phone Number"
                value={task.employee?.phone || "Not added"}
              />

              <DetailItem
                icon={<Building2 size={16} />}
                label="Department"
                value={task.employee?.department || "Not added"}
              />

              <DetailItem
                icon={<Briefcase size={16} />}
                label="Designation"
                value={task.employee?.designation || "Not added"}
              />

            </div>

          </DetailSection>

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
                label="Reminder At"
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
                value={task.category || "General"}
              />

              <DetailItem
                icon={<Flag size={16} />}
                label="Priority"
                value={task.priority.replace("_", " ")}
              />

              <DetailItem
                icon={<CheckCircle2 size={16} />}
                label="Task Status"
                value={task.status.replace("_", " ")}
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
                {task.description || "No description provided."}
              </p>

            </div>

          </DetailSection>

          {/* =====================================================
              TASK NOTES
          ===================================================== */}

          <DetailSection
            title="Additional Notes"
            icon={<StickyNote size={16} />}
          >

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">

              <p className="whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">
                {task.notes || "No additional notes available."}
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

                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                      (
                        overdueReview ||
                        OVERDUE_REVIEW_CONFIG.PENDING
                      ).className
                    }`}
                  >
                    {
                      (
                        overdueReview ||
                        OVERDUE_REVIEW_CONFIG.PENDING
                      ).label
                    }
                  </span>

                </div>

                {/* EMPLOYEE REASON */}

                <div className="rounded-xl border border-slate-200/80 bg-white p-3">

                  <div className="flex items-center gap-2">
                    <MessageSquareText
                      size={15}
                      className="text-slate-400"
                    />

                    <p className="text-[10px] font-semibold text-slate-500">
                      Employee's Submitted Reason
                    </p>
                  </div>

                  <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-6 text-slate-700">
                    {task.overdue_reason}
                  </p>

                </div>

                {/* SUBMITTED DATE */}

                <DetailItem
                  icon={<CalendarClock size={16} />}
                  label="Reason Submitted At"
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

                    <div className="flex items-center gap-2">
                      <ShieldCheck
                        size={15}
                        className="text-indigo-600"
                      />

                      <p className="text-[10px] font-semibold text-indigo-800">
                        Admin Remark
                      </p>
                    </div>

                    <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">
                      {task.overdue_admin_remark}
                    </p>

                  </div>
                )}

                {/* REVIEW ACTIONS */}

                {canReviewOverdueReason && (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">

                    <div>
                      <label
                        htmlFor="overdue-admin-remark"
                        className="mb-2 block text-[11px] font-semibold text-slate-700"
                      >
                        Admin Remark
                        <span className="ml-1 font-normal text-slate-400">
                          (Optional)
                        </span>
                      </label>

                      <textarea
                        id="overdue-admin-remark"
                        rows={3}
                        maxLength={5000}
                        value={adminRemark}
                        onChange={(event) =>
                          setAdminRemark(event.target.value)
                        }
                        disabled={isReviewing}
                        placeholder="Write your review remark..."
                        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs leading-5 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-100"
                      />

                      <p className="mt-1 text-right text-[10px] text-slate-400">
                        {adminRemark.length}/5000
                      </p>
                    </div>

                    {/* APPROVE / REJECT */}

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">

                      <button
                        type="button"
                        disabled={isReviewing}
                        onClick={() => handleReview("INVALID")}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <ShieldX size={14} />

                        {isReviewing
                          ? "Submitting..."
                          : "Reject Reason"}
                      </button>

                      <button
                        type="button"
                        disabled={isReviewing}
                        onClick={() => handleReview("VALID")}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-xs font-semibold text-white transition hover:bg-[#252879] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <ShieldCheck size={14} />

                        {isReviewing
                          ? "Submitting..."
                          : "Approve Reason"}
                      </button>

                    </div>

                  </div>
                )}

                {/* REVIEW MESSAGES */}

                {overdueReviewStatus === "PENDING" && (
                  <ReviewMessage
                    color="amber"
                    message="This employee's explanation is waiting for admin review. Please review the reason and submit your decision."
                  />
                )}

                {overdueReviewStatus === "VALID" && (
                  <ReviewMessage
                    color="emerald"
                    message="This reason has been approved. The task remains overdue, but it is exempt from the applicable overdue performance penalty."
                  />
                )}

                {overdueReviewStatus === "INVALID" && (
                  <ReviewMessage
                    color="red"
                    message="This reason has been rejected. The task remains overdue and is subject to the applicable overdue performance penalty."
                  />
                )}

              </div>

            </DetailSection>
          )}

          {/* =====================================================
              RECORD INFORMATION
          ===================================================== */}

          <DetailSection
            title="Record Information"
            icon={<CalendarPlus size={16} />}
          >

            <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">

              <DetailItem
                icon={<CalendarPlus size={16} />}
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
                value={
                  task.created_by
                    ? String(task.created_by)
                    : "System"
                }
              />

              <DetailItem
                icon={<UserRound size={16} />}
                label="Updated By"
                value={
                  task.updated_by
                    ? String(task.updated_by)
                    : "System"
                }
              />

            </div>

          </DetailSection>

        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <div className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-4 py-3 sm:px-5">

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#2E3192] px-5 text-xs font-semibold text-white transition hover:bg-[#252879]"
          >
            Close
          </button>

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
