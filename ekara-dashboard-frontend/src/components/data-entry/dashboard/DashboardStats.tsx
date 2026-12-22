
"use client";

import { Poppins } from "next/font/google";

import {
  BriefcaseBusiness,
  CalendarCheck,
  ClipboardList,
  Users,
} from "lucide-react";

import DashboardStatsSkeleton from "./DashboardSkeleton";

import {
  DataEntryDashboardData,
} from "@/src/types/dataEntry/dashboard.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   STAT ITEM
========================================================= */

interface StatItem {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  accent: string;
}

/* =========================================================
   PROPS
========================================================= */

interface DashboardStatsProps {
  dashboard: DataEntryDashboardData | null;
  isLoading: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DashboardStats({
  dashboard,
  isLoading,
}: DashboardStatsProps) {

  /* =======================================================
     STATS
  ======================================================= */

  const statItems: StatItem[] = [
    {
      title: "Clients Worked On",
      value: Number(
        dashboard?.summary.clients_worked_on || 0
      ).toLocaleString("en-IN"),
      description: "Clients with your entries",
      icon: Users,
      iconBg: "bg-indigo-50",
      iconColor: "text-[#2E3192]",
      accent: "bg-[#2E3192]",
    },
    {
      title: "Today's Entries",
      value: Number(
        dashboard?.summary.today_entries || 0
      ).toLocaleString("en-IN"),
      description: "Entries submitted today",
      icon: CalendarCheck,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "bg-emerald-500",
    },
    {
      title: "Monthly Entries",
      value: Number(
        dashboard?.summary.monthly_entries || 0
      ).toLocaleString("en-IN"),
      description: "Entries submitted this month",
      icon: ClipboardList,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-700",
      accent: "bg-violet-500",
    },
    {
      title: "Total Entries",
      value: Number(
        dashboard?.summary.total_entries || 0
      ).toLocaleString("en-IN"),
      description: "Your total submitted entries",
      icon: BriefcaseBusiness,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-700",
      accent: "bg-orange-500",
    },
  ];

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return (
      <div className={poppins.className}>
        <DashboardStatsSkeleton />
      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} w-full px-4 pt-5 sm:px-5 lg:px-6 lg:pt-6`}
    >

      {/* STATS GRID */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(46,49,146,0.09)]"
            >

              {/* TOP ACCENT */}

              <div
                className={`absolute left-0 top-0 h-[3px] w-full origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${stat.accent}`}
              />

              {/* BACKGROUND DECORATION */}

              <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-slate-100/70 blur-2xl transition-all duration-300 group-hover:bg-indigo-100/60" />

              <div className="relative flex items-start justify-between gap-3">

                {/* STAT INFORMATION */}

                <div className="min-w-0">

                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:text-xs">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-[11px] font-medium leading-5 text-slate-500 sm:text-xs">
                    {stat.description}
                  </p>

                </div>

                {/* STAT ICON */}

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.9}
                  />
                </div>

              </div>

              {/* BOTTOM DECORATIVE LINE */}

              <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full w-1/3 rounded-full opacity-70 transition-all duration-500 group-hover:w-2/3 ${stat.accent}`}
                />
              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
}