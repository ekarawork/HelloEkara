
"use client";

import { useState } from "react";
import { Poppins } from "next/font/google";

import {
  RotateCcw,
  SlidersHorizontal,
  Search,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  CalendarDays,
  Users,
  ListTodo,
  Flag,
} from "lucide-react";

import type {
  EmployeeTaskListQuery,
  EmployeeTaskStatus,
  EmployeeTaskPriority,
} from "@/src/types/admin/employeeTask.types";

/* ========================= FONT ========================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* ========================= TYPES ========================= */

interface EmployeeTaskFiltersProps {
  filters: EmployeeTaskListQuery;
  onFilterChange: (filters: EmployeeTaskListQuery) => void;
  onReset: () => void;
  employees: {
    id: number;
    first_name: string;
    last_name: string;
    employee_code: string;
  }[];
}

interface DropdownOption {
  label: string;
  value: string;
}

type DropdownType = "employee" | "status" | "priority" | null;

/* ========================= OPTIONS ========================= */

const STATUS_OPTIONS: DropdownOption[] = [
  { label: "All Statuses", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Overdue", value: "OVERDUE" },
  { label: "Cancelled", value: "CANCELLED" },
];

const PRIORITY_OPTIONS: DropdownOption[] = [
  { label: "All Priorities", value: "ALL" },
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
  { label: "Urgent", value: "URGENT" },
];

/* ========================= COMPONENT ========================= */

export default function EmployeeTaskFilters({
  filters,
  onFilterChange,
  onReset,
  employees,
}: EmployeeTaskFiltersProps) {
  const [openDropdown, setOpenDropdown] =
    useState<DropdownType>(null);

  /* ========================= FILTER CHANGE ========================= */

  const handleChange = (
    key: keyof EmployeeTaskListQuery,
    value: string | number | undefined
  ) => {
    onFilterChange({
      ...filters,
      [key]: value === "" ? undefined : value,
      page: 1,
    });
  };

  /* ========================= ACTIVE FILTERS ========================= */

  const hasActiveFilters = Object.entries(filters).some(
    ([key, value]) =>
      key !== "page" &&
      key !== "limit" &&
      value !== undefined &&
      value !== ""
  );

  /* ========================= RESET ========================= */

  const handleReset = () => {
    onReset();
    setOpenDropdown(null);
  };

  /* ========================= EMPLOYEE OPTIONS ========================= */

  const employeeOptions: DropdownOption[] = [
    { label: "All Employees", value: "ALL" },
    ...employees.map((employee) => ({
      label: `${employee.first_name} ${employee.last_name} (${employee.employee_code})`,
      value: String(employee.id),
    })),
  ];

  const selectedEmployee =
    employeeOptions.find(
      (option) =>
        option.value === String(filters.employee_id ?? "ALL")
    )?.label ?? "All Employees";

  const selectedStatus =
    STATUS_OPTIONS.find(
      (option) => option.value === (filters.status ?? "ALL")
    )?.label ?? "All Statuses";

  const selectedPriority =
    PRIORITY_OPTIONS.find(
      (option) => option.value === (filters.priority ?? "ALL")
    )?.label ?? "All Priorities";

  /* ========================= RENDER ========================= */

  return (
    <section className={`${poppins.className} w-full min-w-0`}>
      <div
        className="
          relative overflow-visible
          rounded-2xl border border-slate-200
          bg-white p-4
          shadow-[0_4px_20px_rgba(15,23,42,0.035)]
          transition-all duration-300
          hover:border-slate-300
          hover:shadow-[0_10px_30px_rgba(15,23,42,0.05)]
          sm:p-5 lg:p-6
        "
      >
        {/* TOP ACCENT */}

        <div className="absolute left-0 top-0 h-[3px] w-full rounded-t-2xl bg-gradient-to-r from-slate-400 via-slate-300 to-slate-100" />

        {/* HEADER */}

        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
              <SlidersHorizontal size={19} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                Filter Employee Tasks
              </h3>

              <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                Search and filter employee tasks by different criteria.
              </p>
            </div>
          </div>

          {hasActiveFilters && (
            <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
              Filters Active
            </span>
          )}
        </div>

        {/* SEARCH */}

        <div className="relative mt-5 border-t border-slate-100 pt-5">
          <div className="group/search relative min-w-0">
            <label
              htmlFor="employee-task-search"
              className="mb-1.5 block text-[11px] font-semibold text-slate-600"
            >
              Search Tasks
            </label>

            <Search
              size={16}
              strokeWidth={1.8}
              className="
                pointer-events-none absolute left-3.5
                top-[42px] -translate-y-1/2
                text-slate-400 transition-colors
                group-focus-within/search:text-slate-700
              "
            />

            <input
              id="employee-task-search"
              type="text"
              value={filters.search ?? ""}
              placeholder="Search by task title or description..."
              autoComplete="off"
              onChange={(event) =>
                handleChange("search", event.target.value)
              }
              className="
                h-11 w-full rounded-xl
                border border-slate-200
                bg-slate-50/50 pl-10 pr-10
                text-xs font-medium text-slate-700
                outline-none transition-all
                placeholder:text-slate-400
                hover:border-slate-300
                focus:border-slate-400
                focus:bg-white
                focus:ring-[3px] focus:ring-slate-200/70
                sm:text-sm
              "
            />

            {filters.search && (
              <button
                type="button"
                onClick={() => handleChange("search", "")}
                aria-label="Clear search"
                className="
                  absolute right-3 top-[42px]
                  -translate-y-1/2
                  text-slate-400 transition
                  hover:text-slate-700
                "
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {/* DROPDOWN FILTERS */}

        <div className="relative mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* EMPLOYEE */}

          <FilterDropdown
            label="Employee"
            icon={Users}
            value={String(filters.employee_id ?? "ALL")}
            selectedLabel={selectedEmployee}
            options={employeeOptions}
            isOpen={openDropdown === "employee"}
            onToggle={() =>
              setOpenDropdown((previous) =>
                previous === "employee" ? null : "employee"
              )
            }
            onClose={() => setOpenDropdown(null)}
            onSelect={(value) => {
              handleChange(
                "employee_id",
                value === "ALL" ? undefined : Number(value)
              );
              setOpenDropdown(null);
            }}
          />

          {/* STATUS */}

          <FilterDropdown
            label="Status"
            icon={ListTodo}
            value={filters.status ?? "ALL"}
            selectedLabel={selectedStatus}
            options={STATUS_OPTIONS}
            isOpen={openDropdown === "status"}
            onToggle={() =>
              setOpenDropdown((previous) =>
                previous === "status" ? null : "status"
              )
            }
            onClose={() => setOpenDropdown(null)}
            onSelect={(value) => {
              handleChange(
                "status",
                value === "ALL"
                  ? undefined
                  : (value as EmployeeTaskStatus)
              );
              setOpenDropdown(null);
            }}
          />

          {/* PRIORITY */}

          <FilterDropdown
            label="Priority"
            icon={Flag}
            value={filters.priority ?? "ALL"}
            selectedLabel={selectedPriority}
            options={PRIORITY_OPTIONS}
            isOpen={openDropdown === "priority"}
            onToggle={() =>
              setOpenDropdown((previous) =>
                previous === "priority" ? null : "priority"
              )
            }
            onClose={() => setOpenDropdown(null)}
            onSelect={(value) => {
              handleChange(
                "priority",
                value === "ALL"
                  ? undefined
                  : (value as EmployeeTaskPriority)
              );
              setOpenDropdown(null);
            }}
          />
        </div>

        {/* DATE FILTERS */}

        <div className="relative mt-5 border-t border-slate-100 pt-5">
          {/* DATE HEADER */}

          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
              <CalendarDays size={16} strokeWidth={1.8} />
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800">
                Date Filters
              </h4>

              <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
                Filter tasks by task date or due date.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* TASK DATE */}

            <FilterDate
              label="Task Date"
              value={filters.start_date ?? ""}
              onChange={(value) =>
                handleChange("start_date", value)
              }
            />

            {/* DUE DATE */}

            <FilterDate
              label="Due Date"
              value={filters.due_start_date ?? ""}
              onChange={(value) =>
                handleChange("due_start_date", value)
              }
            />
          </div>
        </div>

        {/* FOOTER */}

        <div className="relative mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400 sm:text-xs">
            <SlidersHorizontal size={14} strokeWidth={1.8} />
            <span>Filter employee tasks using the options above</span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="
                inline-flex h-9 items-center
                justify-center gap-2 rounded-xl
                border border-slate-200 bg-white
                px-4 text-[11px] font-semibold
                text-slate-600 transition
                hover:border-slate-300
                hover:bg-slate-50 hover:text-slate-900
                active:scale-95
              "
            >
              <RotateCcw size={14} strokeWidth={1.9} />
              Reset Filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   CUSTOM DROPDOWN
========================================================= */

interface FilterDropdownProps {
  label: string;
  icon: typeof Users;
  value: string;
  selectedLabel: string;
  options: DropdownOption[];
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSelect: (value: string) => void;
}

function FilterDropdown({
  label,
  icon: Icon,
  value,
  selectedLabel,
  options,
  isOpen,
  onToggle,
  onClose,
  onSelect,
}: FilterDropdownProps) {
  return (
    <div className={`relative min-w-0 ${isOpen ? "z-50" : "z-0"}`}>
      <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
        <Icon size={13} strokeWidth={1.9} />
        {label}
      </label>

      {/* SELECT BUTTON */}

      <button
        type="button"
        onClick={onToggle}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            onClose();
          }
        }}
        aria-label={`Filter by ${label}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`
          flex h-11 w-full items-center
          justify-between gap-3 rounded-xl
          border bg-slate-50/50 px-4
          text-left text-xs font-semibold
          outline-none transition-all sm:text-sm
          ${
            isOpen
              ? "border-slate-400 bg-white ring-[3px] ring-slate-200/70"
              : "border-slate-200 hover:border-slate-300"
          }
        `}
      >
        <span className="min-w-0 truncate text-slate-600">
          {selectedLabel}
        </span>

        <ChevronDown
          size={17}
          strokeWidth={1.8}
          className={`
            shrink-0 text-slate-400
            transition-transform duration-200
            ${isOpen ? "rotate-180 text-slate-700" : ""}
          `}
        />
      </button>

      {/* DROPDOWN OPTIONS */}

      {isOpen && (
        <>
          <button
            type="button"
            aria-label={`Close ${label} dropdown`}
            onClick={onClose}
            className="fixed inset-0 z-30 cursor-default"
          />

          <div
            role="listbox"
            aria-label={`${label} options`}
            className="
              absolute left-0 top-[calc(100%+10px)]
              z-40 max-h-[280px] w-full min-w-[200px]
              overflow-y-auto rounded-xl
              border border-slate-200 bg-white p-2
              shadow-xl
            "
          >
            {options.map((option) => {
              const isSelected = option.value === value;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => onSelect(option.value)}
                  className={`
                    flex min-h-[42px] w-full
                    items-center gap-3 rounded-lg
                    px-3 text-left text-xs
                    font-semibold transition sm:text-sm
                    ${
                      isSelected
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-600 hover:bg-slate-50"
                    }
                  `}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                    {isSelected && (
                      <Check
                        size={16}
                        strokeWidth={2.5}
                        className="text-slate-700"
                      />
                    )}
                  </span>

                  <span className="min-w-0 flex-1 truncate">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* =========================================================
   CUSTOM DATE INPUT
========================================================= */

interface FilterDateProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function FilterDate({
  label,
  value,
  onChange,
}: FilterDateProps) {
  const today = new Date();

  const selectedDate = value
    ? parseFilterDate(value)
    : null;

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const initial = selectedDate ?? today;

    return new Date(
      initial.getFullYear(),
      initial.getMonth(),
      1
    );
  });

  useState(() => {
    if (!selectedDate) return null;

    return new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1
    );
  });

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const monthLabel = visibleMonth.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const calendarCells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from(
      { length: totalDays },
      (_, index) => index + 1
    ),
  ];

  const formatDate = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
  };

  const changeMonth = (direction: number) => {
    setVisibleMonth(
      new Date(year, month + direction, 1)
    );
  };

  const isToday = (day: number) =>
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === day;

  const isSelected = (day: number) =>
    selectedDate?.getFullYear() === year &&
    selectedDate?.getMonth() === month &&
    selectedDate?.getDate() === day;

  const selectDate = (day: number) => {
    const date = new Date(year, month, day);

    onChange(formatDate(date));
    setIsOpen(false);
  };

  const displayValue = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Select date";

  return (
    <div className="group/date min-w-0">
      <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
        {label}
      </label>

      <div className="relative mt-1.5">
        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={`group flex h-11 w-full items-center gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-xs font-medium outline-none transition-all duration-200 sm:text-sm ${
            isOpen
              ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
              : "border-slate-200 hover:border-indigo-200"
          }`}
        >
          <CalendarDays
            size={16}
            className={`shrink-0 ${
              isOpen ? "text-[#2E3192]" : "text-slate-400"
            }`}
          />

          <span
            className={`min-w-0 flex-1 truncate ${
              selectedDate ? "text-slate-700" : "text-slate-400"
            }`}
          >
            {displayValue}
          </span>

          <ChevronDown
            size={17}
            className={`shrink-0 text-slate-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Close calendar"
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[120] cursor-default"
            />

            <div
              role="dialog"
              aria-label={`Choose ${label}`}
              className="absolute left-0 top-[calc(100%+10px)] z-[130] w-full min-w-[280px] max-w-[340px] rounded-[20px] border border-slate-200/90 bg-white p-4 shadow-[0_20px_55px_rgba(15,23,42,0.18)]"
            >
              {/* Calendar Header */}

              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                    {monthLabel}
                  </p>

                  <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                    Select a date
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => changeMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>

              {/* Week Days */}

              <div className="mb-2 grid grid-cols-7 gap-1">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                  (day) => (
                    <div
                      key={day}
                      className="flex h-8 items-center justify-center text-[10px] font-bold text-slate-400"
                    >
                      {day}
                    </div>
                  )
                )}
              </div>

              {/* Date Grid */}

              <div className="grid grid-cols-7 gap-1">
                {calendarCells.map((day, index) => {
                  if (day === null) {
                    return (
                      <div
                        key={`empty-${index}`}
                        className="h-9"
                      />
                    );
                  }

                  const selected = isSelected(day);
                  const currentDay = isToday(day);

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => selectDate(day)}
                      aria-label={`${monthLabel} ${day}`}
                      aria-pressed={selected}
                      className={`relative flex h-9 items-center justify-center rounded-lg text-[11px] font-semibold transition-all duration-150 ${
                        selected
                          ? "bg-[#2E3192] text-white shadow-[0_3px_8px_rgba(46,49,146,0.25)]"
                          : currentDay
                            ? "border border-indigo-200 bg-indigo-50 text-[#2E3192] hover:bg-indigo-100"
                            : "text-slate-700 hover:bg-indigo-50 hover:text-[#2E3192]"
                      }`}
                    >
                      {day}

                      {currentDay && !selected && (
                        <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#2E3192]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Footer */}

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setIsOpen(false);
                  }}
                  className="rounded-lg px-2 py-1.5 text-[10px] font-semibold text-slate-400 transition-colors hover:bg-slate-50 hover:text-red-500"
                >
                  Clear
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onChange(formatDate(today));

                    setVisibleMonth(
                      new Date(
                        today.getFullYear(),
                        today.getMonth(),
                        1
                      )
                    );

                    setIsOpen(false);
                  }}
                  className="rounded-lg bg-indigo-50 px-3 py-1.5 text-[10px] font-bold text-[#2E3192] transition-colors hover:bg-indigo-100"
                >
                  Today
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ========================= DATE PARSER ========================= */

function parseFilterDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);

  const date = new Date(year, month, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}
