
"use client";

import {
  X,
  CheckCircle2,
  XCircle,
  MessageSquare,
  AlertCircle,
  Loader2,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

/* =========================================================
   TYPES
========================================================= */

export type EmployeeLeaveActionType =
  | "APPROVE"
  | "REJECT";

interface EmployeeLeaveActionDialogProps {
  isOpen: boolean;

  action: EmployeeLeaveActionType | null;

  employeeName?: string;

  isSubmitting?: boolean;

  onClose: () => void;

  onConfirm: (adminRemarks: string) => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveActionDialog({
  isOpen,
  action,
  employeeName,
  isSubmitting = false,
  onClose,
  onConfirm,
}: EmployeeLeaveActionDialogProps) {

  /* =======================================================
     STATE
  ======================================================= */

  const [adminRemarks, setAdminRemarks] = useState("");

  const [validationError, setValidationError] = useState("");

  /* =======================================================
     RESET STATE
  ======================================================= */

  useEffect(() => {
    if (isOpen) {
      setAdminRemarks("");
      setValidationError("");
    }
  }, [isOpen, action]);

  /* =======================================================
     CONFIG
  ======================================================= */

  const isApprove = action === "APPROVE";

  const title = isApprove
    ? "Approve Leave Request"
    : "Reject Leave Request";

  const description = isApprove
    ? "Are you sure you want to approve this employee leave request?"
    : "Are you sure you want to reject this employee leave request?";

  const ActionIcon = isApprove
    ? CheckCircle2
    : XCircle;

  const actionColor = isApprove
    ? "text-emerald-600"
    : "text-red-600";

  const iconBackground = isApprove
    ? "bg-emerald-50"
    : "bg-red-50";

  const buttonColor = isApprove
    ? "bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-100"
    : "bg-red-600 hover:bg-red-700 focus:ring-red-100";

  const buttonLabel = isApprove
    ? "Approve Leave"
    : "Reject Leave";

  /* =======================================================
     CLOSE HANDLER
  ======================================================= */

  const handleClose = () => {
    if (isSubmitting) return;

    setAdminRemarks("");
    setValidationError("");

    onClose();
  };

  /* =======================================================
     SUBMIT HANDLER
  ======================================================= */

  const handleSubmit = () => {
    const remarks = adminRemarks.trim();

    if (!isApprove && !remarks) {
      setValidationError(
        "Please enter remarks before rejecting this leave request."
      );

      return;
    }

    if (remarks.length > 1000) {
      setValidationError(
        "Remarks cannot exceed 1000 characters."
      );

      return;
    }

    setValidationError("");

    onConfirm(remarks);
  };

  /* =======================================================
     CLOSED STATE
  ======================================================= */

  if (!isOpen || !action) {
    return null;
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >

      {/* DIALOG */}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-leave-action-title"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >

        {/* HEADER */}

        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">

          <div className="flex items-center gap-3">

            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBackground}`}
            >
              <ActionIcon
                size={20}
                className={actionColor}
              />
            </div>

            <div>
              <h3
                id="employee-leave-action-title"
                className="text-sm font-bold text-slate-800"
              >
                {title}
              </h3>

              <p className="mt-0.5 text-[11px] text-slate-400">
                Employee Leave Management
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={17} />
          </button>

        </div>

        {/* BODY */}

        <div className="space-y-4 px-5 py-5">

          {/* CONFIRMATION */}

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">

            <p className="text-xs leading-5 text-slate-600">
              {description}
            </p>

            {employeeName && (
              <p className="mt-2 text-xs font-bold text-slate-800">
                Employee: {employeeName}
              </p>
            )}

          </div>

          {/* REMARKS */}

          <div>

            <label
              htmlFor="admin-leave-remarks"
              className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700"
            >
              <MessageSquare
                size={14}
                className="text-slate-400"
              />

              Admin Remarks

              {!isApprove && (
                <span className="text-red-500">*</span>
              )}

              {isApprove && (
                <span className="font-normal text-slate-400">
                  (Optional)
                </span>
              )}

            </label>

            <textarea
              id="admin-leave-remarks"
              rows={4}
              maxLength={1000}
              value={adminRemarks}
              onChange={(event) => {
                setAdminRemarks(event.target.value);
                setValidationError("");
              }}
              placeholder={
                isApprove
                  ? "Enter approval remarks (optional)..."
                  : "Enter reason for rejecting this leave request..."
              }
              disabled={isSubmitting}
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 disabled:bg-slate-50 disabled:opacity-70"
            />

            <div className="mt-1.5 flex items-center justify-between">

              {validationError ? (
                <p className="flex items-center gap-1 text-[10px] font-medium text-red-600">
                  <AlertCircle size={12} />
                  {validationError}
                </p>
              ) : (
                <p className="text-[10px] text-slate-400">
                  {isApprove
                    ? "You can add an optional note."
                    : "Remarks are required for rejection."}
                </p>
              )}

              <span className="ml-auto text-[10px] text-slate-400">
                {adminRemarks.length}/1000
              </span>

            </div>

          </div>

        </div>

        {/* FOOTER */}

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4">

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold text-white shadow-sm transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${buttonColor}`}
          >
            {isSubmitting ? (
              <>
                <Loader2
                  size={14}
                  className="animate-spin"
                />

                Processing...
              </>
            ) : (
              <>
                <ActionIcon size={14} />

                {buttonLabel}
              </>
            )}
          </button>

        </div>

      </div>

    </div>
  );
}
