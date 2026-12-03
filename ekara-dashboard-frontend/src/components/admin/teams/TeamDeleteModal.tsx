
"use client";

import { AlertTriangle, X, Trash2 } from "lucide-react";

import type { Team } from "@/src/types/admin/team.types";

/* ========================= Props ========================= */

interface TeamDeleteModalProps {
  isOpen: boolean;
  team: Team | null;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

/* ========================= Component ========================= */

export default function TeamDeleteModal({
  isOpen,
  team,
  onClose,
  onConfirm,
  isDeleting = false,
}: TeamDeleteModalProps) {
  if (!isOpen || !team) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-[2px]"
      onClick={isDeleting ? undefined : onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-delete-title"
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* ========================= Header ========================= */}

        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={18} strokeWidth={1.9} />
            </div>

            <h2
              id="team-delete-title"
              className="text-base font-semibold text-slate-900"
            >
              Delete Team
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* ========================= Content ========================= */}

        <div className="px-5 py-6 sm:px-6">
          <div className="flex flex-col items-center text-center">

            {/* Warning Icon */}

            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertTriangle size={27} strokeWidth={1.8} />
            </div>

            {/* Message */}

            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              Are you sure?
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              You are about to delete the team{" "}
              <span className="font-semibold text-slate-800">
                "{team.name}"
              </span>
              . This action cannot be undone.
            </p>

            {/* Warning Box */}

            <div className="mt-5 w-full rounded-xl border border-red-100 bg-red-50/70 px-4 py-3 text-left">
              <p className="text-xs leading-5 text-red-700">
                <span className="font-semibold">Note:</span>{" "}
                The team will be removed and its team memberships will also
                be deleted. Employee accounts will not be deleted.
              </p>
            </div>
          </div>
        </div>

        {/* ========================= Footer ========================= */}

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 size={15} />

            {isDeleting ? "Deleting..." : "Delete Team"}
          </button>

        </div>
      </div>
    </div>
  );
}
