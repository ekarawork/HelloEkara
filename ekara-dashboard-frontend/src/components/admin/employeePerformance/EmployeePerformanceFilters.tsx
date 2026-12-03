
"use client";

import {
  CalendarDays,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

/* =========================================================
   PROPS
========================================================= */

interface EmployeePerformanceFiltersProps {
  month: number;
  year: number;

  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;

  onApply: () => void;
  onReset: () => void;

  isLoading?: boolean;
}

/* =========================================================
   CONSTANTS
========================================================= */

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

/* =========================================================
   COMPONENT
========================================================= */

const EmployeePerformanceFilters = ({
  month,
  year,
  onMonthChange,
  onYearChange,
  onApply,
  onReset,
  isLoading = false,
}: EmployeePerformanceFiltersProps) => {
  const currentYear = new Date().getFullYear();

  const years = Array.from(
    { length: 6 },
    (_, index) => currentYear - index
  );

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      {/* ================= HEADER ================= */}

      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2E3192]/10">
          <SlidersHorizontal
            size={18}
            className="text-[#2E3192]"
          />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-800">
            Performance Filters
          </h3>

          <p className="text-xs text-gray-500">
            Filter employee performance by month and year
          </p>
        </div>
      </div>

      {/* ================= FILTERS ================= */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
        {/* MONTH */}

        <div>
          <label
            htmlFor="performance-month"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Month
          </label>

          <div className="relative">
            <CalendarDays
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <select
              id="performance-month"
              value={month}
              onChange={(event) =>
                onMonthChange(Number(event.target.value))
              }
              disabled={isLoading}
              className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm text-gray-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60"
            >
              {MONTHS.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* YEAR */}

        <div>
          <label
            htmlFor="performance-year"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Year
          </label>

          <select
            id="performance-year"
            value={year}
            onChange={(event) =>
              onYearChange(Number(event.target.value))
            }
            disabled={isLoading}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60"
          >
            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* ACTION BUTTONS */}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onApply}
            disabled={isLoading}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 text-sm font-medium text-white transition hover:bg-[#252879] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
          >
            <SlidersHorizontal size={16} />

            {isLoading ? "Applying..." : "Apply"}
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={isLoading}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeePerformanceFilters;
