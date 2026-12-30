"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Send,
  X,
  ShieldCheck,
  CalendarDays,
  ClipboardCheck,
} from "lucide-react";
import { Poppins } from "next/font/google";
import type {
  Task,
} from "@/src/types/employee/task.types";

/* =========================================================
   CONSTANTS
========================================================= */

const MIN_REASON_LENGTH = 5;
const MAX_REASON_LENGTH = 5000;

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskOverdueReasonProps {
  task: Task;
  isSubmitting?: boolean;
  onSubmit: (
    taskUuid: string,
    reason: string
  ) => Promise<boolean>;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskOverdueReason({
  task,
  isSubmitting = false,
  onSubmit,
}: EmployeeTaskOverdueReasonProps) {

  const assignment = task.assignments?.[0];

  const reason =
    assignment?.overdue_reason || "";

  const reviewStatus =
    assignment?.overdue_review_status || null;

  const adminRemark =
    assignment?.overdue_admin_remark || "";

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [reasonInput, setReasonInput] =
    useState("");

  const [validationError, setValidationError] =
    useState("");

  /* =======================================================
     RESET MODAL STATE
  ======================================================== */

  useEffect(() => {
    if (isModalOpen) {
      setReasonInput(
        reviewStatus === "INVALID"
          ? ""
          : reason
      );

      setValidationError("");
    }
  }, [
    isModalOpen,
    reviewStatus,
    reason,
  ]);

  /* =======================================================
     STATUS CONFIGURATION
  ======================================================== */

  const isOverdue =
    assignment?.status === "OVERDUE";

  const hasReason =
    Boolean(reason.trim());

  const canSubmit =
    isOverdue &&
    (
      !hasReason ||
      reviewStatus === "INVALID"
    );

  /* =======================================================
     SUBMIT HANDLER
  ======================================================== */

  const handleSubmit = async () => {

    const trimmedReason =
      reasonInput.trim();

    if (
      trimmedReason.length <
      MIN_REASON_LENGTH
    ) {
      setValidationError(
        `Please enter at least ${MIN_REASON_LENGTH} characters.`
      );

      return;
    }

    if (
      trimmedReason.length >
      MAX_REASON_LENGTH
    ) {
      setValidationError(
        `Reason cannot exceed ${MAX_REASON_LENGTH} characters.`
      );

      return;
    }

    setValidationError("");

    const success = await onSubmit(
      task.uuid,
      trimmedReason
    );

    if (success) {
      setIsModalOpen(false);
      setReasonInput("");
    }
  };

  /* =======================================================
     DATE FORMATTER
  ======================================================== */

  const formatDate = (
    value?: string | null
  ): string => {

    if (!value) {
      return "Not available";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  /* =======================================================
     DON'T RENDER FOR NON-OVERDUE TASKS
  ======================================================== */

  if (!isOverdue) {
    return null;
  }

  /* =======================================================
     RENDER
  ======================================================== */

return (
  <div
    className={`
      ${poppins.className}
      w-full
      min-w-0
      space-y-4
    `}
  >

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        className="
          relative
          w-full
          overflow-hidden
          rounded-2xl
          border border-indigo-100
          bg-gradient-to-br
          from-indigo-50/90
          via-white
          to-blue-50/70
          p-4
          sm:p-5
        "
      >

        <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-blue-100/50 blur-3xl" />

        <div className="relative flex min-w-0 items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-white text-red-500 shadow-sm sm:h-14 sm:w-14">
            <AlertCircle size={21} />
          </div>

          <div className="min-w-0 flex-1">

            <h3 className="text-sm font-bold text-slate-900 sm:text-base">
              Overdue Reason
            </h3>

            <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
              Your task is overdue. Please provide an
              explanation for the delay.
            </p>

          </div>

          <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white/80 text-[#2E3192] shadow-sm sm:flex">
            <FileText size={19} />
          </div>

        </div>

      </div>

      {/* =====================================================
          SUBMISSION REQUIRED
      ===================================================== */}

      {!hasReason && (

        <section className="w-full">

          <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.025)] sm:p-5">

            <div className="flex items-start gap-3">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Clock3 size={18} />
              </div>

              <div className="min-w-0 flex-1">

                <h4 className="text-xs font-bold text-slate-800">
                  Reason Required
                </h4>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Please explain why this task could not
                  be completed by its due date.
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              disabled={!canSubmit || isSubmitting}
              className="
                mt-4
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-[#2E3192]
                px-4
                py-3
                text-xs
                font-semibold
                text-white
                shadow-sm
                transition-all
                hover:bg-[#242779]
                hover:shadow-md
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <FileText size={16} />
              Submit Overdue Reason
            </button>

          </div>

        </section>
      )}

      {/* =====================================================
          PENDING REVIEW
      ===================================================== */}

      {hasReason &&
        reviewStatus === "PENDING" && (

          <StatusCard
            variant="pending"
            icon={<Clock3 size={18} />}
            title="Waiting for Admin Review"
            description="Your overdue reason has been submitted and is waiting for admin approval."
          >

            <ReasonContent reason={reason} />

            <DateInfo
              label="Submitted"
              value={formatDate(
                assignment?.overdue_reason_submitted_at
              )}
            />

          </StatusCard>
        )}

      {/* =====================================================
          APPROVED
      ===================================================== */}

      {hasReason &&
        reviewStatus === "VALID" && (

          <StatusCard
            variant="approved"
            icon={<CheckCircle2 size={18} />}
            title="Overdue Reason Approved"
            description="Your submitted explanation has been reviewed and approved by the admin."
          >

            <ReasonContent reason={reason} />

            {/* ADMIN APPROVAL NOTE */}

            {adminRemark.trim() && (

              <AdminRemark
                variant="approved"
                remark={adminRemark}
              />

            )}

            <DateInfo
              label="Reviewed"
              value={formatDate(
                assignment?.overdue_reviewed_at
              )}
            />

          </StatusCard>
        )}

      {/* =====================================================
          REJECTED
      ===================================================== */}

      {hasReason &&
        reviewStatus === "INVALID" && (

          <StatusCard
            variant="rejected"
            icon={<AlertCircle size={18} />}
            title="Reason Rejected"
            description="Your submitted explanation was not approved. Please review the admin feedback and submit an updated reason."
          >

            {/* PREVIOUS REASON */}

            <div className="space-y-2">

              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Previously Submitted Reason
              </p>

              <ReasonContent reason={reason} />

            </div>

            {/* ADMIN REJECTION REMARK */}

            {adminRemark.trim() && (

              <AdminRemark
                variant="rejected"
                remark={adminRemark}
              />

            )}

            <DateInfo
              label="Reviewed"
              value={formatDate(
                assignment?.overdue_reviewed_at
              )}
            />

            {/* RESUBMIT BUTTON */}

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              disabled={isSubmitting}
              className="
                mt-4
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-[#2E3192]
                px-4
                py-3
                text-xs
                font-semibold
                text-white
                shadow-sm
                transition-all
                hover:bg-[#242779]
                hover:shadow-md
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <RefreshCw size={16} />
              Resubmit Overdue Reason
            </button>

          </StatusCard>
        )}

      {/* =====================================================
          UNKNOWN REVIEW STATUS
      ===================================================== */}

      {hasReason &&
        !reviewStatus && (

          <StatusCard
            variant="neutral"
            icon={<FileText size={18} />}
            title="Reason Submitted"
            description="Your overdue reason has been submitted."
          >

            <ReasonContent reason={reason} />

          </StatusCard>
        )}

      {/* =====================================================
          SUBMIT / RESUBMIT MODAL
      ===================================================== */}

      {isModalOpen && (

        <div
          className="
            fixed
            inset-0
            z-[200]
            flex
            items-center
            justify-center
            bg-slate-950/50
            p-4
            backdrop-blur-[3px]
          "
          onClick={(event) => {

            if (
              event.target === event.currentTarget &&
              !isSubmitting
            ) {
              setIsModalOpen(false);
            }

          }}
        >

          <div
            className="
              w-full
              max-w-lg
              overflow-hidden
              rounded-2xl
              border border-slate-200
              bg-white
              shadow-2xl
            "
          >

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 to-white px-5 py-4">

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm">
                  <FileText size={19} />
                </div>

                <div className="min-w-0">

                  <h3 className="text-sm font-bold text-slate-900">
                    {reviewStatus === "INVALID"
                      ? "Resubmit Overdue Reason"
                      : "Submit Overdue Reason"}
                  </h3>

                  <p className="mt-1 text-[11px] text-slate-500">
                    Explain the reason for the delay
                  </p>

                </div>

              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={isSubmitting}
                className="
                  rounded-lg
                  p-2
                  text-slate-400
                  transition
                  hover:bg-slate-100
                  hover:text-slate-700
                  disabled:opacity-50
                "
                aria-label="Close modal"
              >
                <X size={19} />
              </button>

            </div>

            {/* MODAL BODY */}

            <div className="space-y-4 p-5">

              <div>

                <label
                  htmlFor="overdue-reason"
                  className="mb-2 block text-xs font-semibold text-slate-700"
                >
                  Your Explanation
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                </label>

                <textarea
                  id="overdue-reason"
                  value={reasonInput}
                  onChange={(event) => {

                    setReasonInput(
                      event.target.value.slice(
                        0,
                        MAX_REASON_LENGTH
                      )
                    );

                    setValidationError("");

                  }}
                  rows={7}
                  maxLength={MAX_REASON_LENGTH}
                  placeholder="Please explain why this task could not be completed within the given deadline..."
                  disabled={isSubmitting}
                  className="
                    w-full
                    resize-y
                    rounded-xl
                    border
                    border-slate-200
                    bg-white
                    px-4
                    py-3
                    text-xs
                    leading-6
                    text-slate-700
                    outline-none
                    transition
                    placeholder:text-slate-400
                    focus:border-[#2E3192]
                    focus:ring-4
                    focus:ring-indigo-100
                    disabled:bg-slate-50
                  "
                />

                <div className="mt-2 flex items-center justify-between gap-3">

                  <p className="text-[10px] text-slate-400">
                    Minimum {MIN_REASON_LENGTH} characters
                  </p>

                  <p
                    className={`
                      text-[10px]
                      font-semibold
                      ${
                        reasonInput.length >= MAX_REASON_LENGTH
                          ? "text-red-600"
                          : "text-slate-400"
                      }
                    `}
                  >
                    {reasonInput.length}/{MAX_REASON_LENGTH}
                  </p>

                </div>

                {validationError && (

                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle size={14} />
                    {validationError}
                  </p>

                )}

              </div>

              {reviewStatus === "INVALID" && (

                <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3">

                  <div className="flex items-center gap-2 text-amber-700">

                    <MessageSquareText size={15} />

                    <p className="text-[11px] font-semibold">
                      Admin Feedback
                    </p>

                  </div>

                  {adminRemark.trim() ? (

                    <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-amber-800">
                      {adminRemark}
                    </p>

                  ) : (

                    <p className="mt-2 text-xs leading-5 text-amber-800">
                      Please review the admin feedback and
                      provide an updated explanation.
                    </p>

                  )}

                </div>

              )}

            </div>

            {/* MODAL FOOTER */}

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={isSubmitting}
                className="
                  rounded-xl
                  border
                  border-slate-200
                  bg-white
                  px-5
                  py-2.5
                  text-xs
                  font-semibold
                  text-slate-600
                  transition
                  hover:bg-slate-100
                  disabled:opacity-50
                "
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={
                  isSubmitting ||
                  reasonInput.trim().length <
                    MIN_REASON_LENGTH
                }
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-[#2E3192]
                  px-5
                  py-2.5
                  text-xs
                  font-semibold
                  text-white
                  shadow-sm
                  transition
                  hover:bg-[#242779]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >

                {isSubmitting ? (

                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                    Submitting...
                  </>

                ) : (

                  <>
                    <Send size={15} />

                    {reviewStatus === "INVALID"
                      ? "Resubmit Reason"
                      : "Submit Reason"}
                  </>

                )}

              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

/* =========================================================
   STATUS CARD
========================================================= */

function StatusCard({
  variant,
  icon,
  title,
  description,
  children,
}: {
  variant: "pending" | "approved" | "rejected" | "neutral";
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {

  const styles = {
    pending: {
      border: "border-blue-100",
      background: "bg-blue-50/40",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      titleColor: "text-blue-800",
    },
    approved: {
      border: "border-emerald-100",
      background: "bg-emerald-50/40",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      titleColor: "text-emerald-800",
    },
    rejected: {
      border: "border-red-100",
      background: "bg-red-50/30",
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
      titleColor: "text-red-800",
    },
    neutral: {
      border: "border-slate-200",
      background: "bg-slate-50/50",
      iconBg: "bg-slate-100",
      iconColor: "text-slate-500",
      titleColor: "text-slate-800",
    },
  }[variant];

  return (
    <section
      className={`
        w-full
        min-w-0
        overflow-hidden
        rounded-2xl
        border
        ${styles.border}
        bg-white
        p-3
        shadow-[0_2px_10px_rgba(15,23,42,0.025)]
        sm:p-4
      `}
    >

      <div className="flex items-start gap-3">

        <div
          className={`
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            ${styles.iconBg}
            ${styles.iconColor}
          `}
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">

          <h4
            className={`
              text-xs
              font-bold
              ${styles.titleColor}
            `}
          >
            {title}
          </h4>

          <p className="mt-1 text-[11px] leading-5 text-slate-500">
            {description}
          </p>

        </div>

      </div>

      <div className="mt-4 space-y-3">

        {children}

      </div>

    </section>
  );
}

/* =========================================================
   REASON CONTENT
========================================================= */

function ReasonContent({
  reason,
}: {
  reason: string;
}) {

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">

      <div className="mb-2 flex items-center gap-2">

        <FileText
          size={14}
          className="shrink-0 text-slate-400"
        />

        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Submitted Explanation
        </p>

      </div>

      <p className="whitespace-pre-wrap break-words text-xs leading-6 text-slate-700">
        {reason}
      </p>

    </div>
  );
}

/* =========================================================
   ADMIN REMARK
========================================================= */

function AdminRemark({
  variant,
  remark,
}: {
  variant: "approved" | "rejected";
  remark: string;
}) {

  const isApproved =
    variant === "approved";

  return (
    <div
      className={`
        rounded-xl
        border
        p-3
        ${
          isApproved
            ? "border-emerald-100 bg-emerald-50/70"
            : "border-red-100 bg-red-50/70"
        }
      `}
    >

      <div
        className={`
          flex
          items-center
          gap-2
          ${
            isApproved
              ? "text-emerald-700"
              : "text-red-700"
          }
        `}
      >

        {isApproved ? (
          <ShieldCheck size={15} />
        ) : (
          <MessageSquareText size={15} />
        )}

        <p className="text-[10px] font-bold uppercase tracking-wider">
          Admin {isApproved ? "Approval Note" : "Remark"}
        </p>

      </div>

      <p
        className={`
          mt-2
          whitespace-pre-wrap
          break-words
          text-xs
          leading-6
          ${
            isApproved
              ? "text-emerald-800"
              : "text-red-800"
          }
        `}
      >
        {remark}
      </p>

    </div>
  );
}

/* =========================================================
   DATE INFO
========================================================= */

function DateInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {

  return (
    <div className="flex min-w-0 items-center gap-2 border-t border-slate-100 pt-3">

      <CalendarDays
        size={14}
        className="shrink-0 text-slate-400"
      />

      <p className="text-[10px] text-slate-400">
        {label}:
      </p>

      <p className="min-w-0 break-words text-[10px] font-semibold text-slate-600">
        {value}
      </p>

    </div>
  );
}