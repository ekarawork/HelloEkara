
"use client";

import {
  X,
  CheckCircle2,
  XCircle,
  MessageSquare,
  AlertCircle,
  Loader2,
  UserRound,
  ShieldCheck,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import { Poppins } from "next/font/google";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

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
     ESCAPE + BODY SCROLL LOCK
  ======================================================= */

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, isSubmitting, onClose]);

  /* =======================================================
     CONFIG
  ======================================================= */

  const isApprove = action === "APPROVE";

  const title = isApprove
    ? "Approve Leave Request?"
    : "Reject Leave Request?";

  const description = isApprove
    ? "Are you sure you want to approve this employee leave request? The employee will be notified of the decision."
    : "Are you sure you want to reject this employee leave request? Please provide a reason for rejection.";

  const ActionIcon = isApprove
    ? CheckCircle2
    : XCircle;

  const accentColor = isApprove
    ? "from-emerald-500 via-green-400 to-teal-300"
    : "from-red-500 via-rose-400 to-orange-300";

  const iconStyle = isApprove
    ? "border-emerald-100 bg-emerald-50 text-emerald-600"
    : "border-red-100 bg-red-50 text-red-500";

  const buttonStyle = isApprove
    ? "bg-emerald-600 shadow-emerald-200 hover:bg-emerald-700 focus:ring-emerald-100"
    : "bg-red-500 shadow-red-200 hover:bg-red-600 focus:ring-red-100";

  const buttonLabel = isApprove
    ? "Yes, Approve Leave"
    : "Yes, Reject Leave";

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
      className={`
        ${poppins.className}
        fixed inset-0 z-[120]
        flex items-center justify-center
        overflow-y-auto
        bg-slate-950/45
        px-4 py-5
        backdrop-blur-[3px]
      `}
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSubmitting
        ) {
          handleClose();
        }
      }}
    >
      {/* =====================================================
          DIALOG
      ===================================================== */}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-leave-action-title"
        className="
          relative
          w-full max-w-[440px]
          overflow-hidden
          rounded-2xl
          border border-slate-200
          bg-white
          shadow-[0_25px_80px_rgba(15,23,42,0.22)]
          animate-in fade-in zoom-in-95 duration-200
        "
        onMouseDown={(event) => event.stopPropagation()}
      >

        {/* =====================================================
            TOP ACCENT
        ===================================================== */}

        <div
          className={`h-[3px] w-full bg-gradient-to-r ${accentColor}`}
        />

        {/* =====================================================
            CLOSE BUTTON
        ===================================================== */}

        <button
          type="button"
          onClick={handleClose}
          disabled={isSubmitting}
          aria-label="Close dialog"
          className="
            absolute right-4 top-4 z-10
            flex h-8 w-8 items-center justify-center
            rounded-lg
            text-slate-400
            transition
            hover:bg-slate-100 hover:text-slate-700
            disabled:cursor-not-allowed disabled:opacity-40
          "
        >
          <X size={17} />
        </button>

        {/* =====================================================
            CONTENT
        ===================================================== */}

        <div className="px-5 pb-5 pt-7 sm:px-6 sm:pb-6">

          {/* ACTION ICON */}

          <div
            className={`
              mx-auto flex h-14 w-14
              items-center justify-center
              rounded-2xl border
              ${iconStyle}
            `}
          >
            <ActionIcon
              size={27}
              strokeWidth={1.8}
            />
          </div>

          {/* TITLE */}

          <h3
            id="employee-leave-action-title"
            className="
              mt-4 text-center
              text-base font-bold tracking-tight
              text-slate-900
              sm:text-lg
            "
          >
            {title}
          </h3>

          {/* DESCRIPTION */}

          <p className="
            mx-auto mt-2
            max-w-[350px]
            text-center text-xs
            leading-6 text-slate-500
            sm:text-sm
          ">
            {description}
          </p>

          {/* =====================================================
              EMPLOYEE INFORMATION
          ===================================================== */}

          {employeeName && (
            <div className="
              mt-5 flex items-center gap-3
              rounded-xl
              border border-slate-200
              bg-slate-50/70
              p-3.5
            ">

              <div className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl
                bg-indigo-50
                text-[#2E3192]
              ">
                <UserRound size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="
                  text-[10px] font-medium
                  uppercase tracking-[0.07em]
                  text-slate-400
                ">
                  Employee
                </p>

                <p className="
                  mt-1 break-words
                  text-xs font-semibold
                  text-slate-800
                ">
                  {employeeName}
                </p>
              </div>

              <ShieldCheck
                size={17}
                className="shrink-0 text-slate-300"
              />

            </div>
          )}

          {/* =====================================================
              ADMIN REMARKS
          ===================================================== */}

          <div className="mt-5">

            <label
              htmlFor="admin-leave-remarks"
              className="
                mb-2 flex items-center gap-2
                text-xs font-semibold
                text-slate-700
              "
            >
              <div className="
                flex h-7 w-7
                items-center justify-center
                rounded-lg
                bg-indigo-50
                text-[#2E3192]
              ">
                <MessageSquare size={14} />
              </div>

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
              className="
                w-full resize-none
                rounded-xl
                border border-slate-200
                bg-white
                px-3.5 py-3
                text-xs leading-6
                text-slate-700
                outline-none
                transition
                placeholder:text-slate-400
                focus:border-indigo-400
                focus:ring-2 focus:ring-indigo-50
                disabled:cursor-not-allowed
                disabled:bg-slate-50
                disabled:opacity-70
              "
            />

            {/* REMARKS FOOTER */}

            <div className="
              mt-2 flex min-h-[20px]
              items-start justify-between gap-2
            ">

              <div className="min-w-0 flex-1">

                {validationError ? (
                  <p className="
                    flex items-start gap-1.5
                    text-[10px] font-medium
                    leading-4 text-red-600
                  ">
                    <AlertCircle
                      size={12}
                      className="mt-0.5 shrink-0"
                    />
                    {validationError}
                  </p>
                ) : (
                  <p className="text-[10px] leading-4 text-slate-400">
                    {isApprove
                      ? "You can add an optional approval note."
                      : "Remarks are required for rejection."}
                  </p>
                )}

              </div>

              <span className="
                shrink-0 text-[10px]
                tabular-nums text-slate-400
              ">
                {adminRemarks.length}/1000
              </span>

            </div>

          </div>

          {/* =====================================================
              ACTION BUTTONS
          ===================================================== */}

          <div className="
            mt-6 flex flex-col-reverse
            gap-2.5
            sm:flex-row sm:justify-center
          ">

            {/* CANCEL */}

            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="
                inline-flex h-10
                items-center justify-center
                rounded-xl
                border border-slate-200
                bg-white
                px-5
                text-sm font-semibold
                text-slate-600
                transition
                hover:bg-slate-50 hover:text-slate-800
                disabled:cursor-not-allowed
                disabled:opacity-50
                sm:min-w-[120px]
              "
            >
              Cancel
            </button>

            {/* CONFIRM ACTION */}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`
                inline-flex h-10
                items-center justify-center gap-2
                rounded-xl
                px-5
                text-sm font-semibold
                text-white
                shadow-sm
                transition
                focus:outline-none focus:ring-4
                active:scale-[0.98]
                disabled:cursor-not-allowed
                disabled:opacity-60
                sm:min-w-[165px]
                ${buttonStyle}
              `}
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />
                  Processing...
                </>
              ) : (
                <>
                  <ActionIcon size={15} />
                  {buttonLabel}
                </>
              )}
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}
