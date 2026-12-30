
"use client";

import { useState } from "react";

import {
  CalendarDays,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  Check,
} from "lucide-react";

import { Poppins } from "next/font/google";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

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

  const [openDropdown, setOpenDropdown] = useState<
    "month" | "year" | null
  >(null);

  const selectedMonth =
    MONTHS.find((item) => item.value === month)?.label || "Select Month";

  const handleMonthSelect = (value: number) => {
    onMonthChange(value);
    setOpenDropdown(null);
  };

  const handleYearSelect = (value: number) => {
    onYearChange(value);
    setOpenDropdown(null);
  };

  const toggleDropdown = (dropdown: "month" | "year") => {
    setOpenDropdown((previous) =>
      previous === dropdown ? null : dropdown
    );
  };

  return (
    <section
      className={`${poppins.className} w-full`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpenDropdown(null);
        }
      }}
    >
      <div className="relative z-20 w-full overflow-visible rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-indigo-100 hover:shadow-[0_10px_30px_rgba(46,49,146,0.05)] sm:p-5 lg:p-6">

        {/* BACKGROUND DECORATION */}

        <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-indigo-50/70 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-32 w-32 rounded-full bg-blue-50/60 blur-3xl" />

        {/* TOP ACCENT */}

        <div className="pointer-events-none absolute left-0 top-0 h-[3px] w-full rounded-t-2xl bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        {/* HEADER */}

        <div className="relative flex min-w-0 items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
            <SlidersHorizontal
              size={21}
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0">
            <h3 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              Performance Filters
            </h3>

            <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
              Filter employee performance by month and year.
            </p>
          </div>

        </div>

        {/* FILTERS */}

        <div className="relative mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">

          {/* MONTH */}

          <div
  className={`relative min-w-0 ${
    openDropdown === "month" ? "z-50" : "z-20"
  }`}
>

            <label
              className="mb-2 block text-xs font-semibold text-slate-600 sm:text-sm"
            >
              Month
            </label>

            {/* MONTH TRIGGER */}

            <button
              type="button"
              disabled={isLoading}
              onClick={() => toggleDropdown("month")}
              aria-haspopup="listbox"
              aria-expanded={openDropdown === "month"}
              className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-xs font-medium text-slate-700 outline-none transition-all duration-200 sm:text-sm ${
                openDropdown === "month"
                  ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                  : "border-slate-200 hover:border-slate-300"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <span className="flex min-w-0 items-center gap-2.5 truncate">
                <CalendarDays
                  size={17}
                  strokeWidth={1.8}
                  className="shrink-0 text-slate-400"
                />

                <span className="truncate">
                  {selectedMonth}
                </span>
              </span>

              <ChevronDown
                size={18}
                strokeWidth={2}
                className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                  openDropdown === "month" ? "rotate-180 text-[#2E3192]" : ""
                }`}
              />
            </button>

            {/* MONTH DROPDOWN */}

            {openDropdown === "month" && (
              <>
                <button
                  type="button"
                  aria-label="Close month dropdown"
                  onClick={() => setOpenDropdown(null)}
                  className="fixed inset-0 z-30 cursor-default"
                />

                <div
                  role="listbox"
                  aria-label="Select month"
                  className="absolute left-0 top-[calc(100%+9px)] z-40 max-h-[300px] w-full min-w-[190px] overflow-y-auto rounded-[28px] border border-slate-200 bg-white p-3 shadow-[0_18px_55px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
                >
                  {MONTHS.map((item) => {
                    const isSelected = month === item.value;

                    return (
                      <button
                        key={item.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleMonthSelect(item.value)}
                        className={`flex min-h-[54px] w-full items-center gap-3 rounded-2xl px-3 text-left text-sm font-semibold transition-colors duration-150 sm:min-h-[58px] sm:px-4 sm:text-base ${
                          isSelected
                            ? "bg-indigo-50/80 text-[#2E3192]"
                            : "text-slate-800 hover:bg-slate-50 hover:text-[#2E3192]"
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                          {isSelected && (
                            <Check
                              size={19}
                              strokeWidth={3}
                              className="text-[#2E3192]"
                            />
                          )}
                        </span>

                        <span className="min-w-0 flex-1 truncate">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

          </div>

          {/* YEAR */}

          <div
  className={`relative min-w-0 ${
    openDropdown === "year" ? "z-50" : "z-20"
  }`}
>

            <label
              className="mb-2 block text-xs font-semibold text-slate-600 sm:text-sm"
            >
              Year
            </label>

            {/* YEAR TRIGGER */}

            <button
              type="button"
              disabled={isLoading}
              onClick={() => toggleDropdown("year")}
              aria-haspopup="listbox"
              aria-expanded={openDropdown === "year"}
              className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-xs font-medium text-slate-700 outline-none transition-all duration-200 sm:text-sm ${
                openDropdown === "year"
                  ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                  : "border-slate-200 hover:border-slate-300"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <span className="flex min-w-0 items-center gap-2.5 truncate">
                <CalendarDays
                  size={17}
                  strokeWidth={1.8}
                  className="shrink-0 text-slate-400"
                />

                <span className="truncate">
                  {year}
                </span>
              </span>

              <ChevronDown
                size={18}
                strokeWidth={2}
                className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                  openDropdown === "year" ? "rotate-180 text-[#2E3192]" : ""
                }`}
              />
            </button>

            {/* YEAR DROPDOWN */}

            {openDropdown === "year" && (
              <>
                <button
                  type="button"
                  aria-label="Close year dropdown"
                  onClick={() => setOpenDropdown(null)}
                  className="fixed inset-0 z-30 cursor-default"
                />

                <div
                  role="listbox"
                  aria-label="Select year"
                  className="absolute left-0 top-[calc(100%+9px)] z-40 max-h-[300px] w-full min-w-[190px] overflow-y-auto rounded-[28px] border border-slate-200 bg-white p-3 shadow-[0_18px_55px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
                >
                  {years.map((item) => {
                    const isSelected = year === item;

                    return (
                      <button
                        key={item}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleYearSelect(item)}
                        className={`flex min-h-[54px] w-full items-center gap-3 rounded-2xl px-3 text-left text-sm font-semibold transition-colors duration-150 sm:min-h-[58px] sm:px-4 sm:text-base ${
                          isSelected
                            ? "bg-indigo-50/80 text-[#2E3192]"
                            : "text-slate-800 hover:bg-slate-50 hover:text-[#2E3192]"
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                          {isSelected && (
                            <Check
                              size={19}
                              strokeWidth={3}
                              className="text-[#2E3192]"
                            />
                          )}
                        </span>

                        <span className="min-w-0 flex-1 truncate">
                          {item}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

          </div>

          {/* ACTION BUTTONS */}

          <div className="relative z-10 flex items-center gap-2 sm:col-span-2 lg:col-span-1">

            {/* APPLY */}

            <button
              type="button"
              onClick={onApply}
              disabled={isLoading}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4145ad] px-4 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(46,49,146,0.25)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:text-sm"
            >
              <SlidersHorizontal
                size={16}
                strokeWidth={2}
                className={isLoading ? "animate-pulse" : ""}
              />

              <span>
                {isLoading ? "Applying..." : "Apply"}
              </span>
            </button>

            {/* RESET */}

            <button
              type="button"
              onClick={onReset}
              disabled={isLoading}
              title="Reset filters"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:text-sm"
            >
              <RotateCcw
                size={16}
                strokeWidth={1.9}
              />

              <span>Reset</span>
            </button>

          </div>

        </div>

      </div>
    </section>
  );
};

export default EmployeePerformanceFilters;
