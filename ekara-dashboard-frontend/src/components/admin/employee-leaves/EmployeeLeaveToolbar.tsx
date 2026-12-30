
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Search,
  RotateCcw,
  Filter,
  X,
  ChevronDown,
  Check,
} from "lucide-react";

import { Poppins } from "next/font/google";

import type {
  EmployeeLeaveStatus,
  EmployeeLeaveType,
} from "@/src/types/admin/employeeLeave.types";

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

interface EmployeeLeaveToolbarProps {
  search: string;
  status: EmployeeLeaveStatus | "ALL";
  type: EmployeeLeaveType | "ALL";

  isLoading?: boolean;

  onSearchChange: (value: string) => void;
  onStatusChange: (
    value: EmployeeLeaveStatus | "ALL"
  ) => void;
  onTypeChange: (
    value: EmployeeLeaveType | "ALL"
  ) => void;

  onRefresh: () => void;
}

/* =========================================================
   FILTER OPTIONS
========================================================= */

const STATUS_OPTIONS: {
  label: string;
  value: EmployeeLeaveStatus | "ALL";
}[] = [
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const TYPE_OPTIONS: {
  label: string;
  value: EmployeeLeaveType | "ALL";
}[] = [
  { label: "Casual Leave", value: "CASUAL" },
  { label: "Sick Leave", value: "SICK" },
  { label: "Earned Leave", value: "EARNED" },
  { label: "Unpaid Leave", value: "UNPAID" },
  { label: "Emergency Leave", value: "EMERGENCY" },
  { label: "Other", value: "OTHER" },
];

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeLeaveToolbar({
  search,
  status,
  type,
  isLoading = false,
  onSearchChange,
  onStatusChange,
  onTypeChange,
  onRefresh,
}: EmployeeLeaveToolbarProps) {

  /* =======================================================
     STATE
  ======================================================= */

  const [openDropdown, setOpenDropdown] = useState<
    "status" | "type" | null
  >(null);

  const toolbarRef = useRef<HTMLDivElement>(null);

  /* =======================================================
     ACTIVE FILTER CHECK
  ======================================================= */

  const hasActiveFilters =
    search.trim() !== "" ||
    status !== "ALL" ||
    type !== "ALL";

  /* =======================================================
     CLEAR FILTERS
  ======================================================= */

  const clearFilters = () => {
    setOpenDropdown(null);
    onSearchChange("");
    onStatusChange("ALL");
    onTypeChange("ALL");
  };

  /* =======================================================
     OUTSIDE CLICK
  ======================================================= */

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        toolbarRef.current &&
        !toolbarRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <aside
      ref={toolbarRef}
      className={`
        ${poppins.className}
        relative z-20 w-full
        overflow-visible
        rounded-2xl
        border border-slate-200/80
        bg-white
        shadow-[0_8px_30px_rgba(15,23,42,0.045)]
      `}
    >
      {/* =====================================================
          TOP ACCENT
      ===================================================== */}

      <div className="
        h-[3px] w-full rounded-t-2xl
        bg-gradient-to-r
        from-[#2E3192] via-indigo-400 to-blue-300
      " />

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="
        flex flex-col gap-3
        border-b border-slate-100
        px-4 py-3.5
        sm:flex-row sm:items-center sm:justify-between
        sm:px-5
      ">

        <div className="flex min-w-0 items-center gap-3">

          <div className="
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-xl
            border border-indigo-100
            bg-gradient-to-br from-indigo-50 to-blue-50
            text-[#2E3192]
            shadow-sm
          ">
            <Filter size={18} strokeWidth={1.8} />
          </div>

          <div className="min-w-0">

            <h3 className="
              text-xs font-bold
              tracking-tight text-slate-900
              sm:text-sm
            ">
              Filter Leave Requests
            </h3>

            <p className="
              mt-0.5 text-[9px]
              leading-relaxed text-slate-400
              sm:text-[10px]
            ">
              Search and filter employee leave applications.
            </p>

            {hasActiveFilters && (
              <div className="mt-1.5 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />

                <p className="
                  text-[9px] font-semibold
                  text-[#2E3192]
                ">
                  Active filters applied
                </p>
              </div>
            )}

          </div>

        </div>

        {/* HEADER ACTIONS */}

        <div className="flex shrink-0 items-center gap-2">

          {/* RESET FILTERS */}

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className="
              inline-flex h-9
              items-center justify-center gap-2
              rounded-xl
              border border-slate-200
              bg-white px-3
              text-[10px] font-semibold
              text-slate-500
              shadow-sm
              transition-all duration-200
              hover:border-red-200
              hover:bg-red-50
              hover:text-red-500
              active:scale-95
              disabled:cursor-not-allowed
              disabled:opacity-40
              sm:text-xs
            "
          >
            <X size={14} strokeWidth={1.8} />
            Reset Filters
          </button>

          {/* REFRESH */}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="
              inline-flex h-9
              items-center justify-center gap-2
              rounded-xl
              border border-indigo-100
              bg-indigo-50
              px-3
              text-[10px] font-semibold
              text-[#2E3192]
              transition-all duration-200
              hover:border-indigo-200
              hover:bg-indigo-100
              active:scale-95
              disabled:cursor-not-allowed
              disabled:opacity-50
              sm:text-xs
            "
          >
            <RotateCcw
              size={14}
              strokeWidth={1.8}
              className={isLoading ? "animate-spin" : ""}
            />

            Refresh
          </button>

        </div>

      </div>

      {/* =====================================================
          FILTER BODY
      ===================================================== */}

      <div className="px-4 py-4 sm:px-5">

        <div className="mb-3 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2E3192]" />

          <h4 className="
            text-[10px] font-bold
            uppercase tracking-wider
            text-slate-700
          ">
            Filter Options
          </h4>
        </div>

        <div className="
          grid grid-cols-1 gap-3
          sm:grid-cols-2
          xl:grid-cols-[minmax(220px,1.5fr)_minmax(170px,1fr)_minmax(170px,1fr)]
          sm:gap-4
        ">

          {/* SEARCH */}

          <div className="min-w-0">

            <label className="
              mb-1.5 block
              text-[10px] font-semibold
              text-slate-600
            ">
              Search
            </label>

            <div className="relative">

              <Search
                size={16}
                strokeWidth={1.8}
                className="
                  absolute left-3.5 top-1/2
                  -translate-y-1/2
                  text-slate-400
                "
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  onSearchChange(event.target.value)
                }
                placeholder="Search employee or reason..."
                className="
                  h-11 w-full
                  rounded-xl
                  border border-slate-200
                  bg-slate-50/50
                  pl-10 pr-10
                  text-[11px] font-medium
                  text-slate-700
                  outline-none
                  transition-all duration-200
                  placeholder:text-slate-400
                  focus:border-[#2E3192]
                  focus:bg-white
                  focus:ring-[3px]
                  focus:ring-[#2E3192]/10
                  sm:text-xs
                "
              />

              {search && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2
                    flex h-6 w-6
                    items-center justify-center
                    rounded-md
                    text-slate-400
                    transition
                    hover:bg-slate-200
                    hover:text-slate-700
                  "
                >
                  <X size={14} />
                </button>
              )}

            </div>

          </div>

          {/* STATUS FILTER */}

          <CustomFilterSelect
            label="Status"
            placeholder="All Statuses"
            value={status}
            options={STATUS_OPTIONS}
            isOpen={openDropdown === "status"}
            onToggle={() =>
              setOpenDropdown((previous) =>
                previous === "status" ? null : "status"
              )
            }
            onChange={(value) =>
              onStatusChange(value as EmployeeLeaveStatus | "ALL")
            }
          />

          {/* TYPE FILTER */}

          <CustomFilterSelect
            label="Leave Type"
            placeholder="All Leave Types"
            value={type}
            options={TYPE_OPTIONS}
            isOpen={openDropdown === "type"}
            onToggle={() =>
              setOpenDropdown((previous) =>
                previous === "type" ? null : "type"
              )
            }
            onChange={(value) =>
              onTypeChange(value as EmployeeLeaveType | "ALL")
            }
          />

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
  onChange: (value: string) => void;
}

function CustomFilterSelect({
  label,
  value,
  placeholder,
  options,
  isOpen,
  onToggle,
  onChange,
}: CustomFilterSelectProps) {

  const selectedOption = options.find(
    (option) => option.value === value
  );

  return (
    <div className="relative min-w-0">

      {/* LABEL */}

      <label className="
        block text-[10px]
        font-semibold text-slate-600
      ">
        {label}
      </label>

      <div className="relative mt-1.5">

        {/* DROPDOWN TRIGGER */}

        <button
          type="button"
          onClick={onToggle}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`
            flex h-11 w-full
            items-center justify-between gap-3
            rounded-xl border
            px-3.5
            text-left text-[11px]
            font-semibold
            outline-none
            transition-all duration-200
            sm:text-xs
            ${
              isOpen
                ? "border-[#2E3192] bg-white ring-[3px] ring-[#2E3192]/10"
                : "border-slate-200 bg-slate-50/50 hover:border-indigo-200"
            }
          `}
        >

          <span className={`
            min-w-0 flex-1 truncate
            ${selectedOption ? "text-slate-700" : "text-slate-400"}
          `}>
            {selectedOption?.label || placeholder}
          </span>

          <ChevronDown
            size={17}
            strokeWidth={1.8}
            className={`
              shrink-0 text-slate-400
              transition-all duration-200
              ${isOpen ? "rotate-180 text-[#2E3192]" : ""}
            `}
          />

        </button>

        {/* DROPDOWN OPTIONS */}

        {isOpen && (
          <div
            role="listbox"
            aria-label={`${label} options`}
            className="
              absolute left-0 top-[calc(100%+9px)]
              z-[110]
              max-h-[260px] w-full min-w-[200px]
              overflow-y-auto
              rounded-[18px]
              border border-slate-200/90
              bg-white p-2
              shadow-[0_18px_45px_rgba(15,23,42,0.15)]
              ring-1 ring-black/[0.02]
              animate-in fade-in slide-in-from-top-2 duration-200
            "
          >

            {/* ALL OPTION */}

            <button
              type="button"
              role="option"
              aria-selected={value === "ALL"}
              onClick={() => onChange("ALL")}
              className={`
                flex min-h-[44px] w-full
                items-center gap-3
                rounded-xl px-3.5
                text-left text-[11px]
                font-semibold transition-all duration-150
                sm:text-xs
                ${
                  value === "ALL"
                    ? "bg-indigo-50/80 text-[#2E3192]"
                    : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
                }
              `}
            >

              <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                {value === "ALL" && (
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
                  onClick={() => onChange(option.value)}
                  className={`
                    flex min-h-[44px] w-full
                    items-center gap-3
                    rounded-xl px-3.5
                    text-left text-[11px]
                    font-semibold transition-all duration-150
                    sm:text-xs
                    ${
                      isSelected
                        ? "bg-indigo-50/80 text-[#2E3192]"
                        : "text-slate-700 hover:bg-slate-50 hover:text-[#2E3192]"
                    }
                  `}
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
        )}

      </div>

    </div>
  );
}
