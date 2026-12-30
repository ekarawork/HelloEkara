
"use client";

import { UsersRound } from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

export type TaskSidebarItemStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "OVERDUE";

export interface TaskSidebarItemData {
  id: number;

  title: string;

  employeeNames: string[];

  employeeDesignations: string[];

  employeeInitials: string[];

  employeeProfileImages: (string | null)[];

  preview: string;

  time: string;

  status: TaskSidebarItemStatus;

  unread?: number;

  employeeStatuses?: ("ACTIVE" | "INACTIVE")[];
}

/* =========================================================
   PROPS
========================================================= */

interface TaskSidebarItemProps {
  task: TaskSidebarItemData;

  selected?: boolean;

  onClick?: () => void;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function TaskSidebarItem({
  task,
  selected = false,
  onClick,
}: TaskSidebarItemProps) {
  /* =========================================================
     EMPLOYEE DATA
  ========================================================= */

  const employeeCount =
    task.employeeNames?.length ?? 0;

  const visibleEmployeeNames = (
    task.employeeNames ?? []
  ).slice(0, 2);

  const remainingEmployeeCount = Math.max(
    employeeCount - 2,
    0
  );

  /* =========================================================
     DESIGNATION DATA
  ========================================================= */

  const visibleDesignations = (
    task.employeeDesignations ?? []
  ).slice(0, 2);

  const remainingDesignationCount = Math.max(
    (task.employeeDesignations?.length ?? 0) - 2,
    0
  );

  /* =========================================================
     AVATAR DATA
  ========================================================= */

  const profileImage =
    task.employeeProfileImages?.[0];

  const employeeInitial =
    task.employeeInitials?.[0];

  const isEmployeeActive =
    task.employeeStatuses?.[0] === "ACTIVE";

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`
        group
        relative
        block
        w-full
        min-w-0
        border-b
        border-slate-100/80
        px-3
        py-3
        text-left
        transition-all
        duration-200
        active:bg-slate-50
        sm:px-4
        sm:py-4
        ${
          selected
            ? "bg-gradient-to-r from-indigo-50/90 via-blue-50/60 to-white"
            : "bg-white hover:bg-slate-50/80"
        }
      `}
    >
      {/* =====================================================
          SELECTED INDICATOR
      ===================================================== */}

      <span
        className={`
          absolute
          bottom-3
          left-0
          top-3
          w-[3px]
          rounded-r-full
          transition-all
          duration-200
          ${
            selected
              ? "bg-[#2E3192]"
              : "bg-transparent group-hover:bg-indigo-200"
          }
        `}
      />

      <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">

        {/* =================================================
            AVATAR
        ================================================= */}

        <div className="relative mt-0.5 shrink-0">

          {profileImage ? (
            <img
              src={profileImage}
              alt={employeeInitial || "Employee"}
              className={`
                h-9
                w-9
                rounded-full
                object-cover
                ring-2
                transition-all
                duration-200
                sm:h-10
                sm:w-10
                ${
                  selected
                    ? "ring-indigo-200"
                    : "ring-slate-100 group-hover:ring-indigo-200"
                }
              `}
            />
          ) : (
            <div
              className={`
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-full
                text-xs
                font-bold
                ring-2
                transition-all
                duration-200
                sm:h-10
                sm:w-10
                ${
                  selected
                    ? "bg-[#2E3192] text-white ring-indigo-200"
                    : "bg-slate-100 text-slate-600 ring-slate-100 group-hover:bg-indigo-50 group-hover:text-[#2E3192] group-hover:ring-indigo-100"
                }
              `}
            >
              {employeeInitial || "—"}
            </div>
          )}

          {/* ACTIVE INDICATOR */}

          {isEmployeeActive && (
            <span
              className="
                absolute
                bottom-0
                right-0
                h-3
                w-3
                rounded-full
                border-2
                border-white
                bg-emerald-500
                shadow-sm
              "
            />
          )}
        </div>

        {/* =================================================
            TASK CONTENT
        ================================================= */}

        <div className="min-w-0 flex-1">

          {/* TITLE + TIME */}

          <div
            className="
              flex
              min-w-0
              items-start
              justify-between
              gap-1.5
              sm:items-center
              sm:gap-2
            "
          >
            <h3
              className={`
                min-w-0
                flex-1
                line-clamp-2
                break-words
                text-[12px]
                font-semibold
                leading-4
                transition-colors
                duration-200
                sm:truncate
                sm:text-[13px]
                sm:leading-normal
                ${
                  selected
                    ? "text-[#252B62]"
                    : "text-slate-800 group-hover:text-[#2E3192]"
                }
              `}
            >
              {task.title}
            </h3>

