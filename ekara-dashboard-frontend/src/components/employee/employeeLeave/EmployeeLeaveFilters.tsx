
"use client";

import { useEffect, useState } from "react";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  Check,
  CalendarDays,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  EmployeeLeaveType,
  EmployeeLeaveDurationType,
  EmployeeLeaveStatus,
  EmployeeLeaveDashboardQuery,
} from "@/src/types/employee/employeeLeave.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   PROPS
========================================================= */

interface EmployeeLeaveFiltersProps {
  filters: EmployeeLeaveDashboardQuery;
  onFilterChange: (filters: EmployeeLeaveDashboardQuery) => void;
  onClearFilters: () => void;
}

type DropdownName = "leave_type" | "duration_type" | "status" | null;

/* =========================================================
   FILTER OPTIONS
========================================================= */

const leaveTypeOptions: {
  label: string;
  value: EmployeeLeaveType;
}[] = [
  { label: "Casual Leave", value: "CASUAL" },
  { label: "Sick Leave", value: "SICK" },
  { label: "Earned Leave", value: "EARNED" },
  { label: "Unpaid Leave", value: "UNPAID" },
  { label: "Emergency Leave", value: "EMERGENCY" },
  { label: "Other", value: "OTHER" },
];

const durationOptions: {
  label: string;
  value: EmployeeLeaveDurationType;
}[] = [
  { label: "Full Day", value: "FULL_DAY" },
  { label: "Half Day", value: "HALF_DAY" },
  { label: "Hourly", value: "HOURLY" },
];

