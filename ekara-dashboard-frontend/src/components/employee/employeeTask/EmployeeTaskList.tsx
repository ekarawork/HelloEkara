
"use client";

import { Poppins } from "next/font/google";
import {
  Clock3,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

import type {
  EmployeeTask,
  EmployeeTaskStatus,
} from "@/src/types/employee/employeeTask.types";

import EmployeeTaskCard from "./EmployeeTaskCard";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

interface EmployeeTaskListProps {
  tasks: EmployeeTask[];
  isLoading?: boolean;
  onStart: (task: EmployeeTask) => void;
  onComplete: (task: EmployeeTask) => void;
  onView: (task: EmployeeTask) => void;
  onEdit: (task: EmployeeTask) => void;
  onDelete: (task: EmployeeTask) => void;
  onSubmitOverdueReason: (task: EmployeeTask) => void;
  counts?: Record<EmployeeTaskStatus, number>;
}

const COLUMNS: {
  status: EmployeeTaskStatus;
  label: string;
  Icon: typeof Clock3;
  header: string;
  badge: string;
  empty: string;
}[] = [
  {
    status: "PENDING",
    label: "Pending",
    Icon: Clock3,
    header: "bg-amber-500",
    badge: "bg-amber-100 text-amber-700",
    empty: "No pending tasks",
  },
  {
    status: "IN_PROGRESS",
    label: "In Progress",
    Icon: RefreshCw,
    header: "bg-violet-600",
    badge: "bg-violet-100 text-violet-700",
    empty: "No tasks in progress",
  },
  {
    status: "OVERDUE",
    label: "Overdue",
    Icon: AlertCircle,
    header: "bg-rose-500",
    badge: "bg-rose-100 text-rose-700",
    empty: "No overdue tasks",
  },
  {
    status: "COMPLETED",
    label: "Completed",
    Icon: CheckCircle2,
    header: "bg-emerald-500",
    badge: "bg-emerald-100 text-emerald-700",
    empty: "No completed tasks",
  },
];


function EmployeeTaskBoardSkeleton() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {COLUMNS.map((column) => (
        <div
          key={column.status}
          className="min-w-0 animate-pulse"
        >
          <div className="h-9 rounded-lg bg-slate-200" />

          <div className="mt-3 space-y-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="h-3 w-20 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-3/4 rounded bg-slate-200" />
                <div className="mt-4 h-3 w-full rounded bg-slate-100" />
                <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
                <div className="mt-5 h-6 w-16 rounded-full bg-slate-100" />
                <div className="mt-5 border-t border-slate-100 pt-3">
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}


function BoardEmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex min-h-[150px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white/70 px-3 py-6 text-center">
      <ClipboardList
        size={22}
        strokeWidth={1.6}
        className="text-slate-300"
      />
      <p className="mt-2 text-[11px] font-medium text-slate-400">
        {message}
      </p>
    </div>
  );
}

export default function EmployeeTaskList({
  tasks,
  isLoading = false,
  onStart,
  onComplete,
  onView,
  onEdit,
  onDelete,
  onSubmitOverdueReason,
  counts,
}: EmployeeTaskListProps) {
  const groupedTasks = COLUMNS.reduce(
    (groups, column) => {
      groups[column.status] = tasks.filter(
        (task) => task.status === column.status
      );
      return groups;
    },
    {} as Record<EmployeeTaskStatus, EmployeeTask[]>
  );

  if (isLoading) {
    return <EmployeeTaskBoardSkeleton />;
  }

  return (
    <div className={`${poppins.className} w-full`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-800">
            Task Board
          </h2>
          <p className="mt-0.5 text-[10px] text-slate-400">
            Your tasks grouped by their current status
          </p>
        </div>

        <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500">
          {tasks.length} tasks shown
        </span>
      </div>

<div className="grid w-full min-w-0 grid-cols-1 items-start gap-3 pb-4 sm:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((column) => {
          const Icon = column.Icon;
          const columnTasks = groupedTasks[column.status] || [];
          const count = counts?.[column.status] ?? columnTasks.length;

          return (
          <section
  key={column.status}
  className="relative w-full min-w-0 overflow-visible rounded-xl border border-slate-200 bg-slate-50/80"
>
              {/* Column Header */}

              <div
                className={`flex min-h-10 items-center justify-between gap-2 rounded-t-xl px-3 py-2.5 text-white ${column.header}`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Icon size={14} strokeWidth={2.3} />

                  <h3 className="truncate text-[11px] font-semibold">
                    {column.label}
                  </h3>

                  <span className="rounded bg-white/20 px-1.5 py-0.5 text-[9px] font-bold tabular-nums">
                    {count}
                  </span>
                </div>

                <span className="text-base font-medium leading-none text-white/90">
                  +
                </span>
              </div>

              {/* Column Tasks */}

              <div className="min-h-[180px] space-y-3 p-2">
                {columnTasks.length === 0 ? (
                  <BoardEmptyState message={column.empty} />
                ) : (
                  columnTasks.map((task) => (
                   <div
  key={task.uuid}
  className="relative z-0 min-w-0 transition duration-200 hover:z-10 hover:-translate-y-0.5"
>
                      <EmployeeTaskCard
                        task={task}
                        onStart={onStart}
                        onComplete={onComplete}
                        onView={onView}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onSubmitOverdueReason={onSubmitOverdueReason}
                      />
                    </div>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
