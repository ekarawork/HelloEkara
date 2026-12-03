
"use client";

import {
  X,
  Pencil,
  CalendarDays,
  Clock3,
  Bell,
  Tag,
  Flag,
  FileText,
  StickyNote,
  UserRound,
  CheckCircle2,
  CalendarCheck,
} from "lucide-react";

import type { EmployeeTask } from "@/src/types/employee/employeeTask.types";

import EmployeeTaskStatusBadge from "./EmployeeTaskStatusBadge";

/* =========================================================
   PROPS
========================================================= */

interface EmployeeTaskDetailsProps {
  task: EmployeeTask;
  onClose: () => void;
  onEdit?: (task: EmployeeTask) => void;
  isLoading?: boolean;
}

/* =========================================================
   DATE FORMATTER
========================================================= */

const formatDate = (
  value?: string | Date | null
): string => {
  if (!value) return "Not set";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

/* =========================================================
   DATETIME FORMATTER
========================================================= */

const formatDateTime = (
  value?: string | Date | null
): string => {
  if (!value) return "Not set";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* =========================================================
   DETAIL ITEM
========================================================= */

interface DetailItemProps {
  label: string;
  value: string;
  icon: React.ElementType;
}

function DetailItem({
  label,
  value,
  icon: Icon,
}: DetailItemProps) {
  return (
    <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-3 transition hover:border-[#2E3192]/30 hover:shadow-sm">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2E3192]/[0.07] text-[#2E3192]">
        <Icon size={15} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-xs font-semibold leading-5 text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
  icon: Icon,
  title,
}: {
  icon: React.ElementType;
  title: string;
}) {
  return (
    <div className="mb-2.5 flex items-center gap-2">
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E3192]/[0.07] text-[#2E3192]">
        <Icon size={14} />
      </div>

      <h4 className="text-xs font-bold text-slate-800">
        {title}
      </h4>
    </div>
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeTaskDetails({
  task,
  onClose,
  onEdit,
  isLoading = false,
}: EmployeeTaskDetailsProps) {
  const isCompleted = task.status === "COMPLETED";
  const isCancelled = task.status === "CANCELLED";
  const canEdit = !isCompleted && !isCancelled;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/45 p-3 backdrop-blur-[2px] sm:p-5">

      <div className="flex max-h-[calc(100vh-24px)] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl sm:max-h-[calc(100vh-40px)]">

        {/* ========================= HEADER ========================= */}

        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
              <FileText size={18} />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900">
                Task Details
              </h2>

              <p className="mt-0.5 text-[10px] text-slate-500">
                Complete information about your task
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={17} />
          </button>
        </div>

        {/* ========================= CONTENT ========================= */}

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">

          {/* ========================= TASK SUMMARY ========================= */}

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={`break-words text-base font-bold ${
                      isCompleted
                        ? "text-slate-400 line-through"
                        : "text-slate-900"
                    }`}
                  >
                    {task.title}
                  </h3>

                  {isCompleted && (
                    <CheckCircle2
                      size={17}
                      className="shrink-0 text-emerald-600"
                    />
                  )}
                </div>

                <p className="mt-1 text-[10px] font-medium text-slate-400">
                  Task overview
                </p>
              </div>

              {task.category && (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-600">
                  <Tag size={11} />
                  {task.category}
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <EmployeeTaskStatusBadge
                status={task.status}
                showIcon
              />

              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold ${
                  task.priority === "URGENT"
                    ? "bg-red-50 text-red-700"
                    : task.priority === "HIGH"
                      ? "bg-orange-50 text-orange-700"
                      : task.priority === "MEDIUM"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                }`}
              >
                <Flag size={11} />

                {task.priority.charAt(0) +
                  task.priority.slice(1).toLowerCase()}{" "}
                Priority
              </span>
            </div>
          </div>

          {/* ========================= DESCRIPTION ========================= */}

          <section>
            <SectionHeader
              icon={FileText}
              title="Description"
            />

            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="whitespace-pre-wrap break-words text-xs leading-5 text-slate-600">
                {task.description || "No description added."}
              </p>
            </div>
          </section>

          {/* ========================= TASK INFORMATION ========================= */}

          <section>
            <SectionHeader
              icon={CalendarDays}
              title="Task Information"
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <DetailItem
                label="Task Date"
                value={formatDate(task.task_date)}
                icon={CalendarDays}
              />

              <DetailItem
                label="Due Date"
                value={formatDate(task.due_date)}
                icon={Clock3}
              />

              <DetailItem
                label="Reminder"
                value={formatDateTime(task.reminder_at)}
                icon={Bell}
              />

              <DetailItem
                label="Completed At"
                value={formatDateTime(task.completed_at)}
                icon={CheckCircle2}
              />
            </div>
          </section>

          {/* ========================= ADDITIONAL INFORMATION ========================= */}

          <section>
            <SectionHeader
              icon={CalendarCheck}
              title="Additional Information"
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <DetailItem
                label="Created At"
                value={formatDateTime(task.createdAt)}
                icon={CalendarCheck}
              />

              <DetailItem
                label="Last Updated"
                value={formatDateTime(task.updatedAt)}
                icon={Clock3}
              />

              <DetailItem
                label="Created By"
                value={task.createdBy?.name || "Not available"}
                icon={UserRound}
              />

              <DetailItem
                label="Category"
                value={task.category || "Not categorized"}
                icon={Tag}
              />
            </div>
          </section>

          {/* ========================= NOTES ========================= */}

          <section>
            <SectionHeader
              icon={StickyNote}
              title="Notes"
            />

            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="whitespace-pre-wrap break-words text-xs leading-5 text-slate-600">
                {task.notes || "No additional notes."}
              </p>
            </div>
          </section>

        </div>

        {/* ========================= FOOTER ========================= */}

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:flex-row sm:justify-end sm:px-5">

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Close
          </button>

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              disabled={isLoading || !canEdit}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-xs font-semibold text-white transition hover:bg-[#252879] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil size={13} />
              Edit Task
            </button>
          )}

        </div>

      </div>
    </div>
  );
}
