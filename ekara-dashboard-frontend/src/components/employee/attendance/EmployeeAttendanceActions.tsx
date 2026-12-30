
"use client";

import { Poppins } from "next/font/google";

import {
  LogIn,
  LogOut,
  Clock3,
  LoaderCircle,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

interface EmployeeAttendanceActionsProps {
  status?: "NOT_STARTED" | "WORKING" | "COMPLETED";
  onCheckIn?: () => void | Promise<void>;
  onCheckOut?: () => void | Promise<void>;
  isCheckingIn?: boolean;
  isCheckingOut?: boolean;
}

export default function EmployeeAttendanceActions({
  status = "NOT_STARTED",
  onCheckIn,
  onCheckOut,
  isCheckingIn = false,
  isCheckingOut = false,
}: EmployeeAttendanceActionsProps) {
  const isNotStarted = status === "NOT_STARTED";
  const isWorking = status === "WORKING";
  const isCompleted = status === "COMPLETED";

  const isLoading = isCheckingIn || isCheckingOut;
  const canCheckIn = isNotStarted || isCompleted;

  const handleCheckIn = () => {
    if (isLoading) return;
    onCheckIn?.();
  };

  const handleCheckOut = () => {
    if (isLoading) return;
    onCheckOut?.();
  };

  const statusConfig = isWorking
    ? {
        label: "CURRENTLY WORKING",
        dot: "bg-emerald-500",
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
        accent: "from-emerald-500 to-teal-500",
        iconBg: "bg-emerald-50 text-emerald-600",
        footerBg: "border-emerald-100 bg-emerald-50/70",
        footerIcon: "text-emerald-600",
      }
    : isCompleted
      ? {
          label: "SESSION COMPLETED",
          dot: "bg-blue-500",
          badge: "border-blue-200 bg-blue-50 text-blue-700",
          accent: "from-blue-500 to-indigo-500",
          iconBg: "bg-blue-50 text-blue-600",
          footerBg: "border-blue-100 bg-blue-50/70",
          footerIcon: "text-blue-600",
        }
      : {
          label: "NOT CHECKED IN",
          dot: "bg-amber-500",
          badge: "border-amber-200 bg-amber-50 text-amber-700",
          accent: "from-indigo-500 to-blue-500",
          iconBg: "bg-indigo-50 text-[#2E3192]",
          footerBg: "border-indigo-100 bg-indigo-50/70",
          footerIcon: "text-[#2E3192]",
        };

  return (
    <section
      className={`${poppins.className} relative flex h-full min-h-[520px] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 sm:p-6`}
    >
      {/* BACKGROUND DESIGN */}

      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${statusConfig.accent}`}
      />

      <div className="pointer-events-none absolute -right-24 top-20 h-64 w-64 rounded-full bg-indigo-50/70 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-blue-50/70 blur-3xl" />

      {/* HEADER */}

      <div className="relative z-10 flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-100 shadow-sm ${statusConfig.iconBg}`}
          >
            <Clock3 size={22} strokeWidth={1.9} />
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-slate-800 sm:text-lg">
              Attendance Action
            </h2>

            <p className="mt-1 text-[10px] leading-relaxed text-slate-400 sm:text-xs">
              Manage your attendance session.
            </p>
          </div>
        </div>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 shadow-sm">
          <ArrowUpRight size={17} />
        </div>
      </div>

      {/* STATUS */}

      <div className="relative z-10 mt-6 flex justify-center">
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[9px] font-bold tracking-wide sm:text-[10px] ${statusConfig.badge}`}
        >
          <span
            className={`h-2 w-2 rounded-full ${statusConfig.dot} ${
              isWorking ? "animate-pulse" : ""
            }`}
          />

          {statusConfig.label}
        </div>
      </div>

      {/* CENTER ACTION AREA */}

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-7">
        <div className="relative flex items-center justify-center">

          {/* OUTER GLOW */}

          <div
            className={`absolute h-56 w-56 rounded-full blur-2xl ${
              isWorking
                ? "bg-rose-100/60"
                : isCompleted
                  ? "bg-blue-100/60"
                  : "bg-emerald-100/70"
            }`}
          />

          {/* OUTER CIRCLE */}

          {canCheckIn && (
            <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-green-100/80 shadow-[0_12px_35px_rgba(16,185,129,0.10)] sm:h-52 sm:w-52">
              <div className="absolute inset-3 rounded-full border border-dashed border-emerald-200" />

              <div className="absolute inset-6 rounded-full border border-emerald-100/70" />

              <button
                type="button"
                onClick={handleCheckIn}
                disabled={isLoading}
                aria-label="Check In"
                className="group relative flex h-[132px] w-[132px] flex-col items-center justify-center overflow-hidden rounded-full border-[5px] border-emerald-500 bg-gradient-to-br from-emerald-500 via-emerald-600 to-green-800 text-white shadow-[0_12px_30px_rgba(5,150,105,0.30)] transition-all duration-300 hover:scale-105 hover:shadow-[0_16px_35px_rgba(5,150,105,0.38)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:h-[140px] sm:w-[140px]"
              >
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/10" />

                {isCheckingIn ? (
                  <>
                    <LoaderCircle
                      size={30}
                      className="relative mb-2 animate-spin"
                    />

                    <span className="relative text-[10px] font-bold tracking-wider">
                      PLEASE WAIT
                    </span>
                  </>
                ) : (
                  <>
                    <span className="relative mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-inner transition-transform duration-300 group-hover:-translate-y-1">
                      <LogIn size={25} strokeWidth={2.2} />
                    </span>

                    <span className="relative text-sm font-extrabold tracking-wider">
                      CHECK IN
                    </span>

                    <span className="relative mt-1 text-[8px] font-semibold tracking-[1.8px] text-emerald-100">
                      START SESSION
                    </span>
                  </>
                )}
              </button>
            </div>
          )}

          {isWorking && (
            <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-rose-100 bg-gradient-to-br from-rose-50 via-white to-red-100/80 shadow-[0_12px_35px_rgba(225,29,72,0.10)] sm:h-52 sm:w-52">
              <div className="absolute inset-3 rounded-full border border-dashed border-rose-200" />

              <div className="absolute inset-6 rounded-full border border-rose-100/70" />

              <button
                type="button"
                onClick={handleCheckOut}
                disabled={isLoading}
                aria-label="Check Out"
                className="group relative flex h-[132px] w-[132px] flex-col items-center justify-center overflow-hidden rounded-full border-[5px] border-rose-500 bg-gradient-to-br from-rose-500 via-red-600 to-red-800 text-white shadow-[0_12px_30px_rgba(225,29,72,0.28)] transition-all duration-300 hover:scale-105 hover:shadow-[0_16px_35px_rgba(225,29,72,0.38)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:h-[140px] sm:w-[140px]"
              >
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/10" />

                {isCheckingOut ? (
                  <>
                    <LoaderCircle
                      size={30}
                      className="relative mb-2 animate-spin"
                    />

                    <span className="relative text-[10px] font-bold tracking-wider">
                      PLEASE WAIT
                    </span>
                  </>
                ) : (
                  <>
                    <span className="relative mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-inner transition-transform duration-300 group-hover:translate-y-1">
                      <LogOut size={25} strokeWidth={2.2} />
                    </span>

                    <span className="relative text-sm font-extrabold tracking-wider">
                      CHECK OUT
                    </span>

                    <span className="relative mt-1 text-[8px] font-semibold tracking-[1.8px] text-rose-100">
                      END SESSION
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* ACTION DESCRIPTION */}

        <div className="mt-6 text-center">
          <p className="text-sm font-bold text-slate-800">
            {isNotStarted
              ? "Ready to Start Your Day?"
              : isWorking
                ? "Your Session Is Active"
                : "Your Session Is Completed"}
          </p>

          <p className="mx-auto mt-1.5 max-w-[240px] text-[10px] leading-relaxed text-slate-400 sm:text-xs">
            {isNotStarted
              ? "Click the button above to start tracking your working hours."
              : isWorking
                ? "Your working hours are being tracked. Check out when you finish."
                : "Your previous session is completed. You can check in again."}
          </p>
        </div>
      </div>

      {/* FOOTER INFORMATION */}

      <div
        className={`relative z-10 flex w-full items-start gap-3 rounded-2xl border p-4 transition-colors duration-200 ${statusConfig.footerBg}`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ${statusConfig.footerIcon}`}
        >
          {isWorking ? (
            <Clock3 size={19} />
          ) : (
            <ShieldCheck size={19} />
          )}
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-[11px] font-bold text-slate-800 sm:text-xs">
            {isNotStarted
              ? "Ready to Start?"
              : isWorking
                ? "Session in Progress"
                : "Session Completed"}
          </p>

          <p className="mt-1 text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
            {isNotStarted
              ? "Please check in when you arrive at the office."
              : isWorking
                ? "Your working time is being tracked. Check out before leaving."
                : "Your previous session is completed. You can check in again."}
          </p>
        </div>
      </div>
    </section>
  );
}