const statusOptions: {
  label: string;
  value: EmployeeLeaveStatus;
}[] = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Cancelled", value: "CANCELLED" },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveFilters({
  filters,
  onFilterChange,
  onClearFilters,
}: EmployeeLeaveFiltersProps) {
  const [openDropdown, setOpenDropdown] =
    useState<DropdownName>(null);

  /* =======================================================
     UPDATE FILTER
  ======================================================= */

  const updateFilter = (
    key: keyof EmployeeLeaveDashboardQuery,
    value: string
  ) => {
    onFilterChange({
      ...filters,
      [key]: value || undefined,
    });
  };

  /* =======================================================
     ACTIVE FILTER CHECK
  ======================================================= */

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== undefined && value !== ""
  );

  /* =======================================================
     RESET FILTERS
  ======================================================= */

  const handleReset = () => {
    setOpenDropdown(null);
    onClearFilters();
  };

  /* =======================================================
     CLOSE DROPDOWN
  ======================================================= */

  const closeDropdown = () => {
    setOpenDropdown(null);
  };

  /* =======================================================
     RENDER
  ======================================================= */


  return (
    <aside
      className={`${poppins.className} relative z-20 w-full overflow-visible rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.045)]`}
    >
      {/* TOP ACCENT */}
      <div className="h-[3px] w-full rounded-t-2xl bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

      {/* HEADER */}
      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">

        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
            <Filter size={18} strokeWidth={1.8} />
          </div>

          <div className="min-w-0">
            <h3 className="text-xs font-bold tracking-tight text-slate-900 sm:text-sm">
              Filter Leave Requests
            </h3>

            <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400 sm:text-[10px]">
              Find leave requests using filters.
            </p>

            {hasActiveFilters && (
              <div className="mt-1.5 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                <p className="text-[9px] font-semibold text-[#2E3192]">
                  Active filters applied
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RESET BUTTON */}
        <button
          type="button"
          onClick={handleReset}
          disabled={!hasActiveFilters}
          className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[10px] font-semibold text-slate-500 shadow-sm transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:text-xs"
        >
          <RotateCcw size={14} strokeWidth={1.8} />
          Reset Filters
        </button>
      </div>

      {/* FILTER BODY */}
      <div className="space-y-4 px-4 py-4 sm:px-5">

        {/* FIRST ROW - TYPE, DURATION, STATUS */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2E3192]" />
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
              Filter Options
            </h4>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">

            <CustomFilterSelect
              label="Leave Type"
              placeholder="All Leave Types"
              value={filters.leave_type || ""}
              options={leaveTypeOptions}
              isOpen={openDropdown === "leave_type"}
              onToggle={() =>
                setOpenDropdown((previous) =>
                  previous === "leave_type" ? null : "leave_type"
                )
              }
              onClose={closeDropdown}
              onChange={(value) => updateFilter("leave_type", value)}
            />

            <CustomFilterSelect
              label="Duration"
              placeholder="All Durations"
              value={filters.duration_type || ""}
              options={durationOptions}
              isOpen={openDropdown === "duration_type"}
              onToggle={() =>
                setOpenDropdown((previous) =>
                  previous === "duration_type" ? null : "duration_type"
                )
              }
              onClose={closeDropdown}
              onChange={(value) => updateFilter("duration_type", value)}
            />

            <CustomFilterSelect
              label="Status"
              placeholder="All Statuses"
              value={filters.status || ""}
              options={statusOptions}
              isOpen={openDropdown === "status"}
              onToggle={() =>
                setOpenDropdown((previous) =>
                  previous === "status" ? null : "status"
                )
              }
              onClose={closeDropdown}
              onChange={(value) => updateFilter("status", value)}
            />

          </div>
        </div>

        {/* SECOND ROW - DATE RANGE */}
        <div className="border-t border-slate-100 pt-4">

          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
              <CalendarDays size={14} />
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-slate-800">
                Date Range
              </h4>

              <p className="text-[8px] text-slate-400">
                Filter leaves by application dates.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">

            <DatePickerField
              label="From Date"
              value={filters.start_date || ""}
              maxDate={filters.end_date || ""}
              placeholder="Select start date"
              onChange={(value) => updateFilter("start_date", value)}
            />

            <DatePickerField
              label="To Date"
              value={filters.end_date || ""}
              minDate={filters.start_date || ""}
              placeholder="Select end date"
              onChange={(value) => updateFilter("end_date", value)}
            />

          </div>
        </div>

      </div>
    </aside>
  );

}

/* =========================================================
   CUSTOM FILTER SELECT
========================================================= */

interface CustomFilterSelectProps {
  label: string;
  value: string;
  placeholder: string;

  options: {
    label: string;
    value: string;
  }[];

  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onChange: (value: string) => void;
}

function CustomFilterSelect({
  label,
  value,
  placeholder,
  options,
  isOpen,
  onToggle,
  onClose,
  onChange,
}: CustomFilterSelectProps) {
  const selectedOption = options.find(
    (option) => option.value === value
  );

  return (
    <div className="relative min-w-0">
      {/* LABEL */}

      <label className="block text-[10px] font-semibold text-slate-600">
        {label}
      </label>

      <div className="relative mt-1.5">
        {/* DROPDOWN TRIGGER */}

        <button
          type="button"
          onClick={onToggle}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border px-3.5 text-left text-[11px] font-semibold outline-none transition-all duration-200 sm:text-xs ${
            isOpen
              ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
              : "border-slate-200 bg-slate-50/50 hover:border-indigo-200"
          }`}
        >
          <span
            className={`min-w-0 flex-1 truncate ${
              selectedOption ? "text-slate-700" : "text-slate-400"
            }`}
          >
            {selectedOption?.label || placeholder}
          </span>

          <ChevronDown
            size={17}
            strokeWidth={1.8}
            className={`shrink-0 text-slate-400 transition-all duration-200 ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {/* DROPDOWN OPTIONS */}

        {isOpen && (
          <>
            {/* OUTSIDE CLICK OVERLAY */}

            <button
              type="button"
              tabIndex={-1}
              aria-label="Close dropdown"
              onClick={onClose}
              className="fixed inset-0 z-[30] cursor-default"
            />

            {/* OPTIONS PANEL */}

            <div
              role="listbox"
              aria-label={`${label} options`}
              className="absolute left-0 top-[calc(100%+10px)] z-[110] max-h-[260px] w-full min-w-[220px] overflow-y-auto rounded-[18px] border border-slate-200/90 bg-white p-2 shadow-[0_18px_45px_rgba(15,23,42,0.15)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
            >
              {/* ALL OPTION */}

              <button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => {
                  onChange("");
                  onClose();
                }}
                className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 text-left text-[11px] font-semibold transition-all duration-150 sm:text-xs ${
                  !value
                    ? "bg-indigo-50/80 text-[#2E3192]"
                    : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  {!value && (
                    <Check
                      size={17}
                      strokeWidth={2.8}
                      className="text-[#2E3192]"
                    />
                  )}
                </span>

                <span className="min-w-0 flex-1 truncate">
                  {placeholder}
                </span>
              </button>

              {/* OPTION LIST */}

              {options.map((option) => {
                const isSelected = option.value === value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(option.value);
                      onClose();
                    }}
                    className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 text-left text-[11px] font-semibold transition-all duration-150 sm:text-xs ${
                      isSelected
                        ? "bg-indigo-50/80 text-[#2E3192]"
                        : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
                    }`}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                      {isSelected && (
                        <Check
                          size={17}
                          strokeWidth={2.8}
                          className="text-[#2E3192]"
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
    </div>
  );
}



/* =========================================================
   CUSTOM DATE PICKER
========================================================= */

interface DatePickerFieldProps {
  label: string;
  value: string;
  minDate?: string;
  maxDate?: string;
  placeholder: string;
  onChange: (value: string) => void;
}

function parseLocalDate(value: string): Date | null {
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

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function DatePickerField({
  label,
  value,
  minDate = "",
  maxDate = "",
  placeholder,
  onChange,
}: DatePickerFieldProps) {
  const today = new Date();

  const selectedDate = value ? parseLocalDate(value) : null;
  const minimumDate = minDate ? parseLocalDate(minDate) : null;
  const maximumDate = maxDate ? parseLocalDate(maxDate) : null;

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const initialDate = selectedDate || today;

    return new Date(
      initialDate.getFullYear(),
      initialDate.getMonth(),
      1
    );
  });

  useEffect(() => {
    if (selectedDate) {
      setVisibleMonth(
        new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          1
        )
      );
    }
  }, [value]);

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const monthLabel = visibleMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const calendarCells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: totalDays }, (_, index) => index + 1),
  ];

  const isToday = (day: number) =>
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === day;

  const isSelected = (day: number) =>
    selectedDate?.getFullYear() === year &&
    selectedDate?.getMonth() === month &&
    selectedDate?.getDate() === day;

  const isDateDisabled = (day: number) => {
    const date = new Date(year, month, day);

    if (minimumDate && date < minimumDate) return true;
    if (maximumDate && date > maximumDate) return true;

    return false;
  };

  const selectDate = (day: number) => {
    if (isDateDisabled(day)) return;

    onChange(formatLocalDate(new Date(year, month, day)));
    setIsOpen(false);
  };

  const changeMonth = (direction: number) => {
    setVisibleMonth(new Date(year, month + direction, 1));
  };

  const todayDisabled =
    (!!minimumDate && today < minimumDate) ||
    (!!maximumDate && today > maximumDate);

  const displayValue = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : placeholder;

  return (
    <div className="min-w-0">
      {/* LABEL */}

      <label className="mb-1.5 block text-[10px] font-semibold text-slate-600">
        {label}
      </label>

      <div className="relative">
        {/* DATE TRIGGER */}

        <button
          type="button"
          onClick={() => setIsOpen((previous) => !previous)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={`group flex h-11 w-full items-center gap-3 rounded-xl border bg-slate-50/70 px-3.5 text-left text-[11px] font-semibold outline-none transition-all duration-200 sm:text-xs ${
            isOpen
              ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
              : "border-slate-200 hover:border-indigo-300"
          }`}
        >
          <CalendarDays
            size={16}
            className={`shrink-0 ${
              isOpen ? "text-[#2E3192]" : "text-slate-500"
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
            className={`shrink-0 text-slate-500 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-[#2E3192]" : ""
            }`}
          />
        </button>

        {/* CALENDAR POPUP */}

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
              className="absolute left-0 top-[calc(100%+9px)] z-[130] w-full min-w-[280px] max-w-[340px] rounded-[18px] border border-slate-300 bg-white p-4 shadow-[0_20px_55px_rgba(15,23,42,0.22)] animate-in fade-in slide-in-from-top-2 duration-200"
            >
              {/* CALENDAR HEADER */}

              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                    {monthLabel}
                  </p>

                  <p className="mt-0.5 text-[9px] font-semibold text-slate-500">
                    Select {label.toLowerCase()}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => changeMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-100 hover:text-[#2E3192]"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-slate-100 text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-100 hover:text-[#2E3192]"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>

              {/* WEEK DAYS */}

              <div className="mb-2 grid grid-cols-7 gap-1">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                  (day) => (
                    <div
                      key={day}
                      className="flex h-8 items-center justify-center text-[10px] font-bold text-slate-500"
                    >
                      {day}
                    </div>
                  )
                )}
              </div>

              {/* DATE GRID */}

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
                  const disabled = isDateDisabled(day);

                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={disabled}
                      onClick={() => selectDate(day)}
                      aria-label={`${monthLabel} ${day}`}
                      aria-pressed={selected}
                      className={`relative flex h-9 items-center justify-center rounded-lg text-[11px] font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-25 ${
                        selected
                          ? "bg-[#2E3192] text-white shadow-[0_3px_8px_rgba(46,49,146,0.3)]"
                          : currentDay
                            ? "border border-indigo-300 bg-indigo-100 text-[#2E3192] hover:bg-indigo-200"
                            : "text-slate-800 hover:bg-indigo-100 hover:text-[#2E3192]"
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

              {/* CALENDAR FOOTER */}

              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setIsOpen(false);
                  }}
                  className="rounded-lg px-2 py-1.5 text-[10px] font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-red-600"
                >
                  Clear
                </button>

                <button
                  type="button"
                  disabled={todayDisabled}
                  onClick={() => {
                    onChange(formatLocalDate(today));

                    setVisibleMonth(
                      new Date(
                        today.getFullYear(),
                        today.getMonth(),
                        1
                      )
                    );

                    setIsOpen(false);
                  }}
                  className="rounded-lg bg-indigo-100 px-3 py-1.5 text-[10px] font-bold text-[#2E3192] transition-colors hover:bg-indigo-200 disabled:cursor-not-allowed disabled:opacity-40"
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
