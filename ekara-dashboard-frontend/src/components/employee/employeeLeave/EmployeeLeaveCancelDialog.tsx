
"use client";

import { useEffect } from "react";
import { Poppins } from "next/font/google";

import {
  AlertTriangle,
  X,
  Ban,
  Loader2,
  CalendarDays,
} from "lucide-react";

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

interface EmployeeLeaveCancelDialogProps {
  isOpen: boolean;
  isLoading?: boolean;
  leaveUuid?: string;
  leaveType?: string;
  startDate?: string;
  endDate?: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (date?: string): string => {
  if (!date) return "-";

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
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

export default function EmployeeLeaveCancelDialog({
  isOpen,
  isLoading = false,
  leaveUuid,
  leaveType,
  startDate,
  endDate,
  onConfirm,
  onClose,
}: EmployeeLeaveCancelDialogProps) {

  /* =======================================================
     ESCAPE + BODY SCROLL LOCK
  ======================================================= */

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isLoading) {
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
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  /* =======================================================
     CONFIRM HANDLER
  ======================================================= */

  const handleConfirm = async () => {
    await onConfirm();
  };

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
          !isLoading
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-leave-title"
        className="
          relative
          w-full max-w-[420px]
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

        <div className="h-[3px] w-full bg-gradient-to-r from-red-500 via-rose-400 to-orange-300" />

        {/* =====================================================
            CLOSE BUTTON
        ===================================================== */}

        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          aria-label="Close confirmation"
          className="
            absolute right-4 top-4
            z-10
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

          {/* WARNING ICON */}

          <div className="
            mx-auto flex h-14 w-14
            items-center justify-center
            rounded-2xl
            border border-red-100
            bg-red-50
            text-red-500
          ">
            <AlertTriangle
              size={26}
              strokeWidth={1.8}
            />
          </div>

          {/* TITLE */}

          <h3
            id="cancel-leave-title"
            className="
              mt-4 text-center
              text-base font-bold tracking-tight
              text-slate-900
              sm:text-lg
            "
          >
            Cancel Leave Request?
          </h3>

          {/* DESCRIPTION */}

          <p className="
            mx-auto mt-2
            max-w-[330px]
            text-center text-xs
            leading-6 text-slate-500
            sm:text-sm
          ">
            Are you sure you want to cancel this leave request?
            This action will change your leave application status
            to cancelled.
          </p>

          {/* =====================================================
              LEAVE INFORMATION
          ===================================================== */}

          {(leaveType || startDate || endDate || leaveUuid) && (
            <div className="
              mt-5
              rounded-xl
              border border-slate-200
              bg-slate-50/70
              p-3.5
            ">

              <div className="mb-3 flex items-center gap-2">
                <div className="
                  flex h-7 w-7
                  items-center justify-center
                  rounded-lg
                  bg-indigo-50
                  text-[#2E3192]
                ">
                  <CalendarDays size={14} />
                </div>

                <p className="
                  text-[10px] font-semibold
                  uppercase tracking-[0.07em]
                  text-slate-500
                ">
                  Leave Information
                </p>
              </div>

              <div className="space-y-2.5">

                {leaveType && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="shrink-0 text-[11px] text-slate-400">
                      Leave Type
                    </span>

                    <span className="
                      min-w-0 text-right
                      text-xs font-semibold
                      text-slate-700
                      [overflow-wrap:anywhere]
                    ">
                      {leaveType}
                    </span>
                  </div>
                )}

                {startDate && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="shrink-0 text-[11px] text-slate-400">
                      Start Date
                    </span>

                    <span className="text-right text-xs font-semibold text-slate-700">
                      {formatDate(startDate)}
                    </span>
                  </div>
                )}

                {endDate && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="shrink-0 text-[11px] text-slate-400">
                      End Date
                    </span>

                    <span className="text-right text-xs font-semibold text-slate-700">
                      {formatDate(endDate)}
                    </span>
                  </div>
                )}

              </div>

              {leaveUuid && (
                <div className="mt-3 border-t border-slate-200 pt-3">
                  <p className="text-[10px] font-medium text-slate-400">
                    Leave ID
                  </p>

                  <p className="
                    mt-1 break-all
                    text-[10px] font-medium
                    leading-5 text-slate-600
                  ">
                    {leaveUuid}
                  </p>
                </div>
              )}

            </div>
          )}

          {/* =====================================================
              WARNING INFORMATION
          ===================================================== */}

          <div className="
            mt-4 flex items-start gap-2.5
            rounded-xl
            border border-amber-100
            bg-amber-50/80
            px-3 py-3
          ">

            <AlertTriangle
              size={15}
              className="mt-0.5 shrink-0 text-amber-600"
              strokeWidth={2}
            />

            <p className="
              text-[10px] font-medium
              leading-5 text-amber-700
            ">
              Please note that your leave request will no longer
              be considered for approval after cancellation.
            </p>

          </div>

          {/* =====================================================
              ACTION BUTTONS
          ===================================================== */}

          <div className="
            mt-6 flex flex-col-reverse
            gap-2.5
            sm:flex-row sm:justify-center
          ">

            {/* KEEP REQUEST */}

            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="
                inline-flex h-10
                items-center justify-center
                rounded-xl
                border border-slate-200
                bg-white
                px-5
                text-sm font-semibold text-slate-600
                transition
                hover:bg-slate-50 hover:text-slate-800
                disabled:cursor-not-allowed disabled:opacity-50
                sm:min-w-[125px]
              "
            >
              Keep Request
            </button>

            {/* CONFIRM CANCEL */}

            <button
              type="button"
              onClick={handleConfirm}
              disabled={isLoading}
              className="
                inline-flex h-10
                items-center justify-center gap-2
                rounded-xl
                bg-red-500
                px-5
                text-sm font-semibold text-white
                shadow-sm shadow-red-200
                transition
                hover:bg-red-600
                active:scale-[0.98]
                disabled:cursor-not-allowed disabled:opacity-60
                sm:min-w-[155px]
              "
            >
              {isLoading ? (
                <>
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />
                  Cancelling...
                </>
              ) : (
                <>
                  <Ban size={15} />
                  Yes, Cancel Leave
                </>
              )}
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}
