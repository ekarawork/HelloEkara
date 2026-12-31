"use client";

import { useEffect, useId, type ReactNode } from "react";

import {
  X,
  CalendarDays,
  CalendarPlus,
  CalendarCheck,
  Sparkles,
  Save,
  Loader2,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

interface SocialCalendarShootScheduleModalProps {
  open: boolean;
  mode?: "create" | "edit";
  isLoading?: boolean;
  children: ReactNode;
  formId: string;
  onClose: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function SocialCalendarShootScheduleModal({
  open,
  mode = "create",
  isLoading = false,
  children,
  formId,
  onClose,
}: SocialCalendarShootScheduleModalProps) {
  const titleId = useId();

  const isEdit = mode === "edit";

  /* =====================================================
     ESCAPE KEY & BODY SCROLL
  ===================================================== */

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isLoading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, isLoading, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 px-4 py-6 backdrop-blur-[5px]"
      role="presentation"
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
        aria-labelledby={titleId}
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/60 bg-white shadow-[0_25px_80px_-20px_rgba(15,23,42,0.35)]"
      >
        {/* ===============================================
            HEADER
        =============================================== */}

        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#2E3192] via-[#4145B5] to-[#6266D8] px-5 pb-5 pt-5 sm:px-6">
          {/* Decorative Elements */}

          <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -right-2 -top-8 h-28 w-28 rounded-full border border-white/10" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner backdrop-blur-sm">
                {isEdit ? (
                  <CalendarCheck className="h-5 w-5 text-white" />
                ) : (
                  <CalendarPlus className="h-5 w-5 text-white" />
                )}
              </div>

              <div>
                <div className="mb-1 flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-indigo-200" />

                  <span className="text-[9px] font-semibold uppercase tracking-[2px] text-indigo-100">
                    Social Calendar
                  </span>
                </div>

                <h2
                  id={titleId}
                  className="text-lg font-bold tracking-tight text-white"
                >
                  {isEdit
                    ? "Edit Shoot Schedule"
                    : "Create Shoot Schedule"}
                </h2>

                <p className="mt-1 text-[11px] text-indigo-100">
                  {isEdit
                    ? "Update client shoot schedule details"
                    : "Schedule a new client shoot"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              aria-label="Close shoot schedule modal"
              className="rounded-xl border border-white/15 bg-white/10 p-2 text-white/80 transition-all hover:bg-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative mt-5 flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-sm">
            <CalendarDays className="h-4 w-4 shrink-0 text-indigo-200" />

            <p className="text-[11px] font-medium leading-5 text-white/90">
              {isEdit
                ? "Modify the shoot date, time and assigned team member."
                : "Select a client, assign an employee and schedule the shoot."}
            </p>
          </div>
        </div>

        {/* ===============================================
            BODY — SHOOT SCHEDULE FORM
        =============================================== */}

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white px-5 py-5 sm:px-6 sm:py-6">
          {children}
        </div>

        {/* ===============================================
            FOOTER
        =============================================== */}

        <div className="shrink-0 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" />

              Cancel
            </button>

            <button
              type="submit"
              form={formId}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#5054C9] px-5 py-3 text-xs font-semibold text-white shadow-md shadow-indigo-200/60 transition-all hover:-translate-y-0.5 hover:from-[#252879] hover:to-[#4145B5] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isEdit ? (
                <Save className="h-4 w-4" />
              ) : (
                <CalendarPlus className="h-4 w-4" />
              )}

              {isLoading
                ? isEdit
                  ? "Updating..."
                  : "Creating..."
                : isEdit
                  ? "Update Schedule"
                  : "Create Schedule"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}