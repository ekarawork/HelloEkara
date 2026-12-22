
"use client";

import {
  AlertTriangle,
  X,
  Ban,
  Loader2,
} from "lucide-react";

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

  if (!isOpen) return null;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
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
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      >

        {/* HEADER */}

        <div className="relative flex items-center justify-center border-b border-slate-100 px-5 py-5">

          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
            <AlertTriangle
              size={23}
              className="text-red-500"
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close dialog"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={17} />
          </button>

        </div>

        {/* BODY */}

        <div className="px-5 py-5 text-center">

          <h3
            id="cancel-leave-title"
            className="text-base font-bold text-slate-800"
          >
            Cancel Leave Request?
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500">
            Are you sure you want to cancel this leave request?
            This action will change your leave application status
            to cancelled.
          </p>

          {/* LEAVE DETAILS */}

          {(leaveType || startDate || endDate || leaveUuid) && (
            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4 text-left">

              {leaveType && (
                <div className="flex items-center justify-between gap-3 py-1">
                  <span className="text-[11px] text-slate-400">
                    Leave Type
                  </span>

                  <span className="text-xs font-semibold text-slate-700">
                    {leaveType}
                  </span>
                </div>
              )}

              {startDate && (
                <div className="flex items-center justify-between gap-3 py-1">
                  <span className="text-[11px] text-slate-400">
                    Start Date
                  </span>

                  <span className="text-xs font-semibold text-slate-700">
                    {formatDate(startDate)}
                  </span>
                </div>
              )}

              {endDate && (
                <div className="flex items-center justify-between gap-3 py-1">
                  <span className="text-[11px] text-slate-400">
                    End Date
                  </span>

                  <span className="text-xs font-semibold text-slate-700">
                    {formatDate(endDate)}
                  </span>
                </div>
              )}

              {leaveUuid && (
                <div className="mt-2 border-t border-slate-200 pt-2">
                  <p className="break-all text-[10px] text-slate-400">
                    Leave ID: {leaveUuid}
                  </p>
                </div>
              )}

            </div>
          )}

          {/* WARNING */}

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 px-3 py-3 text-left">
            <AlertTriangle
              size={14}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <p className="text-[10px] leading-5 text-amber-700">
              Please note that your leave request will no longer
              be considered for approval after cancellation.
            </p>
          </div>

        </div>

        {/* FOOTER */}

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:justify-end">

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="h-10 rounded-lg border border-slate-200 bg-white px-5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Keep Request
          </button>

          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={isLoading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-red-500 px-5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2
                  size={14}
                  className="animate-spin"
                />
                Cancelling...
              </>
            ) : (
              <>
                <Ban size={14} />
                Yes, Cancel Leave
              </>
            )}
          </button>

        </div>

      </div>
    </div>
  );
}
