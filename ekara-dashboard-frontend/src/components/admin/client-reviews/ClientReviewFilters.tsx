
"use client";

import { useState } from "react";

import { Poppins } from "next/font/google";

import {
  Search,
  CalendarDays,
  Filter,
  RotateCcw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Star,
} from "lucide-react";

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

export type ClientReviewFilterRating =
  | "ALL"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10";

interface ClientReviewFiltersProps {
  search?: string;
  reviewMonth?: string;
  rating?: ClientReviewFilterRating;

  onSearchChange?: (value: string) => void;
  onMonthChange?: (value: string) => void;
  onRatingChange?: (value: ClientReviewFilterRating) => void;
  onReset?: () => void;
}

/* =========================================================
   RATING OPTIONS
========================================================= */

const ratings: {
  label: string;
  value: ClientReviewFilterRating;
}[] = [
  { label: "All Ratings", value: "ALL" },
  { label: "1 Star", value: "1" },
  { label: "2 Stars", value: "2" },
  { label: "3 Stars", value: "3" },
  { label: "4 Stars", value: "4" },
  { label: "5 Stars", value: "5" },
  { label: "6 Stars", value: "6" },
  { label: "7 Stars", value: "7" },
  { label: "8 Stars", value: "8" },
  { label: "9 Stars", value: "9" },
  { label: "10 Stars", value: "10" },
];

/* =========================================================
   MONTH OPTIONS
========================================================= */

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/* =========================================================
   COMPONENT
========================================================= */

