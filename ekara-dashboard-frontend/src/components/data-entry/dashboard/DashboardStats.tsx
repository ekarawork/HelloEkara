
"use client";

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
   STAT ITEM
========================================================= */

interface StatItem {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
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
     EMPLOYEE NAME
  ======================================================= */

  const userName =
    dashboard?.employee?.first_name || "Employee";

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
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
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
    },
    {
      title: "Monthly Entries",
      value: Number(
        dashboard?.summary.monthly_entries || 0
      ).toLocaleString("en-IN"),
      description: "Entries submitted this month",
      icon: ClipboardList,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-700",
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
    },
  ];

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <DashboardStatsSkeleton />;
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="w-full px-4 pt-5 sm:px-5 lg:px-6 lg:pt-6">

      {/* Dashboard Intro */}

      <div className="mb-5">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Welcome back, {userName}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Here&apos;s your daily work overview and entry summary.
        </p>
      </div>

      {/* Stats */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
            >
              {/* Subtle Background Effect */}

              <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl transition-all duration-500 group-hover:bg-slate-200/50" />

              <div className="relative flex items-start justify-between gap-4">

                <div className="min-w-0">

                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {stat.value}
                  </h3>

                  <p className="mt-1.5 text-xs font-medium text-emerald-600">
                    {stat.description}
                  </p>

                </div>

                {/* Icon */}

                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-transform duration-300 group-hover:scale-105`}
                >
                  <Icon size={21} strokeWidth={1.8} />
                </div>

              </div>
            </div>
          );
        })}

      </div>
    </section>
  );
}
