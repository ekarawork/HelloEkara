
"use client";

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
      label: "Total Leaves",
      value: stats?.total ?? 0,
      icon: CalendarDays,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      valueColor: "text-slate-900",
      borderColor: "border-indigo-100",
    },
    {
      label: "Pending",
      value: stats?.pending ?? 0,
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      valueColor: "text-amber-700",
      borderColor: "border-amber-100",
    },
    {
      label: "Approved",
      value: stats?.approved ?? 0,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      valueColor: "text-emerald-700",
      borderColor: "border-emerald-100",
    },
    {
      label: "Rejected",
      value: stats?.rejected ?? 0,
      icon: XCircle,
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
      valueColor: "text-red-700",
      borderColor: "border-red-100",
    },
    {
      label: "Cancelled",
      value: stats?.cancelled ?? 0,
      icon: Ban,
      iconBg: "bg-slate-100",
      iconColor: "text-slate-600",
      valueColor: "text-slate-700",
      borderColor: "border-slate-200",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">

      {statItems.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className={`rounded-xl border ${stat.borderColor} bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-4`}
          >
            <div className="flex items-center justify-between gap-2">

              {/* LABEL */}

              <p className="text-[11px] font-semibold text-slate-500 sm:text-xs">
                {stat.label}
              </p>

              {/* ICON */}

              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${stat.iconBg}`}
              >
                <Icon
                  size={16}
                  strokeWidth={1.9}
                  className={stat.iconColor}
                />
              </div>
            </div>

            {/* VALUE */}

            <div className="mt-3">
              {isLoading ? (
                <div className="h-7 w-12 animate-pulse rounded-md bg-slate-100" />
              ) : (
                <p
                  className={`text-2xl font-bold tracking-tight ${stat.valueColor} sm:text-3xl`}
                >
                  {stat.value}
                </p>
              )}
            </div>
          </div>
        );
      })}

    </div>
  );
}
