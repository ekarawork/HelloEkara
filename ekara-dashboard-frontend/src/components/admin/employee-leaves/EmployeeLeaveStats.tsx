
"use client";

import { Poppins } from "next/font/google";

import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
} from "lucide-react";

import type {
  AdminEmployeeLeaveStats,
} from "@/src/types/admin/employeeLeave.types";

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

interface EmployeeLeaveStatsProps {
  stats: AdminEmployeeLeaveStats | null;
  isLoading?: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveStats({
  stats,
  isLoading = false,
}: EmployeeLeaveStatsProps) {

  /* =======================================================
     STAT ITEMS
  ======================================================= */

  const statItems = [
    {
      title: "Total Leaves",
      value: stats?.total ?? 0,
      description: "Total leave applications",
      icon: CalendarDays,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      accent: "bg-blue-600",
    },

    {
      title: "Pending",
      value: stats?.pending ?? 0,
      description: "Awaiting admin review",
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
      accent: "bg-amber-500",
    },

    {
      title: "Approved",
      value: stats?.approved ?? 0,
      description: "Approved leave requests",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },

    {
      title: "Rejected",
      value: stats?.rejected ?? 0,
      description: "Rejected leave requests",
      icon: XCircle,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-700",
      accent: "bg-rose-500",
    },

    {
      title: "Cancelled",
      value: stats?.cancelled ?? 0,
      description: "Cancelled leave requests",
      icon: Ban,
      iconBg: "bg-slate-100",
      iconColor: "text-slate-700",
      accent: "bg-slate-500",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`
        ${poppins.className}
        w-full min-w-0
      `}
    >

      {/* STATS GRID */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">

        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (

            <div
              key={stat.title}
              className="
                group relative min-w-0 overflow-hidden
                rounded-2xl border border-slate-200
                bg-white p-4
                shadow-[0_4px_20px_rgba(15,23,42,0.035)]
                transition-all duration-300
                hover:-translate-y-1
                hover:border-indigo-200
                hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)]
                sm:p-4
              "
            >

              {/* TOP ACCENT */}

              <div
                className={`
                  absolute left-0 top-0
                  h-[3px] w-full origin-left
                  scale-x-0
                  transition-transform duration-300
                  group-hover:scale-x-100
                  ${stat.accent}
                `}
              />

              {/* BACKGROUND DECORATION */}

              <div
                className="
                  pointer-events-none
                  absolute -right-10 -top-10
                  h-28 w-28 rounded-full
                  bg-slate-100/70 blur-2xl
                  transition-all duration-300
                  group-hover:bg-indigo-100/60
                "
              />

              {/* STAT CONTENT */}

              <div className="relative flex items-start justify-between gap-3">

                {/* INFORMATION */}

                <div className="min-w-0 flex-1">

                  <p className="
                    text-[11px] font-semibold
                    uppercase tracking-[0.08em]
                    text-slate-400 sm:text-xs
                  ">
                    {stat.title}
                  </p>

                  {/* VALUE / SKELETON */}

                  <div className="mt-3">

                    {isLoading ? (

                      <div className="h-9 w-16 animate-pulse rounded-lg bg-slate-100" />

                    ) : (

                      <h3 className="
                        text-2xl font-bold
                        tracking-tight text-slate-900
                        sm:text-[30px]
                      ">
                        {Number(stat.value).toLocaleString("en-IN")}
                      </h3>

                    )}

                  </div>

                  {/* DESCRIPTION */}

                  <p className="
                    mt-2 text-[11px] font-medium
                    leading-5 text-slate-500
                    sm:text-xs
                  ">
                    {stat.description}
                  </p>

                </div>

                {/* ICON */}

                <div
                  className={`
                    flex h-11 w-11 shrink-0
                    items-center justify-center
                    rounded-xl
                    ${stat.iconBg}
                    ${stat.iconColor}
                    transition-all duration-300
                    group-hover:scale-110
                    group-hover:rotate-3
                  `}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.9}
                  />
                </div>

              </div>

              {/* BOTTOM DECORATIVE LINE */}

              <div className="
                mt-5 h-1 w-full
                overflow-hidden rounded-full
                bg-slate-100
              ">

                <div
                  className={`
                    h-full w-1/3
                    rounded-full opacity-70
                    transition-all duration-500
                    group-hover:w-2/3
                    ${stat.accent}
                  `}
                />

              </div>

            </div>

          );
        })}

      </div>

    </section>
  );
}