            {task.time && (
              <span
                className={`
                  max-w-[76px]
                  shrink-0
                  truncate
                  text-[9px]
                  font-medium
                  sm:max-w-none
                  sm:text-[10px]
                  ${
                    selected
                      ? "text-[#2E3192]"
                      : "text-slate-400"
                  }
                `}
              >
                {task.time}
              </span>
            )}
          </div>

          {/* =================================================
              EMPLOYEE NAMES
          ================================================= */}

          <div
            className="
              mt-1
              flex
              min-w-0
              items-center
              gap-1.5
              sm:mt-1.5
            "
          >
            <UsersRound
              size={12}
              className="shrink-0 text-slate-400"
            />

            <p
              className="
                min-w-0
                flex-1
                truncate
                text-[10px]
                text-slate-500
                sm:text-[11px]
              "
            >
              {visibleEmployeeNames.length > 0
                ? visibleEmployeeNames.join(", ")
                : "No employee assigned"}

              {remainingEmployeeCount > 0 && (
                <span className="ml-1 font-semibold text-[#2E3192]">
                  +{remainingEmployeeCount}
                </span>
              )}
            </p>
          </div>

          {/* =================================================
              DESIGNATION + STATUS
          ================================================= */}

          <div
            className="
              mt-1.5
              flex
              min-w-0
              flex-wrap
              items-center
              gap-1.5
              sm:mt-2
              sm:gap-2
            "
          >
            {visibleDesignations.length > 0 && (
              <p
                className="
                  min-w-0
                  flex-1
                  truncate
                  text-[9px]
                  text-slate-400
                  sm:text-[10px]
                "
              >
                {visibleDesignations.join(", ")}

                {remainingDesignationCount > 0 && (
                  <span className="ml-1">
                    +{remainingDesignationCount} more
                  </span>
                )}
              </p>
            )}

            <TaskStatusBadge
              status={task.status}
            />
          </div>

          {/* =================================================
              MESSAGE PREVIEW
          ================================================= */}

          {task.preview && (
            <p
              className={`
                mt-1.5
                line-clamp-2
                break-words
                text-[10px]
                leading-4
                sm:mt-2
                sm:truncate
                sm:text-[11px]
                ${
                  task.unread && task.unread > 0
                    ? "font-medium text-slate-600"
                    : "text-slate-400"
                }
              `}
            >
              {task.preview}
            </p>
          )}
        </div>

        {/* =================================================
            UNREAD COUNT
        ================================================= */}

        {task.unread !== undefined && task.unread > 0 && (
          <div className="flex shrink-0 items-center self-center">
            <span
              className="
                flex
                h-[20px]
                min-w-[20px]
                items-center
                justify-center
                rounded-full
                bg-[#2E3192]
                px-1.5
                text-[10px]
                font-semibold
                text-white
                shadow-sm
                shadow-indigo-200
              "
            >
              {task.unread}
            </span>
          </div>
        )}
      </div>
    </button>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function TaskStatusBadge({
  status,
}: {
  status: TaskSidebarItemStatus;
}) {
  const statusConfig: Record<
    TaskSidebarItemStatus,
    {
      label: string;
      className: string;
    }
  > = {
    TODO: {
      label: "To Do",
      className:
        "bg-slate-100 text-slate-600 ring-slate-200/70",
    },

    IN_PROGRESS: {
      label: "In Progress",
      className:
        "bg-blue-50 text-blue-600 ring-blue-100",
    },

    IN_REVIEW: {
      label: "In Review",
      className:
        "bg-amber-50 text-amber-600 ring-amber-100",
    },

    COMPLETED: {
      label: "Completed",
      className:
        "bg-emerald-50 text-emerald-600 ring-emerald-100",
    },

    OVERDUE: {
      label: "Overdue",
      className:
        "bg-red-50 text-red-600 ring-red-100",
    },
  };

  const config = statusConfig[status];

  return (
    <span
      className={`
        inline-flex
        max-w-full
        shrink-0
        items-center
        whitespace-nowrap
        rounded-full
        px-1.5
        py-0.5
        text-[8px]
        font-semibold
        ring-1
        ring-inset
        sm:px-2
        sm:text-[9px]
        ${config.className}
      `}
    >
      {config.label}
    </span>
  );
}
