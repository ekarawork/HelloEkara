
"use client";

import {
  ClipboardList,
  ListTodo,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import type {
  EmployeeTask,
} from "@/src/types/employee/employeeTask.types";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskStatsProps {
  tasks: EmployeeTask[];
  totalTasks?: number;
  isLoading: boolean;
}

/* =========================================================
   STAT ITEM
========================================================= */

interface StatItem {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

/* =========================================================
   LOADING SKELETON
========================================================= */

function EmployeeTaskStatsSkeleton() {
  return (
    <section className="w-full px-4 pt-5 sm:px-5 lg:px-6 lg:pt-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="h-4 w-28 rounded bg-slate-200" />
                <div className="mt-3 h-8 w-16 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-32 rounded bg-slate-100" />
              </div>

              <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskStats({
  tasks,
  totalTasks,
  isLoading,
}: EmployeeTaskStatsProps) {
  /* =======================================================
     TASK COUNTS
  ======================================================= */

  const pendingTasks = tasks.filter(
    (task) => task.status === "PENDING"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  const overdueTasks = tasks.filter(
    (task) => task.status === "OVERDUE"
  ).length;

  /* =======================================================
     STATS
  ======================================================= */

  const statItems: StatItem[] = [
    {
      title: "Total Tasks",
      value: Number(
        totalTasks ?? tasks.length
      ).toLocaleString("en-IN"),
      description: "All your personal tasks",
      icon: ClipboardList,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
    {
      title: "To Do",
      value: pendingTasks.toLocaleString("en-IN"),
      description: "Tasks waiting to start",
      icon: ListTodo,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
    {
      title: "In Progress",
      value: inProgressTasks.toLocaleString("en-IN"),
      description: "Currently active tasks",
      icon: Clock3,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
    {
      title: "Completed",
      value: completedTasks.toLocaleString("en-IN"),
      description: "Successfully completed tasks",
      icon: CheckCircle2,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
    {
      title: "Overdue",
      value: overdueTasks.toLocaleString("en-IN"),
      description: "Tasks past their due date",
      icon: AlertCircle,
      iconBg: "bg-blue-50",
      iconColor: "text-[#1E3A8A]",
    },
  ];

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading) {
    return <EmployeeTaskStatsSkeleton />;
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="w-full px-4 pt-5 sm:px-5 lg:px-6 lg:pt-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
            >
              {/* Subtle Shine */}

              <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-slate-100/50 blur-3xl transition-all duration-500 group-hover:bg-slate-200/50" />

              <div className="relative flex items-start justify-between gap-4">
                {/* Content */}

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
                  <Icon
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
