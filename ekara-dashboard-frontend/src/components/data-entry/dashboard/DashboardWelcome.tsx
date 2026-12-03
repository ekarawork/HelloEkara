
"use client";

import {
  CalendarDays,
  Hand,
  Sparkles,
} from "lucide-react";

import { DataEntryDashboardData } from "@/src/types/dataEntry/dashboard.types";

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
      <section className="w-full animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="space-y-4">
            <div className="h-3 w-32 rounded bg-slate-200" />
            <div className="h-8 w-64 max-w-full rounded-lg bg-slate-200" />
            <div className="h-3 w-72 max-w-full rounded bg-slate-100" />
          </div>

          <div className="h-12 w-40 rounded-xl bg-slate-100" />
        </div>
      </section>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-white to-blue-50 p-6 shadow-[0_4px_20px_rgba(15,23,42,0.04)] sm:p-7">

      {/* Decorative Background */}

      <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-blue-100/50 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-16 right-1/3 h-36 w-36 rounded-full bg-indigo-100/40 blur-3xl" />

      <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

        {/* Welcome Content */}

        <div className="min-w-0">

          {/* Dashboard Label */}

          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5">
            <Sparkles size={13} className="text-blue-700" />

            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-800">
              Data Entry Dashboard
            </span>
          </div>

          {/* Greeting */}

<div className="flex flex-wrap items-center gap-2">
  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
    Welcome back, {userName}!
  </h1>

  <Hand
    size={25}
    className="text-amber-500"
    strokeWidth={1.8}
  />
</div>

{/* Description */}

<p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
  Welcome to your Data Entry workspace. Add daily client performance
  data, maintain accurate records, and keep all your entries updated
  to ensure smooth reporting and tracking.
</p>

        </div>

        {/* Current Date */}

        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-sm">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <CalendarDays size={19} strokeWidth={1.8} />
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Today
            </p>

            <p className="mt-0.5 text-sm font-semibold text-slate-800">
              {currentDate}
            </p>
          </div>

        </div>

      </div>

    </section>
  );
}
