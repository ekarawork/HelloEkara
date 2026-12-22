
"use client";

import {
  Users,
  UserCheck,
  UserX,
  Clock3,
  TrendingUp,
  CalendarDays,
  CalendarClock,
  Timer,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

interface AdminAttendanceStatsProps {
  totalEmployees?: number;
  presentToday?: number;
  absentToday?: number;
  currentlyWorking?: number;

  totalLeave?: number;
  totalHalfDayLeave?: number;
  totalPartialLeave?: number;

  isLoading?: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function AdminAttendanceStats({
  totalEmployees = 0,
  presentToday = 0,
  absentToday = 0,
  currentlyWorking = 0,

  totalLeave = 0,
  totalHalfDayLeave = 0,
  totalPartialLeave = 0,

  isLoading = false,
}: AdminAttendanceStatsProps) {
  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees,
      description: "Registered employees",
      icon: Users,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      accent: "bg-blue-500",
    },
    {
      title: "Present Today",
      value: presentToday,
      description: "Employees present today",
      icon: UserCheck,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      accent: "bg-emerald-500",
    },
    {
      title: "Absent Today",
      value: absentToday,
      description: "Employees not present",
      icon: UserX,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-600",
      accent: "bg-rose-500",
    },
    {
      title: "Currently Working",
      value: currentlyWorking,
      description: "Active check-in sessions",
      icon: Clock3,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      accent: "bg-amber-500",
    },
    {
      title: "Full Day Leave",
      value: totalLeave,
      description: "Approved full-day leaves",
      icon: CalendarDays,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
      accent: "bg-orange-500",
    },
    {
      title: "Half Day Leave",
      value: totalHalfDayLeave,
      description: "Approved half-day leaves",
      icon: CalendarClock,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
      accent: "bg-violet-500",
    },
    {
      title: "Hourly Leave",
      value: totalPartialLeave,
      description: "Approved hourly leaves",
      icon: Timer,
      iconBg: "bg-cyan-50",
      iconColor: "text-cyan-600",
      accent: "bg-cyan-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#2E3192]/20 hover:shadow-md"
          >
            {/* Top Accent */}
            <div
              className={`absolute left-0 top-0 h-1 w-full ${stat.accent} opacity-80`}
            />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                {isLoading ? (
                  <div
                    className="mt-3 h-8 w-16 animate-pulse rounded-md bg-gray-100"
                    aria-label={`Loading ${stat.title}`}
                  />
                ) : (
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
                    {stat.value.toLocaleString("en-IN")}
                  </h3>
                )}

                <p className="mt-2 text-xs text-gray-400">
                  {stat.description}
                </p>
              </div>

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor} transition-transform duration-300 group-hover:scale-110`}
              >
                <Icon size={22} strokeWidth={2} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1.5 border-t border-gray-100 pt-3">
              <TrendingUp size={14} className="text-[#2E3192]" />

              <span className="text-xs font-medium text-gray-500">
                Selected date attendance overview
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