export default function ClientReviewFilters({
  search = "",
  reviewMonth = "",
  rating = "ALL",
  onSearchChange,
  onMonthChange,
  onRatingChange,
  onReset,
}: ClientReviewFiltersProps) {
  const [openMonthDropdown, setOpenMonthDropdown] = useState(false);
  const [openRatingDropdown, setOpenRatingDropdown] = useState(false);

  const currentYear = new Date().getFullYear();

  const selectedYear = reviewMonth
    ? Number(reviewMonth.split("-")[0])
    : null;

  const selectedMonth = reviewMonth
    ? Number(reviewMonth.split("-")[1]) - 1
    : null;

  const [monthPickerYear, setMonthPickerYear] = useState(
    selectedYear || currentYear
  );

  /* =====================================================
     SELECTED LABELS
  ===================================================== */

  const selectedMonthLabel =
    selectedYear !== null &&
    selectedMonth !== null &&
    selectedMonth >= 0 &&
    selectedMonth <= 11
      ? `${months[selectedMonth]} ${selectedYear}`
      : "Select Month";

  const selectedRatingLabel =
    ratings.find((item) => item.value === rating)?.label ||
    "All Ratings";

  /* =====================================================
     DROPDOWN HANDLERS
  ===================================================== */

  const handleMonthDropdown = () => {
    if (!openMonthDropdown) {
      setMonthPickerYear(selectedYear || currentYear);
      setOpenRatingDropdown(false);
    }

    setOpenMonthDropdown((previous) => !previous);
  };

  const handleRatingDropdown = () => {
    setOpenRatingDropdown((previous) => !previous);
    setOpenMonthDropdown(false);
  };

  const handleMonthSelect = (monthIndex: number) => {
    const formattedMonth = `${monthPickerYear}-${String(
      monthIndex + 1
    ).padStart(2, "0")}`;

    onMonthChange?.(formattedMonth);
    setOpenMonthDropdown(false);
  };

  const handleRatingSelect = (
    value: ClientReviewFilterRating
  ) => {
    onRatingChange?.(value);
    setOpenRatingDropdown(false);
  };

  /* =====================================================
     COMPONENT
  ===================================================== */

  return (
    <section
      className={`${poppins.className} w-full`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpenMonthDropdown(false);
          setOpenRatingDropdown(false);
        }
      }}
    >
      <div className="relative w-full overflow-visible rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] transition-all duration-300 hover:border-indigo-100 hover:shadow-[0_10px_30px_rgba(46,49,146,0.05)] sm:p-5 lg:p-6">

        {/* =====================================================
            BACKGROUND DECORATION
        ===================================================== */}

        <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-indigo-50/70 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-32 w-32 rounded-full bg-blue-50/60 blur-3xl" />

        {/* TOP ACCENT */}

        <div className="pointer-events-none absolute left-0 top-0 h-[3px] w-full rounded-t-2xl bg-gradient-to-r from-[#2E3192] via-indigo-400 to-blue-300" />

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          {/* TITLE */}

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
              <Filter
                size={21}
                strokeWidth={1.8}
              />
            </div>

            <div className="min-w-0">

              <h3 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Review Filters
              </h3>

              <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:text-xs">
                Search and filter client monthly reviews.
              </p>

            </div>

          </div>

          {/* RESET FILTERS */}

          <button
            type="button"
            onClick={onReset}
            disabled={!onReset}
            className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-[#2E3192] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <RotateCcw
              size={14}
              strokeWidth={1.9}
            />

            Reset Filters
          </button>

        </div>

        {/* =====================================================
            SEARCH + FILTERS
        ===================================================== */}

        <div className="relative mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 md:grid-cols-2 xl:grid-cols-3">

          {/* =====================================================
              SEARCH CLIENT
          ===================================================== */}

          <div className="relative min-w-0">

            <label
              htmlFor="client-review-search"
              className="mb-2 block text-xs font-semibold text-slate-600 sm:text-sm"
            >
              Search Client
            </label>

            <div className="relative">

              <Search
                size={17}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="client-review-search"
                type="text"
                value={search}
                onChange={(event) =>
                  onSearchChange?.(event.target.value)
                }
                placeholder="Client name, email or company..."
                autoComplete="off"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3.5 text-xs font-medium text-slate-700 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-[#2E3192] focus:bg-white focus:ring-[3px] focus:ring-[#2E3192]/10 sm:text-sm"
              />

            </div>

          </div>

          {/* =====================================================
              REVIEW MONTH CUSTOM DROPDOWN
          ===================================================== */}

          <div
            className={`relative min-w-0 ${
              openMonthDropdown ? "z-50" : "z-20"
            }`}
          >

            <label className="mb-2 block text-xs font-semibold text-slate-600 sm:text-sm">
              Review Month
            </label>

            {/* DROPDOWN TRIGGER */}

            <button
              type="button"
              onClick={handleMonthDropdown}
              aria-haspopup="dialog"
              aria-expanded={openMonthDropdown}
              className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-xs font-medium text-slate-700 outline-none transition-all duration-200 sm:text-sm ${
                openMonthDropdown
                  ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >

              <span className="flex min-w-0 items-center gap-2.5 truncate">

                <CalendarDays
                  size={17}
                  strokeWidth={1.8}
                  className="shrink-0 text-slate-400"
                />

                <span className={`truncate ${
                  reviewMonth ? "text-slate-700" : "text-slate-400"
                }`}>
                  {selectedMonthLabel}
                </span>

              </span>

              <ChevronDown
                size={18}
                strokeWidth={2}
                className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                  openMonthDropdown
                    ? "rotate-180 text-[#2E3192]"
                    : ""
                }`}
              />

            </button>

            {/* MONTH PICKER POPUP */}

            {openMonthDropdown && (
              <>

                <button
                  type="button"
                  aria-label="Close month picker"
                  onClick={() => setOpenMonthDropdown(false)}
                  className="fixed inset-0 z-30 cursor-default"
                />

                <div
                  role="dialog"
                  aria-label="Select review month"
                  className="absolute left-0 top-[calc(100%+9px)] z-40 w-full min-w-[250px] rounded-[22px] border border-slate-200 bg-white p-4 shadow-[0_18px_55px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
                >

                  {/* MONTH PICKER HEADER */}

                  <div className="mb-4 flex items-center justify-between">

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Select Month
                      </p>

                      <h4 className="mt-0.5 text-base font-bold text-slate-800">
                        {monthPickerYear}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1.5">

                      <button
                        type="button"
                        aria-label="Previous year"
                        onClick={() =>
                          setMonthPickerYear((year) => year - 1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95"
                      >
                        <ChevronLeft size={17} />
                      </button>

                      <button
                        type="button"
                        aria-label="Next year"
                        onClick={() =>
                          setMonthPickerYear((year) => year + 1)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95"
                      >
                        <ChevronRight size={17} />
                      </button>

                    </div>

                  </div>

                  {/* MONTH OPTIONS */}

                  <div className="grid grid-cols-3 gap-2">

                    {months.map((month, index) => {
                      const isSelected =
                        selectedYear === monthPickerYear &&
                        selectedMonth === index;

                      return (
                        <button
                          key={month}
                          type="button"
                          onClick={() => handleMonthSelect(index)}
                          className={`relative flex min-h-[42px] items-center justify-center rounded-xl px-1.5 text-[11px] font-semibold transition-all duration-150 sm:text-xs ${
                            isSelected
                              ? "bg-[#2E3192] text-white shadow-[0_4px_12px_rgba(46,49,146,0.2)]"
                              : "border border-slate-100 bg-slate-50/70 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                          }`}
                        >
                          {month.slice(0, 3)}

                          {isSelected && (
                            <Check
                              size={12}
                              strokeWidth={2.8}
                              className="absolute right-1 top-1"
                            />
                          )}

                        </button>
                      );
                    })}

                  </div>

                  {/* CURRENT YEAR SHORTCUT */}

                  <button
                    type="button"
                    onClick={() => setMonthPickerYear(currentYear)}
                    className="mt-4 w-full rounded-lg border border-slate-100 py-2 text-[11px] font-semibold text-[#2E3192] transition-colors hover:bg-indigo-50"
                  >
                    Go to current year
                  </button>

                </div>

              </>
            )}

          </div>

          {/* =====================================================
              CLIENT RATING CUSTOM DROPDOWN
          ===================================================== */}

          <div
            className={`relative min-w-0 ${
              openRatingDropdown ? "z-50" : "z-20"
            }`}
          >

            <label className="mb-2 block text-xs font-semibold text-slate-600 sm:text-sm">
              Client Rating
            </label>

            {/* DROPDOWN TRIGGER */}

            <button
              type="button"
              onClick={handleRatingDropdown}
              aria-haspopup="listbox"
              aria-expanded={openRatingDropdown}
              className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-slate-50/50 px-3.5 text-left text-xs font-medium text-slate-700 outline-none transition-all duration-200 sm:text-sm ${
                openRatingDropdown
                  ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >

              <span className="flex min-w-0 items-center gap-2.5 truncate">

                <Star
                  size={17}
                  strokeWidth={1.8}
                  className="shrink-0 text-slate-400"
                />

                <span className="truncate">
                  {selectedRatingLabel}
                </span>

              </span>

              <ChevronDown
                size={18}
                strokeWidth={2}
                className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                  openRatingDropdown
                    ? "rotate-180 text-[#2E3192]"
                    : ""
                }`}
              />

            </button>

            {/* DROPDOWN OPTIONS */}

            {openRatingDropdown && (
              <>

                <button
                  type="button"
                  aria-label="Close rating dropdown"
                  onClick={() => setOpenRatingDropdown(false)}
                  className="fixed inset-0 z-30 cursor-default"
                />

                <div
                  role="listbox"
                  aria-label="Select client rating"
                  className="absolute left-0 top-[calc(100%+9px)] z-40 max-h-[280px] w-full min-w-[190px] overflow-y-auto rounded-[22px] border border-slate-200 bg-white p-2.5 shadow-[0_18px_55px_rgba(15,23,42,0.16)] ring-1 ring-black/[0.02] animate-in fade-in slide-in-from-top-2 duration-200"
                >

                  {ratings.map((item) => {
                    const isSelected = rating === item.value;

                    return (
                      <button
                        key={item.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() =>
                          handleRatingSelect(item.value)
                        }
                        className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                          isSelected
                            ? "bg-indigo-50/80 text-[#2E3192]"
                            : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
                        }`}
                      >

                        <span className="flex h-5 w-5 shrink-0 items-center justify-center">

                          {isSelected && (
                            <Check
                              size={18}
                              strokeWidth={2.8}
                              className="text-[#2E3192]"
                            />
                          )}

                        </span>

                        <span className="flex-1">
                          {item.label}
                        </span>

                        {item.value !== "ALL" && (
                          <Star
                            size={13}
                            className={
                              isSelected
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }
                          />
                        )}

                      </button>
                    );
                  })}

                </div>

              </>
            )}

          </div>

        </div>

      </div>
    </section>
  );
}
