
"use client";

import { Poppins } from "next/font/google";

import {
  AlertTriangle,
  Loader2,
  X,
  Trash2,
  UsersRound,
} from "lucide-react";

import type { Team } from "@/src/types/admin/team.types";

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

interface TeamDeleteModalProps {
  isOpen: boolean;
  team: Team | null;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function TeamDeleteModal({
  isOpen,
  team,
  onClose,
  onConfirm,
  isDeleting = false,
}: TeamDeleteModalProps) {
  /* =====================================================
     CONDITIONAL RENDER
  ===================================================== */

  if (!isOpen || !team) {
    return null;
  }

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div
      className={`${poppins.className} fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/45 px-4 py-5 backdrop-blur-[3px]`}
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isDeleting
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-delete-title"
        className="relative my-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.22)] animate-in fade-in zoom-in-95 duration-200"
        onMouseDown={(event) => event.stopPropagation()}
      >

        {/* =================================================
            TOP ACCENT
        ================================================= */}

        <div className="h-[3px] w-full bg-gradient-to-r from-red-500 via-rose-400 to-orange-300" />

        {/* =================================================
            CLOSE BUTTON
        ================================================= */}

        <button
          type="button"
          onClick={onClose}
          disabled={isDeleting}
          aria-label="Close delete team modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X size={17} />
        </button>

        <div className="px-5 pb-5 pt-7 sm:px-6 sm:pb-6">

          {/* =================================================
              WARNING ICON
          ================================================= */}

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-500">
            <AlertTriangle
              size={26}
              strokeWidth={1.8}
            />
          </div>

          {/* =================================================
              HEADING
          ================================================= */}

          <h2
            id="team-delete-title"
            className="mt-4 text-center text-base font-bold tracking-tight text-slate-900 sm:text-lg"
          >
            Delete Team?
          </h2>

          <p className="mx-auto mt-2 max-w-[340px] text-center text-xs leading-6 text-slate-500 sm:text-sm">
            Are you sure you want to move{" "}
            <span className="font-semibold text-slate-800">
              {team.name}
            </span>{" "}
            to Trash?
          </p>

          {/* =================================================
              TEAM INFORMATION
          ================================================= */}

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm">
                <UsersRound size={20} />
              </div>

              <div className="min-w-0 flex-1">

                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Team selected for deletion
                </p>

                <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                  {team.name}
                </p>

              </div>

              <div className="shrink-0 rounded-lg border border-red-100 bg-red-50 px-2.5 py-1 text-[9px] font-semibold text-red-600">
                Delete
              </div>

            </div>

            {/* =================================================
                WARNING MESSAGE
            ================================================= */}

            <div className="mt-4 rounded-xl border border-red-100 bg-red-50/80 px-3 py-3">

              <div className="flex items-start gap-2.5">

                <AlertTriangle
                  size={15}
                  className="mt-0.5 shrink-0 text-red-500"
                />

                <p className="text-[10px] leading-5 text-red-700 sm:text-[11px]">
                  <span className="font-semibold">
                    Important:
                  </span>{" "}
                  The team and its team memberships will be removed.
                  Employee accounts will not be deleted.
                </p>

              </div>

            </div>

          </div>

          {/* =================================================
              ADDITIONAL NOTE
          ================================================= */}

          <div className="mt-4 flex items-start justify-center gap-2 px-1">

            <AlertTriangle
              size={13}
              className="mt-0.5 shrink-0 text-amber-500"
            />

            <p className="text-center text-[11px] leading-5 text-slate-400">
              The team will be moved to Trash. You can restore it
              later if needed.
            </p>

          </div>

          {/* =================================================
              ACTION BUTTONS
          ================================================= */}

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">

            {/* CANCEL */}

            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[125px]"
            >
              No, Cancel
            </button>

            {/* CONFIRM DELETE */}

            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-500 px-5 text-sm font-semibold text-white shadow-sm shadow-red-200 transition hover:bg-red-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-red-300 disabled:shadow-none sm:min-w-[155px]"
            >
              {isDeleting ? (
                <>
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={15} />
                  Yes, Delete
                </>
              )}
            </button>

          </div>

        </div>
      </div>
    </div>
  );
}
