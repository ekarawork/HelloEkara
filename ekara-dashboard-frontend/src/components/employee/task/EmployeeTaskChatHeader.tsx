"use client";

import { useState } from "react";
import { Poppins } from "next/font/google";

import {
  MoreVertical,
  UsersRound,
  CalendarDays,
  Flag,
  Eye,
} from "lucide-react";

import type {
  TaskPriority,
  TaskStatus,
} from "@/src/types/employee/task.types";

/* ========================= Font ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* ========================= Types ========================= */

export interface EmployeeTaskChatHeaderData {
  id: number;
  uuid?: string;
  taskCode?: string | null;
  title: string;

  employeeNames?: string[];
  employeeDesignations?: string[];
  employeeProfileImages?: (string | null)[];
  employeeStatuses?: ("ACTIVE" | "INACTIVE")[];

  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
}

/* ========================= Props ========================= */

interface EmployeeTaskChatHeaderProps {
  task: EmployeeTaskChatHeaderData;
  onMenuClick?: () => void;
  onSearchClick?: () => void;
  onViewDetailsClick?: () => void;
  disabled?: boolean;
}

/* ========================= Component ========================= */

export default function EmployeeTaskChatHeader({
  task,
  onMenuClick,
  onSearchClick,
  onViewDetailsClick,
  disabled = false,
}: EmployeeTaskChatHeaderProps) {
  const [showMenu, setShowMenu] = useState(false);

  const employeeNames = task.employeeNames ?? [];
  const employeeProfileImages = task.employeeProfileImages ?? [];
  const employeeStatuses = task.employeeStatuses ?? [];

  const employeeCount = employeeNames.length;

  const hasEmployees = employeeCount > 0;

const employeeDisplayName = hasEmployees
  ? employeeNames.join(", ")
  : "Unassigned";

  const isAnyEmployeeActive = employeeStatuses.some(
    (status) => status === "ACTIVE"
  );

const avatarInitials = employeeNames.map((name) =>
  getInitials(name)
);

const avatarImages = employeeProfileImages;

  return (
    <div className={`${poppins.className} w-full min-w-0 shrink-0 overflow-visible bg-white`}>

      {/* ========================= Employee / Group Header ========================= */}

<header className="flex min-h-[68px] w-full min-w-0 items-center justify-between gap-2 border-b border-slate-100/90 bg-white px-2.5 py-2.5 sm:min-h-[78px] sm:gap-3 sm:px-5 sm:py-3">

        {/* Employee Information */}

        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">

{/* Group Avatar */}

<div className="flex shrink-0 items-center">
  {hasEmployees ? (
    <div className="flex items-center -space-x-3">
      {employeeNames.map((name, index) => (
        <div
          key={`${name}-${index}`}
          className="relative h-9 w-9 shrink-0 sm:h-10 sm:w-10"
        >
          {avatarImages[index] ? (
            <img
              src={avatarImages[index]!}
              alt={name}
              title={name}
              className="h-full w-full rounded-full border-2 border-white object-cover shadow-sm"
            />
          ) : (
            <div
              title={name}
              className="flex h-full w-full items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-indigo-100 to-blue-100 text-[10px] font-bold text-[#2E3192] shadow-sm"
            >
              {avatarInitials[index] || "EM"}
            </div>
          )}
        </div>
      ))}
    </div>
  ) : (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 text-slate-400 sm:h-11 sm:w-11">
      <UsersRound size={19} strokeWidth={1.8} />
    </div>
  )}
</div>

          {/* Employee Details */}

         <div className="min-w-0 flex-1">

            <h2 className="truncate text-[11px] font-semibold tracking-tight text-slate-800 sm:text-[13px]">
              {employeeDisplayName}
            </h2>

            <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 sm:mt-1.5 sm:gap-x-2">

              {hasEmployees ? (
                <>
                  <span className="inline-flex items-center gap-1 text-[9px] font-medium text-slate-500 sm:text-[10px]">
                    <UsersRound
                      size={12}
                      className="text-[#2E3192]"
                    />
                    Group Chat
                  </span>

                  <span className="h-1 w-1 rounded-full bg-slate-300" />

                  <span className="text-[10px] font-medium text-slate-400">
                    {employeeCount}{" "}
                    {employeeCount === 1 ? "member" : "members"}
                  </span>
                </>
              ) : (
                <span className="text-[10px] font-medium text-slate-400">
                  No employee assigned
                </span>
              )}

            </div>

          </div>

        </div>

        {/* ========================= Header Actions ========================= */}

        <div className="flex shrink-0 items-center gap-2">

          {/* Three Dot Menu */}

          <div className="relative">

            <button
              type="button"
              onClick={() => setShowMenu((prev) => !prev)}
              disabled={disabled}
              aria-label="More task options"
              aria-haspopup="menu"
              aria-expanded={showMenu}
              title="More options"
              className="
  flex h-8 w-8 shrink-0 items-center justify-center
  sm:h-9 sm:w-9
                rounded-xl border border-slate-200/80
                bg-white text-slate-500
                shadow-sm shadow-slate-200/40
                transition-all duration-200
                hover:border-indigo-200
                hover:bg-indigo-50
                hover:text-[#2E3192]
                active:scale-95
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              <MoreVertical size={18} />
            </button>

            {showMenu && (
              <>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setShowMenu(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />

                <div
                  role="menu"
                  className="
                    absolute right-0 top-[calc(100%+9px)] z-50
                    w-44 rounded-2xl sm:w-48 border border-slate-200/80
                    bg-white p-1.5
                    shadow-[0_14px_35px_rgba(15,23,42,0.14)]
                    animate-in fade-in slide-in-from-top-1 duration-150
                  "
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowMenu(false);
                      (onViewDetailsClick ?? onMenuClick)?.();
                    }}
                    className="
                      flex min-h-10 w-full items-center gap-2.5
                      rounded-xl px-3
                      text-left text-[11px]
                      font-medium text-slate-600
                      transition-colors duration-200
                      hover:bg-indigo-50
                      hover:text-[#2E3192]
                    "
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                      <Eye size={14} />
                    </span>

                    View Details
                  </button>
                </div>
              </>
            )}

          </div>

        </div>

      </header>

      {/* ========================= Task Information Bar ========================= */}

<section className="w-full min-w-0 border-b border-slate-200/70 bg-gradient-to-r from-[#F7F8FF] via-white to-[#F5F8FF] px-2.5 py-2.5 sm:px-5 sm:py-3.5">

        <div className="flex min-w-0 items-center justify-between gap-2 sm:gap-3">

          {/* Task Details */}

          <div className="min-w-0 flex-1">

            {/* Title + Status */}

            <div className="flex min-w-0 flex-wrap items-center gap-2">

              <h3 className="min-w-0 flex-1 truncate text-[11px] font-semibold tracking-tight text-slate-800 sm:text-[13px]">
                {task.title}
              </h3>

              <EmployeeTaskStatusBadge
                status={task.status}
              />

            </div>

            {/* Task Code + Due Date */}

            <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">

              {task.taskCode && (
                <span className="rounded-md border border-indigo-100 bg-indigo-50/80 px-1.5 py-0.5 text-[8px] font-semibold tracking-wide text-[#2E3192] sm:px-2 sm:py-1 sm:text-[9px]">
                  {task.taskCode}
                </span>
              )}

              {task.taskCode && (
                <span className="h-1 w-1 rounded-full bg-slate-300" />
              )}

              <span className="inline-flex items-center gap-1.5 text-[9px] font-medium text-slate-500 sm:text-[10px]">

                <CalendarDays
                  size={12}
                  className="text-[#2E3192]"
                />

                {task.dueDate
                  ? `Due ${formatDueDate(task.dueDate)}`
                  : "No due date"}

              </span>

            </div>

          </div>

          {/* Priority */}

          <EmployeeTaskPriorityBadge
            priority={task.priority}
          />

        </div>

      </section>

    </div>
  );
}

/* ========================= STATUS BADGE ========================= */

function EmployeeTaskStatusBadge({
  status,
}: {
  status: TaskStatus;
}) {
  const config: Record<
    TaskStatus,
    {
      label: string;
      className: string;
      dotClass: string;
    }
  > = {
    TODO: {
      label: "To Do",
      className: "bg-slate-100 text-slate-600 ring-slate-200/70",
      dotClass: "bg-slate-400",
    },

    IN_PROGRESS: {
      label: "In Progress",
      className: "bg-blue-50 text-blue-600 ring-blue-100",
      dotClass: "bg-blue-500",
    },

    IN_REVIEW: {
      label: "In Review",
      className: "bg-amber-50 text-amber-600 ring-amber-100",
      dotClass: "bg-amber-500",
    },

    COMPLETED: {
      label: "Completed",
      className: "bg-emerald-50 text-emerald-600 ring-emerald-100",
      dotClass: "bg-emerald-500",
    },

    OVERDUE: {
      label: "Overdue",
      className: "bg-red-50 text-red-600 ring-red-100",
      dotClass: "bg-red-500",
    },
  };

  const item = config[status];

  return (
    <span
      className={`
       inline-flex shrink-0 items-center gap-1
rounded-full px-2 py-0.5
text-[8px] font-semibold
ring-1 ring-inset
sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[9px]
        ${item.className}
      `}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${item.dotClass}`} />
      {item.label}
    </span>
  );
}

/* ========================= PRIORITY BADGE ========================= */

function EmployeeTaskPriorityBadge({
  priority,
}: {
  priority: TaskPriority;
}) {
  const config: Record<
    TaskPriority,
    {
      label: string;
      className: string;
    }
  > = {
    LOW: {
      label: "Low",
      className: "bg-slate-100 text-slate-600 ring-slate-200/70",
    },

    MEDIUM: {
      label: "Medium",
      className: "bg-amber-50 text-amber-600 ring-amber-100",
    },

    HIGH: {
      label: "High",
      className: "bg-red-50 text-red-500 ring-red-100",
    },

    URGENT: {
      label: "Urgent",
      className: "bg-red-100 text-red-600 ring-red-200",
    },
  };

  const item = config[priority];

  return (
    <span
      className={`
        inline-flex shrink-0 items-center gap-1
rounded-lg px-2 py-1.5
text-[9px] font-semibold
ring-1 ring-inset
sm:gap-1.5 sm:rounded-xl sm:px-2.5 sm:py-2 sm:text-[10px]
        ${item.className}
      `}
    >
      <Flag size={11} />
      {item.label}
    </span>
  );
}

/* ========================= HELPERS ========================= */

function getInitials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "EM"
  );
}

function formatDueDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}