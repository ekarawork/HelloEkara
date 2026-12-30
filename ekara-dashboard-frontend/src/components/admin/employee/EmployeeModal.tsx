
"use client";

import { X } from "lucide-react";
import {
  ReactNode,
  useEffect,
} from "react";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  description?: string;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeModal({
  isOpen,
  onClose,
  children,
  title = "Add New Employee",
  description = "Create the employee profile, employment information and login account.",
}: EmployeeModalProps) {

  /* =====================================================
     ESCAPE + BODY SCROLL LOCK
  ===================================================== */

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  /* =====================================================
     CLOSED
  ===================================================== */

  if (!isOpen) return null;

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div
      className="
        fixed inset-0 z-[100]
        box-border grid
        grid-cols-1
        w-full min-w-0
        place-items-center
        overflow-x-hidden overflow-y-auto
        overscroll-contain
        bg-slate-950/45
        p-3
        backdrop-blur-[3px]
        min-[480px]:p-4
        sm:p-5
        lg:p-6
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      {/* =================================================
          MODAL
      ================================================= */}

      <div
        className="
          relative
          box-border
          mx-auto
          flex flex-col
          w-full min-w-0
          max-w-[720px]
          max-h-[calc(100dvh-24px)]
          overflow-hidden
          rounded-xl
          border border-slate-200/90
          bg-white
          shadow-[0_25px_80px_rgba(15,23,42,0.22)]
          min-[480px]:max-h-[calc(100dvh-32px)]
          min-[480px]:rounded-2xl
          sm:max-h-[calc(100dvh-40px)]
          lg:max-h-[calc(100dvh-48px)]
        "
        onMouseDown={(event) => {
          event.stopPropagation();
        }}
      >

        {/* =================================================
            TOP ACCENT
        ================================================= */}

        <div
          className="
            absolute left-0 right-0 top-0
            z-10 h-[3px]
            bg-gradient-to-r
            from-[#2E3192]
            via-indigo-400
            to-blue-300
          "
        />

        {/* =================================================
            HEADER
        ================================================= */}

        <div
          className="
            flex w-full min-w-0 shrink-0
            items-start justify-between gap-2
            border-b border-slate-100
            bg-white
            px-3 py-3.5
            min-[480px]:px-4
            sm:px-6 sm:py-4
            lg:px-7
          "
        >
          {/* TITLE & DESCRIPTION */}

          <div className="min-w-0 flex-1">

            <h2
              className="
                break-words
                text-sm font-bold tracking-tight
                text-slate-900
                min-[480px]:text-base
                sm:text-lg
              "
            >
              {title}
            </h2>

            <p
              className="
                mt-1 max-w-full break-words
                text-[10px] leading-relaxed
                text-slate-400
                min-[480px]:text-[11px]
                sm:text-xs
              "
            >
              {description}
            </p>

          </div>

          {/* CLOSE BUTTON */}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="
              flex h-8 w-8 shrink-0
              items-center justify-center
              rounded-lg
              border border-transparent
              text-slate-400
              transition-all duration-200
              hover:border-red-100
              hover:bg-red-50
              hover:text-red-500
              active:scale-95
              sm:h-9 sm:w-9
            "
          >
            <X size={18} strokeWidth={1.8} />
          </button>

        </div>

        {/* =================================================
            FORM CONTENT
        ================================================= */}

        <div
          className="
            box-border
            w-full min-w-0 max-w-full
            min-h-0 flex-1
            overflow-x-hidden
            overflow-y-auto
            overscroll-contain
            px-3 py-3.5
            min-[480px]:px-4
            min-[480px]:py-4
            sm:px-6 sm:py-5
            lg:px-7
            [&::-webkit-scrollbar]:w-[5px]
            [&::-webkit-scrollbar-track]:bg-slate-50
            [&::-webkit-scrollbar-thumb]:rounded-full
            [&::-webkit-scrollbar-thumb]:bg-indigo-200
            hover:[&::-webkit-scrollbar-thumb]:bg-[#2E3192]
            [scrollbar-color:#c7d2fe_#f8fafc]
            [scrollbar-width:thin]
          "
        >
          <div className="w-full min-w-0 max-w-full">
            {children}
          </div>
        </div>

      </div>
    </div>
  );
}
