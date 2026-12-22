
"use client";

import { Poppins } from "next/font/google";

import {
  CalendarDays,
  Hand,
  Sparkles,
} from "lucide-react";

import { DataEntryDashboardData } from "@/src/types/dataEntry/dashboard.types";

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

interface DashboardWelcomeProps {
  dashboard: DataEntryDashboardData | null;
  isLoading: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DashboardWelcome({
  dashboard,
  isLoading,
}: DashboardWelcomeProps) {

  /* =======================================================
     CURRENT DATE
  ======================================================= */

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  /* =======================================================
     EMPLOYEE NAME
  ======================================================= */

  const userName = dashboard?.employee
    ? [
        dashboard.employee.first_name,
        dashboard.employee.last_name,
      ]
        .filter(Boolean)
        .join(" ")
    : "Employee";

  /* =======================================================
     LOADING SKELETON
  ======================================================= */

  if (isLoading) {
    return (
      <section
        className={`${poppins.className} w-full animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-7`}
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

          <div className="min-w-0 flex-1 space-y-4">
            <div className="h-7 w-44 rounded-full bg-slate-100" />

            <div className="h-8 w-64 max-w-full rounded-lg bg-slate-200" />

            <div className="space-y-2">
              <div className="h-3 w-full max-w-xl rounded bg-slate-100" />
              <div className="h-3 w-4/5 max-w-md rounded bg-slate-100" />
            </div>
          </div>

          <div className="h-[66px] w-full rounded-xl bg-slate-100 sm:w-48" />

        </div>
      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.045)]`}
    >

      {/* BACKGROUND DECORATION */}

      <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-indigo-100/50 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-blue-100/40 blur-3xl" />

      <div className="pointer-events-none absolute right-0 top-0 h-full w-1 bg-gradient-to-b from-indigo-400 via-[#2E3192] to-blue-300" />

      <div className="relative flex flex-col justify-between gap-6 p-5 sm:p-7 lg:flex-row lg:items-center lg:gap-8">

        {/* WELCOME CONTENT */}

        <div className="min-w-0 flex-1">

          {/* SECTION LABEL */}

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5">

            <Sparkles
              size={13}
              className="text-[#2E3192]"
            />

            <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#2E3192]">
              Data Entry Dashboard
            </span>

          </div>

          {/* GREETING */}

          <div className="flex flex-wrap items-center gap-2">

            <h1 className="text-xl font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl lg:text-3xl">
              Welcome back, {userName} !
            </h1>
          </div>

          {/* DESCRIPTION */}

          <p className="mt-3 max-w-2xl text-[12px] leading-6 text-slate-500 sm:text-[13px]">
            Welcome to your Data Entry workspace. Add daily client
            performance data, maintain accurate records, and keep
            all your entries updated to ensure smooth reporting
            and tracking.
          </p>

        </div>

        {/* CURRENT DATE */}

        <div className="flex w-full shrink-0 items-center gap-3 rounded-xl border border-indigo-100/80 bg-gradient-to-r from-indigo-50/80 to-white px-4 py-3.5 shadow-sm sm:w-fit lg:min-w-[215px]">

          {/* ICON */}

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2E3192] text-white shadow-md shadow-indigo-200">

            <CalendarDays
              size={20}
              strokeWidth={1.8}
            />

          </div>

          {/* DATE TEXT */}

          <div className="min-w-0">

            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Today
            </p>

            <p className="mt-1 text-[12px] font-semibold text-slate-800 sm:text-[13px]">
              {currentDate}
            </p>

          </div>

        </div>

      </div>

    </section>
  );
}
