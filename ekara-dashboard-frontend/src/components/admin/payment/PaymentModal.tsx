
"use client";

import { X, CreditCard, Sparkles } from "lucide-react";
import {
  ReactNode,
  useEffect,
} from "react";

import { Poppins } from "next/font/google";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  description?: string;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function PaymentModal({
  isOpen,
  onClose,
  children,
  title = "Payment",
  description = "View and manage payment information, status, and reminders.",
}: PaymentModalProps) {
  /* =========================================================
     ESCAPE + BODY SCROLL LOCK
  ========================================================= */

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

  /* =========================================================
     CLOSED
  ========================================================= */

  if (!isOpen) return null;

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div
      className={`
        ${poppins.className}
        fixed
        inset-0
        z-[100]
        flex
        items-center
        justify-center
        bg-slate-950/50
        px-3
        py-4
        backdrop-blur-[3px]
        sm:px-5
        sm:py-6
      `}
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      {/* =====================================================
          MODAL
      ===================================================== */}

      <div
        className="
          relative
          flex
          max-h-[calc(100vh-2rem)]
          w-full
          max-w-[760px]
          flex-col
          overflow-hidden
          rounded-2xl
          border
          border-white/80
          bg-white
          shadow-[0_30px_100px_rgba(15,23,42,0.25)]
          sm:max-h-[calc(100vh-3rem)]
          sm:rounded-[22px]
        "
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* ===================================================
            HEADER
        =================================================== */}

        <div
          className="
            relative
            shrink-0
            overflow-hidden
            border-b
            border-indigo-100/70
            bg-gradient-to-r
            from-indigo-50
            via-white
            to-blue-50/80
            px-5
            py-4
            sm:px-7
            sm:py-5
          "
        >
          {/* Decorative background */}

          <div
            className="
              pointer-events-none
              absolute
              -right-10
              -top-16
              h-36
              w-36
              rounded-full
              bg-indigo-100/50
              blur-2xl
            "
          />

          <div
            className="
              pointer-events-none
              absolute
              -bottom-16
              right-28
              h-28
              w-28
              rounded-full
              bg-blue-100/60
              blur-2xl
            "
          />

          <div className="relative flex items-start justify-between gap-4">
            {/* TITLE */}

            <div className="flex min-w-0 items-start gap-3.5">
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-gradient-to-br
                  from-[#3730A3]
                  to-[#4F46E5]
                  text-white
                  shadow-[0_5px_14px_rgba(79,70,229,0.25)]
                  sm:h-11
                  sm:w-11
                "
              >
                <CreditCard
                  size={20}
                  strokeWidth={1.9}
                />
              </div>

              <div className="min-w-0 pt-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="payment-modal-title"
                    className="
                      text-[15px]
                      font-bold
                      tracking-tight
                      text-slate-900
                      sm:text-lg
                    "
                  >
                    {title}
                  </h2>

                  <span
                    className="
                      inline-flex
                      items-center
                      gap-1
                      rounded-full
                      border
                      border-indigo-100
                      bg-indigo-50
                      px-2
                      py-0.5
                      text-[9px]
                      font-semibold
                      text-indigo-600
                    "
                  >
                    <Sparkles size={10} />
                    PAYMENT
                  </span>
                </div>

                <p
                  className="
                    mt-1
                    max-w-[520px]
                    text-[10px]
                    leading-5
                    text-slate-500
                    sm:text-xs
                  "
                >
                  {description}
                </p>
              </div>
            </div>

            {/* CLOSE BUTTON */}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="
                group
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-slate-200
                bg-white/80
                text-slate-400
                shadow-sm
                transition-all
                duration-200
                hover:border-rose-200
                hover:bg-rose-50
                hover:text-rose-500
                active:scale-95
                sm:h-9
                sm:w-9
              "
            >
              <X
                size={17}
                strokeWidth={2}
                className="transition-transform duration-200 group-hover:rotate-90"
              />
            </button>
          </div>
        </div>

        {/* ===================================================
            CONTENT
        =================================================== */}

        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            overscroll-contain
            bg-slate-50/40
            px-4
            py-5
            sm:px-7
            sm:py-6
            [&::-webkit-scrollbar]:w-1.5
            [&::-webkit-scrollbar-thumb]:rounded-full
            [&::-webkit-scrollbar-thumb]:bg-slate-200
            hover:[&::-webkit-scrollbar-thumb]:bg-slate-300
            [&::-webkit-scrollbar-track]:bg-transparent
          "
        >
          {children}
        </div>
      </div>
    </div>
  );
}
