
"use client";

import { useState } from "react";

import {
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Hash,
  Circle,
  Clock3,
  Eye,
  CheckCircle2,
  AlertCircle,
  ListTodo,
  Flag,
  Check,
  Users,
  UserRound,
  SlidersHorizontal,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  TaskClientOption,
  TaskEmployeeOption,
  TaskPriority,
  TaskStatus,
} from "@/src/types/admin/task.types";

import {
  TASK_STATUS_OPTIONS,
} from "@/src/components/admin/task/TaskStatus";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

export type TaskFiltersValue = {
  status: TaskStatus | "ALL";
  priority: TaskPriority | "ALL";
  employeeId: number | "ALL";
  clientId: number | "ALL";
};

interface TaskFiltersProps {
  value: TaskFiltersValue;
  onChange: (
    filters: TaskFiltersValue
  ) => void;

  employees?: TaskEmployeeOption[];
  clients?: TaskClientOption[];

  disabled?: boolean;
  loading?: boolean;

  showLabel?: boolean;
  showReset?: boolean;

  className?: string;
}

/* =========================================================
   DEFAULTS
========================================================= */

export const DEFAULT_TASK_FILTERS: TaskFiltersValue = {
  status: "ALL",
  priority: "ALL",
  employeeId: "ALL",
  clientId: "ALL",
};

/* =========================================================
   PRIORITY OPTIONS
========================================================= */

