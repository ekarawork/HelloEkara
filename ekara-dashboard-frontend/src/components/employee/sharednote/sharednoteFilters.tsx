
"use client";

import { useState } from "react";
import { Poppins } from "next/font/google";

import {
  RotateCcw,
  SlidersHorizontal,
  Search,
  X,
  ChevronDown,
  Check,
  Flag,
  StickyNote,
  Users,
} from "lucide-react";

import type {
  SharedNotePriority,
} from "@/src/types/common/sharedNote.types";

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

interface SharedNoteFiltersProps {
  search: string;
  priority: SharedNotePriority | "ALL";
  onSearchChange: (value: string) => void;
  onPriorityChange: (
    value: SharedNotePriority | "ALL"
  ) => void;
  onReset: () => void;
}

interface DropdownOption {
  label: string;
  value: string;
}

type DropdownType = "priority" | null;

/* =========================================================
   OPTIONS
========================================================= */

const PRIORITY_OPTIONS: DropdownOption[] = [
  { label: "All Priorities", value: "ALL" },
  { label: "High Priority", value: "HIGH" },
  { label: "Medium Priority", value: "MEDIUM" },
  { label: "Low Priority", value: "LOW" },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function SharedNoteFilters({
  search,
  priority,
  onSearchChange,
  onPriorityChange,
  onReset,
}: SharedNoteFiltersProps) {

  const [openDropdown, setOpenDropdown] =
    useState<DropdownType>(null);

  /* =======================================================
     ACTIVE FILTERS
  ======================================================= */

  const hasActiveFilters =
    search.trim() !== "" || priority !== "ALL";


  /* =======================================================
     RESET
  ======================================================= */

  const handleReset = () => {
    onReset();
    setOpenDropdown(null);
  };


  /* =======================================================
     SELECTED PRIORITY
  ======================================================= */

  const selectedPriority =
    PRIORITY_OPTIONS.find(
      (option) => option.value === priority
    )?.label ?? "All Priorities";


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full min-w-0`}>

      <div
        className="
          relative overflow-visible
          rounded-2xl border border-slate-200
          bg-white p-4
          shadow-[0_4px_20px_rgba(15,23,42,0.035)]
          transition-all duration-300
          hover:border-indigo-100
          hover:shadow-[0_10px_30px_rgba(15,23,42,0.05)]
          sm:p-5 lg:p-6
        "
      >

        {/* =================================================
            TOP ACCENT
        ================================================= */}

        <div className="absolute left-0 top-0 h-[3px] w-full rounded-t-2xl bg-gradient-to-r from-[#2E3192] via-indigo-400 to-indigo-100" />


        {/* =================================================
            HEADER
        ================================================= */}

        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">

              <SlidersHorizontal
                size={19}
                strokeWidth={1.8}
              />

            </div>

            <div className="min-w-0">

              <h3 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                Filter Notes
              </h3>

              <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                Search and filter shared notes by priority.
              </p>

            </div>

          </div>

          {hasActiveFilters && (

            <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[10px] font-semibold text-[#2E3192] sm:text-xs">

              <span className="h-1.5 w-1.5 rounded-full bg-[#2E3192]" />

              Filters Active

            </span>

          )}

        </div>


        {/* =================================================
            SEARCH
        ================================================= */}

        <div className="relative mt-5 border-t border-slate-100 pt-5">

          <div className="group/search relative min-w-0">

            <label
              htmlFor="employee-shared-note-search"
              className="mb-1.5 block text-[11px] font-semibold text-slate-600"
            >
              Search Notes
            </label>

            <Search
              size={16}
              strokeWidth={1.8}
              className="
                pointer-events-none absolute left-3.5
                top-[42px] -translate-y-1/2
                text-slate-400 transition-colors
                group-focus-within/search:text-[#2E3192]
              "
            />

            <input
              id="employee-shared-note-search"
              type="text"
              value={search}
              placeholder="Search by note title or description..."
              autoComplete="off"
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              className="
                h-11 w-full rounded-xl
                border border-slate-200
                bg-slate-50/50 pl-10 pr-10
                text-xs font-medium text-slate-700
                outline-none transition-all
                placeholder:text-slate-400
                hover:border-indigo-200
                focus:border-indigo-300
                focus:bg-white
                focus:ring-[3px] focus:ring-indigo-100
                sm:text-sm
              "
            />

            {search && (

              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="
                  absolute right-3 top-[42px]
                  -translate-y-1/2
                  text-slate-400 transition
                  hover:text-[#2E3192]
                "
              >

                <X size={15} />

              </button>

            )}

          </div>

        </div>


        {/* =================================================
            PRIORITY FILTER
        ================================================= */}

        <div className="relative mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">

          <FilterDropdown
            label="Priority"
            icon={Flag}
            value={priority}
            selectedLabel={selectedPriority}
            options={PRIORITY_OPTIONS}
            isOpen={openDropdown === "priority"}
            onToggle={() =>
              setOpenDropdown((previous) =>
                previous === "priority"
                  ? null
                  : "priority"
              )
            }
            onClose={() => setOpenDropdown(null)}
            onSelect={(value) => {

              onPriorityChange(
                value as SharedNotePriority | "ALL"
              );

              setOpenDropdown(null);

            }}
          />

          {/* SHARED NOTES INFORMATION */}

          <div className="flex min-w-0 items-end">

            <div className="flex h-11 w-full items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/40 px-3.5">

              <StickyNote
                size={16}
                strokeWidth={1.8}
                className="shrink-0 text-[#2E3192]"
              />

              <span className="truncate text-[11px] font-medium text-slate-600 sm:text-xs">
                Shared notes across Admin & Employees
              </span>

            </div>

          </div>

        </div>


        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="relative mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400 sm:text-xs">

            <Users
              size={14}
              strokeWidth={1.8}
            />

            <span>
              Filter shared notes using the options above
            </span>

          </div>

          {hasActiveFilters && (

            <button
              type="button"
              onClick={handleReset}
              className="
                inline-flex h-9 items-center
                justify-center gap-2 rounded-xl
                border border-indigo-100 bg-white
                px-4 text-[11px] font-semibold
                text-[#2E3192] transition
                hover:border-indigo-200
                hover:bg-indigo-50
                active:scale-95
              "
            >

              <RotateCcw
                size={14}
                strokeWidth={1.9}
              />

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

        <Icon
          size={13}
          strokeWidth={1.9}
        />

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
              ? "border-indigo-300 bg-white ring-[3px] ring-indigo-100"
              : "border-slate-200 hover:border-indigo-200"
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
            ${isOpen ? "rotate-180 text-[#2E3192]" : ""}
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

              const isSelected =
                option.value === value;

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
                        ? "bg-indigo-50 text-[#2E3192]"
                        : "text-slate-600 hover:bg-slate-50"
                    }
                  `}
                >

                  <span className="flex h-5 w-5 shrink-0 items-center justify-center">

                    {isSelected && (

                      <Check
                        size={16}
                        strokeWidth={2.5}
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

  );
}
