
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
  Clock,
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
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import type {
  EmployeeTask,
  ReviewEmployeeTaskOverdueReasonPayload,
} from "@/src/types/admin/employeeTask.types";

import EmployeeTaskStatusBadge from "./EmployeeTaskStatusBadge";
import EmployeeTaskPriorityBadge from "./EmployeeTaskPriorityBadge";

/* ========================= Props ========================= */

interface EmployeeTaskDetailsProps {
  task: EmployeeTask | null;
  isOpen: boolean;
  onClose: () => void;

  onReview: (
    payload: ReviewEmployeeTaskOverdueReasonPayload
  ) => void;

  isReviewing: boolean;
}

/* ========================= Date Formatter ========================= */

const formatDate = (
  date: string | null | undefined
): string => {
  if (!date) {
    return "Not added";
  }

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

/* ========================= Date Time Formatter ========================= */

const formatDateTime = (
  date: string | null | undefined
): string => {
  if (!date) {
    return "Not available";
  }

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

/* ========================= Overdue Review Configuration ========================= */

const OVERDUE_REVIEW_CONFIG = {
  PENDING: {
    label: "Awaiting Admin Review",
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
  },
  VALID: {
    label: "Reason Approved",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  INVALID: {
    label: "Reason Rejected",
    className:
      "border-red-200 bg-red-50 text-red-700",
  },
};

/* ========================= Component ========================= */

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

  const overdueReviewStatus = task.overdue_review_status;

  const overdueReview =
    overdueReviewStatus
      ? OVERDUE_REVIEW_CONFIG[overdueReviewStatus]
      : null;

  const hasOverdueReason =
    task.status === "OVERDUE" &&
    Boolean(task.overdue_reason);

  const canReviewOverdueReason =
    hasOverdueReason &&
    overdueReviewStatus !== "VALID" &&
    overdueReviewStatus !== "INVALID";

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

  /* ========================= Employee Information ========================= */

  const employeeName = `${task.employee?.first_name || ""} ${
    task.employee?.last_name || ""
  }`.trim() || "Unknown Employee";

  const employeeInitials = (
    `${task.employee?.first_name?.[0] || ""}${
      task.employee?.last_name?.[0] || ""
    }`
  ).toUpperCase();

  /* ========================= Render ========================= */

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={onClose}
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-task-details-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >

        {/* ========================= Header ========================= */}

        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F0FF]">
              <FileText
                size={19}
                className="text-[#2E3192]"
              />
            </div>

            <div className="min-w-0">

              <h2
                id="employee-task-details-title"
                className="text-sm font-semibold text-slate-900"
              >
                Employee Task Details
              </h2>

              <p className="mt-0.5 text-xs text-slate-400">
                Task information and employee details
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-slate-700"
          >
            <X
              size={18}
              strokeWidth={1.8}
            />
          </button>

        </div>

        {/* ========================= Content ========================= */}

        <div className="overflow-y-auto px-5 py-5 sm:px-6">

          <div className="space-y-5">

            {/* ========================= Task Profile ========================= */}

            <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F0F0FF] text-[#2E3192]">
                <FileText
                  size={21}
                  strokeWidth={1.8}
                />
              </div>

              <div className="min-w-0 flex-1">

                <h3 className="break-words text-sm font-semibold text-slate-900">
                  {task.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {task.description || "No description provided"}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">

                  <EmployeeTaskStatusBadge
                    status={task.status}
                  />

                  <EmployeeTaskPriorityBadge
                    priority={task.priority}
                  />

                </div>

              </div>

            </div>

            {/* ========================= Employee Information ========================= */}

            <DetailSection title="Employee Information">

              <DetailItem
                icon={<User size={15} />}
                label="Employee name"
                value={employeeName}
              />

              <DetailItem
                icon={<Hash size={15} />}
                label="Employee code"
                value={task.employee?.employee_code || "Not available"}
              />

              <DetailItem
                icon={<Mail size={15} />}
                label="Email"
                value={task.employee?.email || "Not available"}
              />

              <DetailItem
                icon={<Phone size={15} />}
                label="Phone"
                value={task.employee?.phone || "Not added"}
              />

              <DetailItem
                icon={<Building2 size={15} />}
                label="Department"
                value={task.employee?.department || "Not added"}
              />

              <DetailItem
                icon={<Briefcase size={15} />}
                label="Designation"
                value={task.employee?.designation || "Not added"}
              />

            </DetailSection>

            {/* ========================= Task Information ========================= */}

            <DetailSection title="Task Information">

              <DetailItem
                icon={<FileText size={15} />}
                label="Task title"
                value={task.title}
              />

              <DetailItem
                icon={<Tag size={15} />}
                label="Category"
                value={task.category || "General"}
              />

              <DetailItem
                icon={<Flag size={15} />}
                label="Priority"
                value={task.priority.replace("_", " ")}
              />

              <DetailItem
                icon={<CheckCircle2 size={15} />}
                label="Task status"
                value={task.status.replace("_", " ")}
              />

              <DetailItem
                icon={<CalendarDays size={15} />}
                label="Task date"
                value={formatDate(task.task_date)}
              />

              <DetailItem
                icon={<CalendarClock size={15} />}
                label="Due date"
                value={formatDate(task.due_date)}
              />

              <DetailItem
                icon={<Bell size={15} />}
                label="Reminder at"
                value={formatDateTime(task.reminder_at)}
              />

              <DetailItem
                icon={<CheckCircle2 size={15} />}
                label="Completed at"
                value={formatDateTime(task.completed_at)}
              />

            </DetailSection>

            {/* ========================= Task Notes ========================= */}

            <DetailSection title="Task Notes">

              <DetailItem
                icon={<StickyNote size={15} />}
                label="Additional notes"
                value={task.notes || "No additional notes available"}
              />

            </DetailSection>

            {/* ========================= Overdue Reason Review ========================= */}

            {hasOverdueReason && (
              <DetailSection title="Overdue Reason Review">

                {/* Review Status */}

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-50 px-3.5 py-3">

                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      size={15}
                      className="text-slate-400"
                    />

                    <span className="text-xs font-medium text-slate-600">
                      Review status
                    </span>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${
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

                {/* Employee Submitted Reason */}

                <div className="border-b border-slate-50 px-3.5 py-3">

                  <div className="mb-2 flex items-center gap-2">
                    <MessageSquareText
                      size={15}
                      className="text-slate-400"
                    />

                    <p className="text-[10px] text-slate-400">
                      Employee's submitted reason
                    </p>
                  </div>

                  <p className="whitespace-pre-wrap break-words text-xs leading-6 font-medium text-slate-700">
                    {task.overdue_reason}
                  </p>

                </div>

                {/* Submission Date */}

                <DetailItem
                  icon={<CalendarClock size={15} />}
                  label="Reason submitted at"
                  value={formatDateTime(
                    task.overdue_reason_submitted_at
                  )}
                />

                {/* Review Date */}

                {task.overdue_reviewed_at && (
                  <DetailItem
                    icon={<Clock size={15} />}
                    label="Reviewed at"
                    value={formatDateTime(
                      task.overdue_reviewed_at
                    )}
                  />
                )}

                {/* Admin Remark */}

                {task.overdue_admin_remark && (
                  <div className="border-b border-slate-50 px-3.5 py-3">

                    <p className="mb-2 text-[10px] text-slate-400">
                      Admin remark
                    </p>

                    <p className="whitespace-pre-wrap break-words text-xs leading-6 font-medium text-slate-700">
                      {task.overdue_admin_remark}
                    </p>

                  </div>
                )}

                {/* Review Actions */}

                {canReviewOverdueReason && (
                  <div className="space-y-3 bg-slate-50/70 px-3.5 py-4">

                    <div>
                      <label
                        htmlFor="overdue-admin-remark"
                        className="mb-2 block text-xs font-semibold text-slate-700"
                      >
                        Admin remark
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
                        className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-100"
                      />

                      <p className="mt-1 text-right text-[10px] text-slate-400">
                        {adminRemark.length}/5000
                      </p>
                    </div>

<div className="flex flex-wrap justify-end gap-2">

  <button
    type="button"
    disabled={isReviewing}
    onClick={() => handleReview("INVALID")}
    className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <ShieldX size={14} />
    {isReviewing ? "Submitting..." : "Reject Reason"}
  </button>

  <button
    type="button"
    disabled={isReviewing}
    onClick={() => handleReview("VALID")}
    className="inline-flex items-center gap-2 rounded-lg bg-[#2E3192] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#242778] disabled:cursor-not-allowed disabled:opacity-50"
  >
    <ShieldCheck size={14} />
    {isReviewing ? "Submitting..." : "Approve Reason"}
  </button>

</div>

                  </div>
                )}

                {/* Review Information */}

                {overdueReviewStatus === "VALID" && (
                  <div className="border-t border-emerald-100 bg-emerald-50/60 px-3.5 py-3">
                    <p className="text-xs leading-5 text-emerald-700">
                      This reason has been approved. The task remains overdue, but it is exempt from the applicable overdue performance penalty.
                    </p>
                  </div>
                )}

                {overdueReviewStatus === "INVALID" && (
                  <div className="border-t border-red-100 bg-red-50/60 px-3.5 py-3">
                    <p className="text-xs leading-5 text-red-700">
                      This reason has been rejected. The task remains overdue and is subject to the applicable overdue performance penalty.
                    </p>
                  </div>
                )}

                {canReviewOverdueReason && (
                  <div className="border-t border-amber-100 bg-amber-50/60 px-3.5 py-3">
                    <p className="text-xs leading-5 text-amber-700">
                      Please review the employee's explanation. Your decision will be shared with the employee.
                    </p>
                  </div>
                )}

              </DetailSection>
            )}

            {/* ========================= Record Information ========================= */}

            <DetailSection title="Record Information">

              <DetailItem
                icon={<CalendarPlus size={15} />}
                label="Created at"
                value={formatDateTime(task.createdAt)}
              />

              <DetailItem
                icon={<Clock size={15} />}
                label="Last updated"
                value={formatDateTime(task.updatedAt)}
              />

              <DetailItem
                icon={<UserRound size={15} />}
                label="Created by"
                value={
                  task.created_by
                    ? String(task.created_by)
                    : "System"
                }
              />

              <DetailItem
                icon={<UserRound size={15} />}
                label="Updated by"
                value={
                  task.updated_by
                    ? String(task.updated_by)
                    : "System"
                }
              />

            </DetailSection>

          </div>

        </div>

        {/* ========================= Footer ========================= */}

        <div className="flex justify-end border-t border-slate-100 bg-white px-5 py-3 sm:px-6">

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#2E3192] px-5 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#242778]"
          >
            Close
          </button>

        </div>

      </div>

    </div>
  );
}

/* ========================= Detail Section ========================= */

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>

      <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
        {title}
      </h4>

      <div className="space-y-0 rounded-xl border border-slate-100 bg-white">
        {children}
      </div>

    </section>
  );
}

/* ========================= Detail Item ========================= */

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
    <div className="flex items-start gap-3 border-b border-slate-50 px-3.5 py-3 last:border-b-0">

      {icon && (
        <div className="mt-0.5 shrink-0 text-slate-400">
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 break-words text-xs font-medium text-slate-700">
          {value}
        </p>

      </div>

    </div>
  );
}
