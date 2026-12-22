
"use client";

import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import type {
  EmployeeLeave,
} from "@/src/types/employee/employeeLeave.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveStatsProps {
  leaves: EmployeeLeave[];
  isLoading?: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveStats({
  leaves,
  isLoading = false,
}: EmployeeLeaveStatsProps) {

  /* =======================================================
     STATS
  ======================================================= */

  const totalLeaves = leaves.length;

  const pendingLeaves = leaves.filter(
    (leave) => leave.status === "PENDING"
  ).length;

  const approvedLeaves = leaves.filter(
    (leave) => leave.status === "APPROVED"
  ).length;

  const rejectedLeaves = leaves.filter(
    (leave) => leave.status === "REJECTED"
  ).length;

  /* =======================================================
     STAT ITEMS
  ======================================================= */

  const stats = [
    {
      label: "Total Leaves",
      value: totalLeaves,
      icon: CalendarDays,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      valueColor: "text-slate-900",
      borderColor: "border-indigo-100",
    },
    {
      label: "Pending",
      value: pendingLeaves,
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      valueColor: "text-amber-700",
      borderColor: "border-amber-100",
    },
    {
      label: "Approved",
      value: approvedLeaves,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      valueColor: "text-emerald-700",
      borderColor: "border-emerald-100",
    },
    {
      label: "Rejected",
      value: rejectedLeaves,
      icon: XCircle,
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
      valueColor: "text-red-700",
      borderColor: "border-red-100",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">

      {stats.map((stat) => {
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