const PRIORITY_OPTIONS = [
  {
    value: "ALL" as const,
    label: "All Priorities",
    icon: ListTodo,
    iconClass: "bg-slate-100 text-slate-500",
  },
  {
    value: "LOW" as const,
    label: "Low",
    icon: Flag,
    iconClass: "bg-slate-100 text-slate-500",
  },
  {
    value: "MEDIUM" as const,
    label: "Medium",
    icon: Flag,
    iconClass: "bg-blue-50 text-blue-600",
  },
  {
    value: "HIGH" as const,
    label: "High",
    icon: Flag,
    iconClass: "bg-orange-50 text-orange-600",
  },
  {
    value: "URGENT" as const,
    label: "Urgent",
    icon: Flag,
    iconClass: "bg-rose-50 text-rose-600",
  },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function TaskFilters({
  value,
  onChange,
  employees = [],
  clients = [],
  disabled = false,
  loading = false,
  showLabel = true,
  showReset = true,
  className = "",
}: TaskFiltersProps) {
  const isDisabled = disabled || loading;

  const [statusOpen, setStatusOpen] = useState(true);
  const [priorityOpen, setPriorityOpen] = useState(true);
  const [employeeOpen, setEmployeeOpen] = useState(true);
  const [clientOpen, setClientOpen] = useState(true);
  const [employeeDropdownOpen, setEmployeeDropdownOpen] = useState(false);
const [clientDropdownOpen, setClientDropdownOpen] = useState(false);

  /* =========================================================
     ACTIVE FILTERS
  ========================================================= */

  const hasActiveFilters =
    value.status !== "ALL" ||
    value.priority !== "ALL" ||
    value.employeeId !== "ALL" ||
    value.clientId !== "ALL";

  /* =========================================================
     HANDLERS
  ========================================================= */

  const handleChange = (
    field: keyof TaskFiltersValue,
    fieldValue: string
  ) => {
    if (isDisabled) return;

    if (
      field === "employeeId" ||
      field === "clientId"
    ) {
      onChange({
        ...value,
        [field]:
          fieldValue === "ALL"
            ? "ALL"
            : Number(fieldValue),
      });

      return;
    }

    if (field === "status") {
      onChange({
        ...value,
        status: fieldValue as TaskStatus | "ALL",
      });

      return;
    }

    if (field === "priority") {
      onChange({
        ...value,
        priority: fieldValue as TaskPriority | "ALL",
      });
    }
  };

  const handleReset = () => {
    if (isDisabled) return;

    onChange({
      ...DEFAULT_TASK_FILTERS,
    });
  };

  /* =========================================================
     FILTER ROW
  ========================================================= */

  const renderFilterRow = ({
    label,
    selected,
    icon: Icon,
    iconClass,
    onClick,
  }: {
    label: string;
    selected: boolean;
    icon: React.ElementType;
    iconClass: string;
    onClick: () => void;
  }) => (
    <button
      key={label}
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      aria-pressed={selected}
      className={`
        group
        flex
        min-h-[34px]
        w-full
        items-center
        gap-2
        rounded-lg
        px-2
        text-left
        transition-all
        duration-150
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${
          selected
            ? "bg-indigo-50 text-[#2E3192]"
            : "text-slate-600 hover:bg-slate-50"
        }
      `}
    >
      <Hash
        size={13}
        strokeWidth={1.8}
        className="shrink-0 text-slate-400"
      />

      <span
        className={`
          flex
          h-[21px]
          w-[21px]
          shrink-0
          items-center
          justify-center
          rounded-md
          ${iconClass}
        `}
      >
        <Icon size={12} strokeWidth={2} />
      </span>

      <span
        className={`
          min-w-0
          flex-1
          truncate
          text-[11px]
          ${
            selected
              ? "font-semibold"
              : "font-medium"
          }
        `}
      >
        {label}
      </span>

      {selected && (
        <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-white text-[#2E3192] shadow-sm">
          <Check size={11} strokeWidth={2.7} />
        </span>
      )}
    </button>
  );

  /* =========================================================
     COLLAPSIBLE SECTION
  ========================================================= */

  const renderSectionHeader = (
    label: string,
    isOpen: boolean,
    onToggle: () => void
  ) => (
    <button
      type="button"
      onClick={onToggle}
      className="
        mb-1
        flex
        w-full
        items-center
        gap-1.5
        px-1
        py-1
        text-[9px]
        font-semibold
        uppercase
        tracking-wide
        text-slate-400
        transition-colors
        hover:text-slate-600
      "
    >
      {isOpen ? (
        <ChevronDown size={12} />
      ) : (
        <ChevronRight size={12} />
      )}

      {label}
    </button>
  );

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <section className={`${poppins.className} w-full ${className}`}>
      <div
        className="
          w-full
          overflow-hidden
          rounded-xl
          border
          border-slate-200
          bg-white
          p-2
          shadow-[0_2px_10px_rgba(15,23,42,0.035)]
        "
      >

{/* FILTER SECTIONS */}
          <>

{/* EMPLOYEE */}

<div className="relative mt-2 border-t border-slate-100 pt-2">
  {renderSectionHeader(
    "EMPLOYEE",
    employeeOpen,
    () => setEmployeeOpen(!employeeOpen)
  )}

  {employeeOpen && (
    <div className="relative px-1 pb-1">
      <button
        type="button"
        onClick={() => {
          setEmployeeDropdownOpen((prev) => !prev);
          setClientDropdownOpen(false);
        }}
        disabled={isDisabled}
        aria-expanded={employeeDropdownOpen}
        className="
          flex
          min-h-9
          w-full
          items-center
          justify-between
          gap-2
          rounded-xl
          border
          border-slate-200
          bg-white
          px-3
          py-2
          text-[11px]
          font-semibold
          text-slate-600
          shadow-sm
          transition-all
          duration-200
          hover:border-indigo-200
          hover:bg-indigo-50/40
          hover:text-[#2E3192]
          disabled:cursor-not-allowed
          disabled:opacity-50
        "
      >
        <span className="flex min-w-0 items-center gap-2">
          <Users size={14} className="shrink-0 text-[#2E3192]" />

          <span className="truncate">
            {value.employeeId === "ALL"
              ? "All Employees"
              : employees.find(
                  (employee) => employee.id === value.employeeId
                )?.name || "Select Employee"}
          </span>
        </span>

        <ChevronDown
          size={14}
          className={`shrink-0 text-slate-400 transition-transform ${
            employeeDropdownOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {employeeDropdownOpen && (
        <div className="
          absolute
          left-1
          right-1
          top-full
          z-40
          mt-2
          max-h-52
          overflow-y-auto
          rounded-xl
          border
          border-slate-200
          bg-white
          p-1.5
          shadow-[0_8px_25px_rgba(46,49,146,0.12)]
        ">
          <FilterOption
            active={value.employeeId === "ALL"}
            label="All Employees"
            onClick={() => {
              handleChange("employeeId", "ALL");
              setEmployeeDropdownOpen(false);
            }}
          />

          {employees.map((employee) => (
            <FilterOption
              key={employee.id}
              active={value.employeeId === employee.id}
              label={employee.name}
              onClick={() => {
                handleChange("employeeId", String(employee.id));
                setEmployeeDropdownOpen(false);
              }}
            />
          ))}
        </div>
      )}
    </div>
  )}
</div>

{/* CLIENT */}

<div className="relative mt-2 border-t border-slate-100 pt-2">
  {renderSectionHeader(
    "CLIENT",
    clientOpen,
    () => setClientOpen(!clientOpen)
  )}

  {clientOpen && (
    <div className="relative px-1 pb-1">
      <button
        type="button"
        onClick={() => {
          setClientDropdownOpen((prev) => !prev);
          setEmployeeDropdownOpen(false);
        }}
        disabled={isDisabled}
        aria-expanded={clientDropdownOpen}
        className="
          flex
          min-h-9
          w-full
          items-center
          justify-between
          gap-2
          rounded-xl
          border
          border-slate-200
          bg-white
          px-3
          py-2
          text-[11px]
          font-semibold
          text-slate-600
          shadow-sm
          transition-all
          duration-200
          hover:border-indigo-200
          hover:bg-indigo-50/40
          hover:text-[#2E3192]
          disabled:cursor-not-allowed
          disabled:opacity-50
        "
      >
        <span className="flex min-w-0 items-center gap-2">
          <Users size={14} className="shrink-0 text-[#2E3192]" />

          <span className="truncate">
            {value.clientId === "ALL"
              ? "All Clients"
              : clients.find(
                  (client) => client.id === value.clientId
                )?.name || "Select Client"}
          </span>
        </span>

        <ChevronDown
          size={14}
          className={`shrink-0 text-slate-400 transition-transform ${
            clientDropdownOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {clientDropdownOpen && (
        <div className="
          absolute
          left-1
          right-1
          top-full
          z-40
          mt-2
          max-h-52
          overflow-y-auto
          rounded-xl
          border
          border-slate-200
          bg-white
          p-1.5
          shadow-[0_8px_25px_rgba(46,49,146,0.12)]
        ">
          <FilterOption
            active={value.clientId === "ALL"}
            label="All Clients"
            onClick={() => {
              handleChange("clientId", "ALL");
              setClientDropdownOpen(false);
            }}
          />

          {clients.map((client) => (
            <FilterOption
              key={client.id}
              active={value.clientId === client.id}
              label={client.name}
              onClick={() => {
                handleChange("clientId", String(client.id));
                setClientDropdownOpen(false);
              }}
            />
          ))}
        </div>
      )}
    </div>
  )}
</div>

            {/* STATUS */}

            <div className="border-t border-slate-100 pt-2">
              {renderSectionHeader(
                "STATUS",
                statusOpen,
                () => setStatusOpen(!statusOpen)
              )}

              {statusOpen && (
                <div className="space-y-0.5">
                  {renderFilterRow({
                    label: "All Statuses",
                    selected: value.status === "ALL",
                    icon: ListTodo,
                    iconClass: "bg-slate-100 text-slate-500",
                    onClick: () =>
                      handleChange("status", "ALL"),
                  })}

                  {TASK_STATUS_OPTIONS.map((option) => (
                    <div key={option.value}>
                      {renderFilterRow({
                        label: option.label,
                        selected: value.status === option.value,
                        icon:
                          option.value === "COMPLETED"
                            ? CheckCircle2
                            : option.value === "OVERDUE"
                              ? AlertCircle
                              : option.value === "IN_PROGRESS"
                                ? Clock3
                                : option.value === "IN_REVIEW"
                                  ? Eye
                                  : Circle,
                        iconClass:
                          option.value === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-600"
                            : option.value === "OVERDUE"
                              ? "bg-rose-50 text-rose-600"
                              : option.value === "IN_PROGRESS"
                                ? "bg-blue-50 text-blue-600"
                                : option.value === "IN_REVIEW"
                                  ? "bg-amber-50 text-amber-600"
                                  : "bg-slate-100 text-slate-500",
                        onClick: () =>
                          handleChange("status", option.value),
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* PRIORITY */}

            <div className="mt-2 border-t border-slate-100 pt-2">
              {renderSectionHeader(
                "PRIORITY",
                priorityOpen,
                () => setPriorityOpen(!priorityOpen)
              )}

              {priorityOpen && (
                <div className="space-y-0.5">
                  {PRIORITY_OPTIONS.map((option) => (
                    <div key={option.value}>
                      {renderFilterRow({
                        label: option.label,
                        selected: value.priority === option.value,
                        icon: option.icon,
                        iconClass: option.iconClass,
                        onClick: () =>
                          handleChange("priority", option.value),
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RESET */}

            {showReset && hasActiveFilters && (
              <div className="mt-2 border-t border-slate-100 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isDisabled}
                  className="
                    flex
                    h-8
                    w-full
                    items-center
                    justify-center
                    gap-1.5
                    rounded-lg
                    text-[10px]
                    font-semibold
                    text-slate-500
                    transition-all
                    hover:bg-indigo-50
                    hover:text-[#2E3192]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                  "
                >
                  <RotateCcw size={12} />
                  Reset Filters
                </button>
              </div>
            )}
          </>

        {/* LOADING */}

        {loading && (
          <div className="mt-2 flex items-center gap-2 border-t border-slate-100 px-1 pt-2 text-[10px] text-slate-400">
            <div className="h-3 w-3 animate-spin rounded-full border-2 border-slate-200 border-t-[#2E3192]" />
            Applying filters...
          </div>
        )}
      </div>
    </section>
  );
}


/* =========================================================
   FILTER OPTION
========================================================= */

interface FilterOptionProps {
  active: boolean;
  label: string;
  onClick: () => void;
}

function FilterOption({
  active,
  label,
  onClick,
}: FilterOptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex
        min-h-9
        w-full
        items-center
        justify-between
        gap-2
        rounded-lg
        px-3
        py-2
        text-left
        text-[11px]
        transition-all
        duration-200
        ${
          active
            ? "bg-indigo-50 font-semibold text-[#2E3192]"
            : "font-medium text-slate-600 hover:bg-indigo-50/70 hover:text-[#2E3192]"
        }
      `}
    >
      <span className="min-w-0 flex-1 truncate">
        {label}
      </span>

      {active && (
        <CheckCircle2
          size={14}
          strokeWidth={2.5}
          className="shrink-0 text-[#2E3192]"
        />
      )}
    </button>
  );
}