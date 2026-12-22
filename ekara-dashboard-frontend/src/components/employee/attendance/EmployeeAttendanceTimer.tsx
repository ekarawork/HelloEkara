
"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  Clock3,
  Timer,
  Target,
  TrendingUp,
} from "lucide-react";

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
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

      {/* HEADER */}

      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
            <Timer size={19} strokeWidth={1.8} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-800 sm:text-base">
              Time Tracking
            </h2>

            <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
              Monitor your daily working duration.
            </p>
          </div>
        </div>

        {/* STATUS */}

        <div className="flex w-fit items-center gap-2 rounded-full border border-slate-100 bg-slate-50 px-3 py-1.5">
          <span
            className={`h-2 w-2 rounded-full ${statusDotClass}`}
          />

          <span className="text-[10px] font-semibold text-slate-600">
            {statusText}
          </span>
        </div>
      </div>

      {/* WORKING TIMER */}

      <div className="relative overflow-hidden rounded-xl border border-[#2E3192]/15 bg-gradient-to-br from-[#F7F7FF] to-white p-4 sm:p-5">

        <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-[#2E3192]/[0.04]" />

        <div className="relative">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
                <Clock3 size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Total Working Time
                </p>

                <p className="mt-0.5 text-[10px] text-slate-400">
                  {workingStatus}
                </p>
              </div>
            </div>

            <TrendingUp
              size={19}
              className="text-[#2E3192]"
            />
          </div>

          <div className="mt-5">

            <p className="font-mono text-3xl font-bold tracking-tight text-[#2E3192] tabular-nums sm:text-4xl">
              {formatDuration(totalWorkingSeconds)}
            </p>

            <p className="mt-1 text-[10px] text-slate-400">
              Your accumulated working duration
            </p>

          </div>
        </div>
      </div>

      {/* DAILY TARGET PROGRESS */}

      <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">

        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">

          <div className="flex items-center gap-2">
            <Target
              size={16}
              className="text-[#2E3192]"
            />

            <p className="text-[10px] font-semibold text-slate-700">
              Daily Working Target
            </p>
          </div>

          <p className="text-[10px] font-semibold text-slate-600">
            {formatDuration(totalWorkingSeconds)} / {dailyTargetHours} Hours
          </p>

        </div>

        {/* PROGRESS BAR */}

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">

          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2E3192] to-[#6366F1] transition-all duration-500"
            style={{
              width: `${progress}%`,
            }}
          />

        </div>

        <div className="mt-2 flex items-center justify-between gap-2">

          <p className="text-[9px] font-medium text-[#2E3192]">
            {progress.toFixed(1)}% completed
          </p>

          <p className="text-[9px] text-slate-400">
            {remainingSeconds > 0
              ? `${formatDuration(remainingSeconds)} remaining`
              : "Daily target achieved"}
          </p>

        </div>

      </div>
    </section>
  );
}
