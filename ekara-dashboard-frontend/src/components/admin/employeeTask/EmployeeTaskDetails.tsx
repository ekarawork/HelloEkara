
"use client";

import {
  X,
  FileText,
  User,
  Mail,
  Phone,
  Hash,
  Building2,
  Briefcase,
  CalendarDays,
  Clock,
  Bell,
  Tag,
  Flag,
  CheckCircle2,
  StickyNote,
  CalendarPlus,
  CalendarClock,
  UserRound,
} from "lucide-react";

import type { ReactNode } from "react";

import type {
  EmployeeTask,
} from "@/src/types/admin/employeeTask.types";

import EmployeeTaskStatusBadge from "./EmployeeTaskStatusBadge";
import EmployeeTaskPriorityBadge from "./EmployeeTaskPriorityBadge";

/* ========================= Props ========================= */

interface EmployeeTaskDetailsProps {
  task: EmployeeTask | null;
  isOpen: boolean;
  onClose: () => void;
}

/* ========================= Date Formatter ========================= */

const formatDate = (
  date: string | null | undefined
): string => {
  if (!date) {
    return "Not added";
  }

  const parsedDate = new Date(
    `${date.slice(0, 10)}T00:00:00`
  );

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* ========================= Date Time Formatter ========================= */

const formatDateTime = (
  date: string | null | undefined
): string => {
  if (!date) {
    return "Not available";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* ========================= Component ========================= */

export default function EmployeeTaskDetails({
  task,
  isOpen,
  onClose,
}: EmployeeTaskDetailsProps) {

  if (!isOpen || !task) {
    return null;
  }

  /* ========================= Employee Information ========================= */

  const employeeName = `${task.employee?.first_name || ""} ${
    task.employee?.last_name || ""
  }`.trim() || "Unknown Employee";

  const employeeInitials = (
    `${task.employee?.first_name?.[0] || ""}${
      task.employee?.last_name?.[0] || ""
    }`
  ).toUpperCase();

  /* ========================= Render ========================= */

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={onClose}
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-task-details-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >

        {/* ========================= Header ========================= */}

        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F0FF]">
              <FileText
                size={19}
                className="text-[#2E3192]"
              />
            </div>

            <div className="min-w-0">

              <h2
                id="employee-task-details-title"
                className="text-sm font-semibold text-slate-900"
              >
                Employee Task Details
              </h2>

              <p className="mt-0.5 text-xs text-slate-400">
                Task information and employee details
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-slate-700"
          >
            <X
              size={18}
              strokeWidth={1.8}
            />
          </button>

        </div>

        {/* ========================= Content ========================= */}

        <div className="overflow-y-auto px-5 py-5 sm:px-6">

          <div className="space-y-5">

            {/* ========================= Task Profile ========================= */}

            <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F0F0FF] text-[#2E3192]">
                <FileText
                  size={21}
                  strokeWidth={1.8}
                />
              </div>

              <div className="min-w-0 flex-1">

                <h3 className="break-words text-sm font-semibold text-slate-900">
                  {task.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {task.description || "No description provided"}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">

                  <EmployeeTaskStatusBadge
                    status={task.status}
                  />

                  <EmployeeTaskPriorityBadge
                    priority={task.priority}
                  />

                </div>

              </div>

            </div>

            {/* ========================= Employee Information ========================= */}

            <DetailSection title="Employee Information">

              <DetailItem
                icon={<User size={15} />}
                label="Employee name"
                value={employeeName}
              />

              <DetailItem
                icon={<Hash size={15} />}
                label="Employee code"
                value={task.employee?.employee_code || "Not available"}
              />

              <DetailItem
                icon={<Mail size={15} />}
                label="Email"
                value={task.employee?.email || "Not available"}
              />

              <DetailItem
                icon={<Phone size={15} />}
                label="Phone"
                value={task.employee?.phone || "Not added"}
              />

              <DetailItem
                icon={<Building2 size={15} />}
                label="Department"
                value={task.employee?.department || "Not added"}
              />

              <DetailItem
                icon={<Briefcase size={15} />}
                label="Designation"
                value={task.employee?.designation || "Not added"}
              />

            </DetailSection>

            {/* ========================= Task Information ========================= */}

            <DetailSection title="Task Information">

              <DetailItem
                icon={<FileText size={15} />}
                label="Task title"
                value={task.title}
              />

              <DetailItem
                icon={<Tag size={15} />}
                label="Category"
                value={task.category || "General"}
              />

              <DetailItem
                icon={<Flag size={15} />}
                label="Priority"
                value={task.priority.replace("_", " ")}
              />

              <DetailItem
                icon={<CheckCircle2 size={15} />}
                label="Task status"
                value={task.status.replace("_", " ")}
              />

              <DetailItem
                icon={<CalendarDays size={15} />}
                label="Task date"
                value={formatDate(task.task_date)}
              />

              <DetailItem
                icon={<CalendarClock size={15} />}
                label="Due date"
                value={formatDate(task.due_date)}
              />

              <DetailItem
                icon={<Bell size={15} />}
                label="Reminder at"
                value={formatDateTime(task.reminder_at)}
              />

              <DetailItem
                icon={<CheckCircle2 size={15} />}
                label="Completed at"
                value={formatDateTime(task.completed_at)}
              />

            </DetailSection>

            {/* ========================= Task Notes ========================= */}

            <DetailSection title="Task Notes">

              <DetailItem
                icon={<StickyNote size={15} />}
                label="Additional notes"
                value={task.notes || "No additional notes available"}
              />

            </DetailSection>

            {/* ========================= Record Information ========================= */}

            <DetailSection title="Record Information">

              <DetailItem
                icon={<CalendarPlus size={15} />}
                label="Created at"
                value={formatDateTime(task.createdAt)}
              />

              <DetailItem
                icon={<Clock size={15} />}
                label="Last updated"
                value={formatDateTime(task.updatedAt)}
              />

              <DetailItem
                icon={<UserRound size={15} />}
                label="Created by"
                value={
                  task.created_by
                    ? String(task.created_by)
                    : "System"
                }
              />

              <DetailItem
                icon={<UserRound size={15} />}
                label="Updated by"
                value={
                  task.updated_by
                    ? String(task.updated_by)
                    : "System"
                }
              />

            </DetailSection>

          </div>

        </div>

        {/* ========================= Footer ========================= */}

        <div className="flex justify-end border-t border-slate-100 bg-white px-5 py-3 sm:px-6">

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#2E3192] px-5 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#242778]"
          >
            Close
          </button>

        </div>

      </div>

    </div>
  );
}

/* ========================= Detail Section ========================= */

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>

      <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
        {title}
      </h4>

      <div className="space-y-0 rounded-xl border border-slate-100 bg-white">
        {children}
      </div>

    </section>
  );
}

/* ========================= Detail Item ========================= */

function DetailItem({
  icon,
  label,
  value,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-50 px-3.5 py-3 last:border-b-0">

      {icon && (
        <div className="mt-0.5 shrink-0 text-slate-400">
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">

        <p className="text-[10px] text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 break-words text-xs font-medium text-slate-700">
          {value}
        </p>

      </div>

    </div>
  );
}
