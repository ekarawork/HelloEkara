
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
} from "lucide-react";

import type {
  Task,
  OverdueReviewStatus,
} from "@/src/types/employee/task.types";

/* =========================================================
   Constants
========================================================= */

const MIN_REASON_LENGTH = 5;
const MAX_REASON_LENGTH = 5000;

/* =========================================================
   Props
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
   Component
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
     Reset Modal State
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
     Status Configuration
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
     Submit Handler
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
     Date Formatter
  ======================================================== */

  const formatDate = (
    value?: string | null
  ) => {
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
     Don't Render for Non-Overdue Tasks
  ======================================================== */

  if (!isOverdue) {
    return null;
  }

  /* =======================================================
     Render
  ======================================================== */

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white p-4">

        {/* ========================= Header ========================= */}

        <div className="flex items-start gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <AlertCircle size={19} />
          </div>

          <div className="min-w-0 flex-1">

            <h3 className="text-sm font-semibold text-slate-800">
              Overdue Reason
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Your task is overdue. Please provide an
              explanation for the delay.
            </p>

          </div>

        </div>

        {/* ========================= No Reason ========================= */}

        {!hasReason && (
          <div className="mt-4">

            <div className="rounded-lg border border-amber-100 bg-amber-50/70 p-3">
              <p className="text-xs leading-5 text-amber-800">
                Please submit a reason explaining why
                this task could not be completed by
                its due date.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              disabled={!canSubmit || isSubmitting}
              className="
                mt-3
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-lg
                bg-[#2E3192]
                px-4
                py-2.5
                text-sm
                font-semibold
                text-white
                transition
                hover:bg-[#242779]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <FileText size={16} />
              Submit Overdue Reason
            </button>

          </div>
        )}

        {/* ========================= Pending ========================= */}

        {hasReason &&
          reviewStatus === "PENDING" && (
            <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-3">

              <div className="flex items-center gap-2 text-blue-700">
                <Clock3 size={16} />

                <p className="text-xs font-semibold">
                  Waiting for Admin Review
                </p>
              </div>

              <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                {reason}
              </p>

              <p className="mt-3 text-[11px] text-slate-500">
                Submitted:{" "}
                {formatDate(
                  assignment?.overdue_reason_submitted_at
                )}
              </p>

            </div>
          )}

        {/* ========================= Valid ========================= */}

        {hasReason &&
          reviewStatus === "VALID" && (
            <div className="mt-4 rounded-lg border border-emerald-100 bg-emerald-50 p-3">

              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 size={16} />

                <p className="text-xs font-semibold">
                  Overdue Reason Approved
                </p>
              </div>

              <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                {reason}
              </p>

              <p className="mt-3 text-[11px] text-emerald-700">
                Reviewed:{" "}
                {formatDate(
                  assignment?.overdue_reviewed_at
                )}
              </p>

            </div>
          )}

        {/* ========================= Invalid ========================= */}

        {hasReason &&
          reviewStatus === "INVALID" && (
            <div className="mt-4">

              <div className="rounded-lg border border-red-100 bg-red-50 p-3">

                <div className="flex items-center gap-2 text-red-700">
                  <AlertCircle size={16} />

                  <p className="text-xs font-semibold">
                    Reason Rejected
                  </p>
                </div>

                <p className="mt-2 text-[11px] font-medium text-slate-500">
                  Previously Submitted Reason
                </p>

                <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                  {reason}
                </p>

                {adminRemark && (
                  <div className="mt-3 rounded-lg border border-red-100 bg-white p-3">

                    <div className="flex items-center gap-2 text-red-700">
                      <MessageSquareText size={14} />

                      <p className="text-[11px] font-semibold">
                        Admin Remark
                      </p>
                    </div>

                    <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                      {adminRemark}
                    </p>

                    <p className="mt-2 text-[10px] text-slate-400">
                      Reviewed:{" "}
                      {formatDate(
                        assignment?.overdue_reviewed_at
                      )}
                    </p>

                  </div>
                )}

              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                disabled={isSubmitting}
                className="
                  mt-3
                  inline-flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-lg
                  bg-[#2E3192]
                  px-4
                  py-2.5
                  text-sm
                  font-semibold
                  text-white
                  transition
                  hover:bg-[#242779]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                <RefreshCw size={15} />
                Resubmit Overdue Reason
              </button>

            </div>
          )}

        {/* ========================= Unknown Review State ========================= */}

        {hasReason &&
          !reviewStatus && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">

              <p className="text-xs font-medium text-slate-600">
                Your overdue reason has been submitted.
              </p>

              <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-500">
                {reason}
              </p>

            </div>
          )}

      </div>

      {/* =====================================================
          Submit / Resubmit Modal
      ====================================================== */}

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
            backdrop-blur-[2px]
          "
          onClick={(event) => {
            if (
              event.target ===
              event.currentTarget &&
              !isSubmitting
            ) {
              setIsModalOpen(false);
            }
          }}
        >

          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

            {/* ========================= Modal Header ========================= */}

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
                  <FileText size={19} />
                </div>

                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {reviewStatus === "INVALID"
                      ? "Resubmit Overdue Reason"
                      : "Submit Overdue Reason"}
                  </h3>

                  <p className="mt-0.5 text-xs text-slate-500">
                    Explain the reason for the delay
                  </p>
                </div>

              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={isSubmitting}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>

            </div>

            {/* ========================= Modal Body ========================= */}

            <div className="space-y-4 p-5">

              <div>
                <label
                  htmlFor="overdue-reason"
                  className="mb-2 block text-sm font-semibold text-slate-700"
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
                    text-sm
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

                  <p className="text-[11px] text-slate-400">
                    Minimum {MIN_REASON_LENGTH} characters
                  </p>

                  <p
                    className={`text-[11px] font-medium ${
                      reasonInput.length >= MAX_REASON_LENGTH
                        ? "text-red-600"
                        : "text-slate-400"
                    }`}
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
                <div className="rounded-lg border border-amber-100 bg-amber-50 p-3">
                  <p className="text-xs leading-5 text-amber-800">
                    Please review the admin's feedback and
                    provide an updated explanation.
                  </p>
                </div>
              )}

            </div>

            {/* ========================= Modal Footer ========================= */}

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={isSubmitting}
                className="
                  rounded-lg
                  border
                  border-slate-200
                  bg-white
                  px-4
                  py-2.5
                  text-sm
                  font-medium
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
                  rounded-lg
                  bg-[#2E3192]
                  px-5
                  py-2.5
                  text-sm
                  font-semibold
                  text-white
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
    </>
  );
}
