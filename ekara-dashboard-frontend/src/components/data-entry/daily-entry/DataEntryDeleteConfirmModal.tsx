"use client";

import { useEffect } from "react";
import { Poppins } from "next/font/google";

import {
  AlertTriangle,
  X,
  Trash2,
} from "lucide-react";

/* FONT */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

interface DataEntryDeleteConfirmModalProps {
  isOpen: boolean;
  isLoading?: boolean;
  title?: string;
  description?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DataEntryDeleteConfirmModal({
  isOpen,
  isLoading = false,
  title = "Delete Performance?",
  description = "Are you sure you want to delete this performance record? This record will be moved to trash.",
  onConfirm,
  onCancel,
}: DataEntryDeleteConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isLoading) {
        onCancel();
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className={`${poppins.className} fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/45 px-4 py-5 backdrop-blur-[3px]`}
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isLoading
        ) {
          onCancel();
        }
      }}
    >
      <div
        className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.22)] animate-in fade-in zoom-in-95 duration-200"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="h-[3px] w-full bg-gradient-to-r from-red-500 via-rose-400 to-orange-300" />

        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          aria-label="Close confirmation"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X size={17} />
        </button>

        <div className="px-5 pb-5 pt-7 sm:px-6 sm:pb-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-500">
            <AlertTriangle size={26} strokeWidth={1.8} />
          </div>

          <h3 className="mt-4 text-center text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            {title}
          </h3>

          <p className="mx-auto mt-2 max-w-[330px] text-center text-xs leading-6 text-slate-500 sm:text-sm">
            {description}
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[125px]"
            >
              No, Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-500 px-5 text-sm font-semibold text-white shadow-sm shadow-red-200 transition hover:bg-red-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-[145px]"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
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