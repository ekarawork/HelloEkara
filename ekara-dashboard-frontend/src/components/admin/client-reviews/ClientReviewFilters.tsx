"use client";

import {
  Search,
  CalendarDays,
  Filter,
  RotateCcw,
  ChevronDown,
} from "lucide-react";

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
   MAIN COMPONENT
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

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
      {/* Header */}
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[#2E3192]">
            <Filter size={16} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-800">
              Review Filters
            </h3>

            <p className="text-xs text-gray-400">
              Search and filter client monthly reviews
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!onReset}
          className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-gray-500 transition-colors hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RotateCcw size={13} />
          Reset Filters
        </button>
      </div>

      {/* Filter Fields */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {/* Search */}
        <div>
          <label
            htmlFor="client-review-search"
            className="mb-1.5 block text-xs font-semibold text-gray-600"
          >
            Search Client
          </label>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="client-review-search"
              type="text"
              value={search}
              onChange={(event) =>
                onSearchChange?.(event.target.value)
              }
              placeholder="Client name, email or company..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 outline-none transition-all placeholder:text-gray-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
            />
          </div>
        </div>

        {/* Review Month */}
        <div>
          <label
            htmlFor="client-review-month"
            className="mb-1.5 block text-xs font-semibold text-gray-600"
          >
            Review Month
          </label>

          <div className="relative">
            <CalendarDays
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="client-review-month"
              type="month"
              value={reviewMonth}
              onChange={(event) =>
                onMonthChange?.(event.target.value)
              }
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 outline-none transition-all focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
            />
          </div>
        </div>

        {/* Rating */}
        <div>
          <label
            htmlFor="client-review-rating"
            className="mb-1.5 block text-xs font-semibold text-gray-600"
          >
            Client Rating
          </label>

          <div className="relative">
            <select
              id="client-review-rating"
              value={rating}
              onChange={(event) =>
                onRatingChange?.(
                  event.target.value as ClientReviewFilterRating
                )
              }
              className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 pr-9 text-sm text-gray-700 outline-none transition-all focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10"
            >
              {ratings.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
}