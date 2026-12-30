"use client";

import { useEffect } from "react";
import { Poppins } from "next/font/google";

import {
  AlertTriangle,
  X,
  Trash2,
} from "lucide-react";

import type { EmployeeTask } from "@/src/types/employee/employeeTask.types";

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

interface EmployeeTaskDeleteModalProps {
  task: EmployeeTask | null;
  isOpen: boolean;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: (task: EmployeeTask) => void | Promise<void>;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskDeleteModal({
  task,
  isOpen,
  isLoading = false,
  onClose,
  onConfirm,
}: EmployeeTaskDeleteModalProps) {

  /* =========================================================
     ESCAPE + BODY SCROLL LOCK
  ========================================================= */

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

  if (!isOpen || !task) return null;

  /* =========================================================
     CONFIRM HANDLER
  ========================================================= */

  const handleConfirm = async () => {
    await onConfirm(task);
  };

  /* =========================================================
     RENDER
  ========================================================= */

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
        aria-labelledby="delete-task-title"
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

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-500">
            <AlertTriangle
              size={26}
              strokeWidth={1.8}
            />
          </div>

          {/* TITLE */}

          <h3
            id="delete-task-title"
            className="mt-4 text-center text-base font-bold tracking-tight text-slate-900 sm:text-lg"
          >
            Move Task to Trash?
          </h3>

          {/* DESCRIPTION */}

          <p className="mx-auto mt-2 max-w-[330px] text-center text-xs leading-6 text-slate-500 sm:text-sm">
            Are you sure you want to move this task to the trash?
            You can restore it later from your Trash section.
          </p>

          {/* =====================================================
              TASK INFORMATION
          ===================================================== */}

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">

            <p className="text-[10px] font-semibold uppercase tracking-[0.07em] text-slate-400">
              Task Title
            </p>

            <p className="mt-1.5 break-words text-xs font-semibold leading-5 text-slate-800">
              {task.title}
            </p>

            {task.category && (
              <div className="mt-2 flex items-center gap-1.5">

                <span className="text-[10px] font-medium text-slate-400">
                  Category:
                </span>

                <span className="text-[10px] font-semibold text-slate-600">
                  {task.category}
                </span>

              </div>
            )}

          </div>

          {/* RESTORE INFORMATION */}

          <p className="mt-3 text-center text-[10px] leading-5 text-slate-400">
            This action will move the task to Trash. It will not permanently delete your task.
          </p>

          {/* =====================================================
              ACTION BUTTONS
          ===================================================== */}

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">

            {/* CANCEL */}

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
              No, Cancel
            </button>

            {/* CONFIRM */}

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
                sm:min-w-[145px]
              "
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Moving...
                </>
              ) : (
                <>
                  <Trash2 size={15} />
                  Yes, Move to Trash
                </>
              )}
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}