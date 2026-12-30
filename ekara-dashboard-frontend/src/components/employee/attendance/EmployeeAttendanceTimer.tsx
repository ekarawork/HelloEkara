
"use client";

import {
  useEffect,
  useState,
} from "react";

import { Poppins } from "next/font/google";

import {
  Clock3,
  Timer,
  Target,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface EmployeeAttendanceTimerProps {
  workingSeconds?: number;
  activeSessionCheckInAt?: string | null;
  dailyTargetHours?: number;
  status?: "NOT_STARTED" | "WORKING" | "COMPLETED";
}

/* =========================================================
   FORMAT DURATION
========================================================= */

function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(
    0,
    Math.floor(totalSeconds)
  );

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeAttendanceTimer({
  workingSeconds = 0,
  activeSessionCheckInAt = null,
  dailyTargetHours = 8,
  status = "NOT_STARTED",
}: EmployeeAttendanceTimerProps) {

  /* =======================================================
     STATE
  ======================================================= */

  const [currentTime, setCurrentTime] =
    useState<number>(() => Date.now());

  /* =======================================================
     LIVE TIMER
  ======================================================= */

  useEffect(() => {
    if (
      status !== "WORKING" ||
      !activeSessionCheckInAt
    ) {
      return;
    }

    setCurrentTime(Date.now());

    const interval = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [status, activeSessionCheckInAt]);

  /* =======================================================
     CALCULATE ACTIVE SESSION TIME
  ======================================================= */

  const activeSessionSeconds =
    status === "WORKING" && activeSessionCheckInAt
      ? Math.max(
          0,
          Math.floor(
            (currentTime -
              new Date(activeSessionCheckInAt).getTime()) /
              1000
          )
        )
      : 0;

  /* =======================================================
     TOTAL WORKING TIME
  ======================================================= */

  const totalWorkingSeconds =
    Math.max(0, workingSeconds) +
    activeSessionSeconds;

  /* =======================================================
     DAILY TARGET PROGRESS
  ======================================================= */

  const targetSeconds =
    Math.max(0, dailyTargetHours) * 60 * 60;

  const progress =
    targetSeconds > 0
      ? Math.min(
          (totalWorkingSeconds / targetSeconds) * 100,
          100
        )
      : 0;

  const remainingSeconds = Math.max(
    targetSeconds - totalWorkingSeconds,
    0
  );

  /* =======================================================
     STATUS
  ======================================================= */

  const isWorking = status === "WORKING";
  const isCompleted = status === "COMPLETED";
  const isTargetAchieved =
    targetSeconds > 0 &&
    totalWorkingSeconds >= targetSeconds;

  const workingStatus = isWorking
    ? "Timer Running"
    : isCompleted
      ? "Completed"
      : "Not Started";

  const statusText = isWorking
    ? "Currently Working"
    : isCompleted
      ? "Day Completed"
      : "Not Active";

  const statusDotClass = isWorking
    ? "animate-pulse bg-emerald-500"
    : isCompleted
      ? "bg-blue-500"
      : "bg-slate-400";

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] sm:p-5`}
    >

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        {/* TITLE */}

        <div className="flex min-w-0 items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <Timer
              size={20}
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0">

            <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              Time Tracking
            </h2>

            <p className="mt-0.5 text-[10px] font-medium text-slate-500 sm:text-[11px]">
              Monitor your daily working duration.
            </p>

          </div>

        </div>

        {/* STATUS */}

        <div className="flex w-fit shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">

          <span
            className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`}
          />

          <span className="text-[10px] font-semibold text-slate-600">
            {statusText}
          </span>

        </div>

      </div>

      {/* =====================================================
          WORKING TIMER
      ===================================================== */}

      <div className="relative overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-[#F7F7FF] p-4 sm:p-5">

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-indigo-100/50" />

        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-indigo-100/30" />

        <div className="relative">

          {/* TIMER LABEL */}

          <div className="flex items-center justify-between gap-3">

            <div className="flex min-w-0 items-center gap-2.5">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm">
                <Clock3
                  size={19}
                  strokeWidth={1.8}
                />
              </div>

              <div className="min-w-0">

                <p className="text-[11px] font-semibold text-slate-700 sm:text-xs">
                  Total Working Time
                </p>

                <p className="mt-0.5 text-[9px] font-medium text-slate-500 sm:text-[10px]">
                  {workingStatus}
                </p>

              </div>

            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#2E3192] shadow-sm">
              <TrendingUp
                size={18}
                strokeWidth={1.8}
              />
            </div>

          </div>

          {/* TIMER VALUE */}

          <div className="mt-5">

            <p className="font-mono text-3xl font-bold tracking-tight text-[#2E3192] tabular-nums sm:text-4xl">
              {formatDuration(totalWorkingSeconds)}
            </p>

            <p className="mt-1.5 text-[9px] font-medium text-slate-500 sm:text-[10px]">
              Your accumulated working duration
            </p>

          </div>

        </div>

      </div>

      {/* =====================================================
          DAILY TARGET PROGRESS
      ===================================================== */}

      <div className="mt-4 rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5">

        {/* TARGET HEADER */}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-2.5">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
              <Target
                size={17}
                strokeWidth={1.8}
              />
            </div>

            <div>

              <p className="text-[11px] font-semibold text-slate-800">
                Daily Working Target
              </p>

              <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                Your daily goal progress
              </p>

            </div>

          </div>

          <p className="text-[10px] font-semibold tabular-nums text-slate-600 sm:text-right">
            {formatDuration(totalWorkingSeconds)}{" "}
            <span className="font-medium text-slate-400">
              / {dailyTargetHours} Hours
            </span>
          </p>

        </div>

        {/* PROGRESS BAR */}

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">

          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2E3192] to-[#6366F1] transition-all duration-500"
            style={{
              width: `${progress}%`,
            }}
          />

        </div>

        {/* PROGRESS DETAILS */}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

          <div className="flex items-center gap-1.5">

            {isTargetAchieved ? (
              <CheckCircle2
                size={13}
                className="text-emerald-600"
              />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-[#2E3192]" />
            )}

            <p
              className={`text-[9px] font-semibold ${
                isTargetAchieved
                  ? "text-emerald-600"
                  : "text-[#2E3192]"
              }`}
            >
              {progress.toFixed(1)}% completed
            </p>

          </div>

          <p className="text-[9px] font-medium text-slate-400">
            {remainingSeconds > 0
              ? `${formatDuration(remainingSeconds)} remaining`
              : "Daily target achieved"}
          </p>

        </div>

      </div>

    </section>
  );
}
