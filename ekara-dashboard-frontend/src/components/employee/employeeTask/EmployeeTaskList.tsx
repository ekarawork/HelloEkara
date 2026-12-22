
"use client";

import {
  CheckCircle2,
} from "lucide-react";

import type {
  EmployeeTask,
} from "@/src/types/employee/employeeTask.types";

import EmployeeTaskCard from "./EmployeeTaskCard";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskListProps {
  tasks: EmployeeTask[];
  isLoading?: boolean;
  onStart: (task: EmployeeTask) => void;
  onComplete: (task: EmployeeTask) => void;
  onView: (task: EmployeeTask) => void;
  onEdit: (task: EmployeeTask) => void;
  onDelete: (task: EmployeeTask) => void;
  onSubmitOverdueReason: (task: EmployeeTask) => void;
}

/* =========================================================
   LOADING SKELETON
========================================================= */

function EmployeeTaskListSkeleton() {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm sm:p-4"
        >
          <div className="flex items-start justify-between gap-3">

            <div className="flex min-w-0 flex-1 gap-3">
              <div className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-slate-200" />

              <div className="min-w-0 flex-1">
                <div className="h-4 w-48 max-w-full rounded bg-slate-200" />

                <div className="mt-2.5 h-3 w-64 max-w-full rounded bg-slate-100" />

                <div className="mt-3 flex flex-wrap gap-2">
                  <div className="h-5 w-16 rounded-full bg-slate-100" />
                  <div className="h-5 w-16 rounded-full bg-slate-100" />
                  <div className="h-5 w-16 rounded-full bg-slate-100" />
                </div>

                <div className="mt-3 h-3 w-40 max-w-full rounded bg-slate-100" />
              </div>
            </div>

            <div className="h-8 w-8 shrink-0 rounded-lg bg-slate-100" />

          </div>
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmployeeTaskListEmpty() {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white px-5 py-12 text-center shadow-sm">

      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2E3192]/[0.07]">
        <CheckCircle2
          size={23}
          className="text-[#2E3192]"
        />
      </div>

      <h3 className="mt-3 text-sm font-semibold text-slate-900">
        No Tasks Found
      </h3>

      <p className="mt-1 max-w-sm text-[10px] leading-5 text-slate-400 sm:text-[11px]">
        You don't have any personal tasks to display right now.
        Create a task to get started.
      </p>

    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function EmployeeTaskList({
  tasks,
  isLoading = false,
  onStart,
  onComplete,
  onView,
  onEdit,
  onDelete,
  onSubmitOverdueReason,
}: EmployeeTaskListProps) {

  if (isLoading) {
    return <EmployeeTaskListSkeleton />;
  }

  if (!tasks || tasks.length === 0) {
    return <EmployeeTaskListEmpty />;
  }

  return (
    <div className="w-full space-y-2.5">
      {tasks.map((task) => (
       <EmployeeTaskCard
          key={task.uuid}
          task={task}
          onStart={onStart}
          onComplete={onComplete}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onSubmitOverdueReason={onSubmitOverdueReason}
        />
      ))}
    </div>
  );
}
