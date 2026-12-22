
"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock3,
  FileText,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import type {
  TaskAssignment,
  OverdueReviewStatus,
  OverdueReasonReviewPayload,
} from "@/src/types/admin/task.types";

/* =========================================================
   Props
========================================================= */

interface OverdueReasonReviewProps {
  assignment: TaskAssignment;
  onReview: (
    assignmentId: number,
    payload: OverdueReasonReviewPayload
  ) => Promise<boolean>;
  isReviewing?: boolean;
}

/* =========================================================
   Helpers
========================================================= */

const formatDateTime = (
  value?: string | null
): string => {
  if (!value) return "Not available";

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

const getEmployeeName = (
  assignment: TaskAssignment
): string => {
  const employee = assignment.employee;

  if (!employee) return "Assigned Employee";

  return (
    `${employee.first_name || ""} ${
      employee.last_name || ""
    }`.trim() || "Assigned Employee"
  );
};

/* =========================================================
   Status Badge
========================================================= */

const ReviewStatusBadge = ({
  status,
}: {
  status: OverdueReviewStatus | null | undefined;
}) => {
  if (status === "VALID") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 size={13} />
        Valid
      </span>
    );
  }

  if (status === "INVALID") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
        <XCircle size={13} />
        Invalid
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
      <Clock3 size={13} />
      Pending Review
    </span>
  );
};

/* =========================================================
   Component
========================================================= */

export default function OverdueReasonReview({
  assignment,
  onReview,
  isReviewing = false,
}: OverdueReasonReviewProps) {
  const [selectedStatus, setSelectedStatus] =
    useState<"VALID" | "INVALID" | null>(null);

  const [adminRemark, setAdminRemark] =
    useState("");

  const [validationError, setValidationError] =
    useState("");

  const reviewStatus =
    assignment.overdue_review_status;

  const isPending =
    reviewStatus === "PENDING";

  const isReviewed =
    reviewStatus === "VALID" ||
    reviewStatus === "INVALID";

  const employeeName =
    getEmployeeName(assignment);

  const handleReview = async () => {
    setValidationError("");

    if (!selectedStatus) {
      setValidationError(
        "Please select a review decision."
      );
      return;
    }

    const trimmedRemark = adminRemark.trim();

    if (
      selectedStatus === "INVALID" &&
      !trimmedRemark
    ) {
      setValidationError(
        "Admin remark is required when rejecting a reason."
      );
      return;
    }

    if (trimmedRemark.length > 5000) {
      setValidationError(
        "Admin remark cannot exceed 5000 characters."
      );
      return;
    }

    const payload: OverdueReasonReviewPayload = {
      review_status: selectedStatus,
      admin_remark: trimmedRemark || null,
    };

    const success = await onReview(
      assignment.id,
      payload
    );

    if (success) {
      setSelectedStatus(null);
      setAdminRemark("");
      setValidationError("");
    }
  };

  /* =======================================================
     No Reason Submitted
  ======================================================== */

  if (!assignment.overdue_reason) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      {/* ========================= Header ========================= */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <FileText size={19} />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900">
              Overdue Reason
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              Submitted by {employeeName}
            </p>
          </div>
        </div>

        <ReviewStatusBadge status={reviewStatus} />
      </div>

      {/* ========================= Reason ========================= */}

      <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
          {assignment.overdue_reason}
        </p>

        <p className="mt-3 border-t border-slate-200 pt-2.5 text-xs text-slate-400">
          Submitted:{" "}
          {formatDateTime(
            assignment.overdue_reason_submitted_at
          )}
        </p>
      </div>

      {/* ========================= Previous Review ========================= */}

      {isReviewed && (
        <div
          className={`mt-4 rounded-xl border p-3.5 ${
            reviewStatus === "VALID"
              ? "border-emerald-100 bg-emerald-50/50"
              : "border-red-100 bg-red-50/50"
          }`}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck
              size={17}
              className={
                reviewStatus === "VALID"
                  ? "text-emerald-600"
                  : "text-red-600"
              }
            />

            <p className="text-sm font-semibold text-slate-800">
              Admin Review
            </p>
          </div>

          {assignment.overdue_admin_remark && (
            <div className="mt-3">
              <p className="text-xs font-medium text-slate-500">
                Admin Remark
              </p>

              <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                {assignment.overdue_admin_remark}
              </p>
            </div>
          )}

          <div className="mt-3 space-y-1.5 border-t border-slate-200/70 pt-3 text-xs text-slate-500">
            <p>
              Reviewed by:{" "}
              <span className="font-medium text-slate-700">
                {assignment.overdueReviewedBy?.email ||
                  "Admin"}
              </span>
            </p>

            <p>
              Reviewed on:{" "}
              <span className="font-medium text-slate-700">
                {formatDateTime(
                  assignment.overdue_reviewed_at
                )}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* ========================= Pending Review ========================= */}

      {isPending && (
        <div className="mt-4 space-y-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Review Employee Reason
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              Verify the explanation and select your decision.
            </p>
          </div>

          {/* Decision Buttons */}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={isReviewing}
              onClick={() => {
                setSelectedStatus("VALID");
                setValidationError("");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                selectedStatus === "VALID"
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-100"
                  : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <CheckCircle2 size={16} />
              Mark as Valid
            </button>

            <button
              type="button"
              disabled={isReviewing}
              onClick={() => {
                setSelectedStatus("INVALID");
                setValidationError("");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                selectedStatus === "INVALID"
                  ? "border-red-500 bg-red-50 text-red-700 ring-2 ring-red-100"
                  : "border-slate-200 bg-white text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <XCircle size={16} />
              Mark as Invalid
            </button>
          </div>

          {/* Admin Remark */}

          {selectedStatus && (
            <div>
              <label
                htmlFor={`overdue-remark-${assignment.id}`}
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Admin Remark{" "}
                {selectedStatus === "INVALID" ? (
                  <span className="text-red-500">*</span>
                ) : (
                  <span className="font-normal text-slate-400">
                    (Optional)
                  </span>
                )}
              </label>

              <textarea
                id={`overdue-remark-${assignment.id}`}
                rows={3}
                maxLength={5000}
                value={adminRemark}
                onChange={(event) => {
                  setAdminRemark(event.target.value);
                  setValidationError("");
                }}
                placeholder={
                  selectedStatus === "INVALID"
                    ? "Explain why this reason is invalid..."
                    : "Add an optional review remark..."
                }
                disabled={isReviewing}
                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-50"
              />

              <div className="mt-1 flex justify-end">
                <span className="text-[11px] text-slate-400">
                  {adminRemark.length}/5000
                </span>
              </div>
            </div>
          )}

          {/* Validation Error */}

          {validationError && (
            <p className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {validationError}
            </p>
          )}

          {/* Submit */}

          {selectedStatus && (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isReviewing}
                onClick={() => {
                  setSelectedStatus(null);
                  setAdminRemark("");
                  setValidationError("");
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isReviewing}
                onClick={handleReview}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  selectedStatus === "VALID"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {isReviewing
                  ? "Submitting..."
                  : selectedStatus === "VALID"
                  ? "Confirm Approval"
                  : "Confirm Rejection"}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
