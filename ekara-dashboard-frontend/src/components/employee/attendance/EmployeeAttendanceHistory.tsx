
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Poppins } from "next/font/google";

import {
  Search,
  CalendarDays,
  Clock3,
  LogIn,
  LogOut,
  ChevronLeft,
  ChevronRight,
  History,
  Filter,
  X,
  LoaderCircle,
  FileClock,
  Check,
  ChevronDown,
} from "lucide-react";

import type {
  EmployeeAttendanceHistoryRow,
  EmployeeAttendanceStatus,
} from "@/src/types/employee/attendance.types";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface EmployeeAttendanceHistoryProps {
  records?: EmployeeAttendanceHistoryRow[];
  isLoading?: boolean;
}

/* =========================================================
   STATUS CONFIG
========================================================= */

const statusConfig: Record<
  EmployeeAttendanceStatus,
  {
    label: string;
    className: string;
    dotColor: string;
  }
> = {
  WORKING: {
    label: "Working",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dotColor: "bg-blue-500",
  },

  COMPLETED: {
    label: "Present",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotColor: "bg-emerald-500",
  },

  LEAVE: {
    label: "On Leave",
    className: "bg-violet-50 text-violet-700 border-violet-200",
    dotColor: "bg-violet-500",
  },

  HALF_DAY_LEAVE: {
    label: "Half Day Leave",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dotColor: "bg-amber-500",
  },

  PARTIAL_LEAVE: {
    label: "Hourly Leave",
    className: "bg-orange-50 text-orange-700 border-orange-200",
    dotColor: "bg-orange-500",
  },

  WEEKLY_OFF: {
    label: "Weekly Off",
    className: "bg-slate-100 text-slate-600 border-slate-200",
    dotColor: "bg-slate-400",
  },

  ABSENT: {
    label: "Absent",
    className: "bg-rose-50 text-rose-700 border-rose-200",
    dotColor: "bg-rose-500",
  },
};

/* =========================================================
   HELPERS
========================================================= */

const formatDate = (dateString: string) => {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(
    "en-IN",
    {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};

const formatDay = (dateString: string) => {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(
    "en-IN",
    {
      timeZone: "Asia/Kolkata",
      weekday: "short",
    }
  );
};

const formatTime = (value?: string | null) => {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatWorkingTime = (seconds = 0) => {
  const safeSeconds = Math.max(0, seconds);

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);

  return `${String(hours).padStart(2, "0")}h ${String(
    minutes
  ).padStart(2, "0")}m`;
};

const formatLeaveType = (value: string) => {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

/* =========================================================
   COMPONENT
========================================================= */

export default function EmployeeAttendanceHistory({
  records = [],
  isLoading = false,
}: EmployeeAttendanceHistoryProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

const statusDropdownRef = useRef<HTMLDivElement>(null);

const statusOptions = [
  { value: "ALL", label: "All Attendance Status" },
  { value: "WORKING", label: "Working" },
  { value: "COMPLETED", label: "Present" },
  { value: "LEAVE", label: "On Leave" },
  { value: "HALF_DAY_LEAVE", label: "Half Day Leave" },
  { value: "PARTIAL_LEAVE", label: "Hourly Leave" },
  { value: "WEEKLY_OFF", label: "Weekly Off" },
  { value: "ABSENT", label: "Absent" },
];

const selectedStatusLabel =
  statusOptions.find((option) => option.value === statusFilter)?.label ??
  "All Attendance Status";

useEffect(() => {
  const handleOutsideClick = (event: MouseEvent) => {
    if (
      statusDropdownRef.current &&
      !statusDropdownRef.current.contains(event.target as Node)
    ) {
      setStatusDropdownOpen(false);
    }
  };

  const handleEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setStatusDropdownOpen(false);
    }
  };

  document.addEventListener("mousedown", handleOutsideClick);
  document.addEventListener("keydown", handleEscape);

  return () => {
    document.removeEventListener("mousedown", handleOutsideClick);
    document.removeEventListener("keydown", handleEscape);
  };
}, []);

  /* =======================================================
     FILTER RECORDS
  ======================================================= */

  const filteredRecords = useMemo(() => {
    return records
      .filter((record) => {
        const formattedDate = formatDate(record.attendance_date);

        const matchesSearch =
          record.attendance_date
            .toLowerCase()
            .includes(search.toLowerCase()) ||
          formattedDate.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
          statusFilter === "ALL" ||
          record.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) =>
        b.attendance_date.localeCompare(a.attendance_date)
      );
  }, [records, search, statusFilter]);

  const totalPages = Math.ceil(
    filteredRecords.length / itemsPerPage
  );

  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  /* =======================================================
     HANDLERS
  ======================================================= */

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

const handleStatusFilter = (value: string) => {
  setStatusFilter(value);
  setCurrentPage(1);
  setStatusDropdownOpen(false);
};

  /* =======================================================
     UI
  ======================================================= */

  return (
    <section
      className={`${poppins.className} w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]`}
    >
      {/* HEADER */}

      <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192] shadow-sm">
            <History size={20} strokeWidth={2} />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-bold tracking-tight text-slate-800 sm:text-base">
              Attendance History
            </h2>

            <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
              View your attendance, leaves and weekly offs.
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <FileClock size={14} className="text-[#2E3192]" />

          <span className="text-[10px] font-semibold text-slate-600">
            {isLoading
              ? "Loading..."
              : `${filteredRecords.length} Records`}
          </span>
        </div>
      </div>

      {/* FILTERS */}

      <div className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50/40 p-4 sm:grid-cols-2 sm:p-5">
        {/* SEARCH */}

        <div className="group relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#2E3192]"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search attendance date..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-[11px] font-medium text-slate-700 shadow-sm outline-none transition-all duration-200 placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-[#2E3192] focus:ring-4 focus:ring-[#2E3192]/[0.07]"
          />

          {search && (
            <button
              type="button"
              onClick={() => handleSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={14} />
            </button>
          )}
        </div>

{/* STATUS FILTER */}

<div ref={statusDropdownRef} className="relative">
  {/* DROPDOWN TRIGGER */}

  <button
    type="button"
    onClick={() => setStatusDropdownOpen((prev) => !prev)}
    aria-haspopup="listbox"
    aria-expanded={statusDropdownOpen}
    className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border-2 bg-white px-3.5 text-left shadow-sm outline-none transition-all duration-200 sm:h-12 sm:px-4 ${
      statusDropdownOpen
        ? "border-[#2E3192] ring-4 ring-[#2E3192]/[0.07]"
        : "border-slate-200 hover:border-slate-300"
    }`}
  >
    <span className="flex min-w-0 items-center gap-3">
      <Filter
        size={16}
        className={`shrink-0 transition-colors ${
          statusDropdownOpen ? "text-[#2E3192]" : "text-slate-400"
        }`}
      />

      <span className="truncate text-xs font-medium text-slate-700 sm:text-sm">
        {selectedStatusLabel}
      </span>
    </span>

    <ChevronDown
      size={19}
      className={`shrink-0 text-slate-600 transition-transform duration-300 ${
        statusDropdownOpen ? "rotate-180" : ""
      }`}
    />
  </button>

  {/* DROPDOWN OPTIONS */}

  {statusDropdownOpen && (
    <div
      role="listbox"
      aria-label="Attendance status"
      className="absolute left-0 top-[calc(100%+10px)] z-50 w-full overflow-hidden rounded-[22px] border border-slate-200 bg-white p-2 shadow-[0_15px_45px_rgba(15,23,42,0.16)] animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="task-scroll max-h-[320px] overflow-y-auto overscroll-contain">
        {statusOptions.map((option) => {
          const isSelected = statusFilter === option.value;

          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => handleStatusFilter(option.value)}
              className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-all duration-150 sm:min-h-[50px] sm:px-4 ${
                isSelected
                  ? "bg-indigo-50 text-[#2E3192]"
                  : "text-slate-700 hover:bg-slate-50"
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

              <span
                className={`text-xs sm:text-sm ${
                  isSelected
                    ? "font-bold"
                    : "font-medium"
                }`}
              >
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  )}
</div>
      </div>

      {/* TABLE */}

      <div className="relative w-full overflow-x-auto">
        {isLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/75 backdrop-blur-[2px]">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
              <LoaderCircle
                size={19}
                className="animate-spin text-[#2E3192]"
              />

              <span className="text-[11px] font-semibold text-slate-600">
                Loading attendance...
              </span>
            </div>
          </div>
        )}

        <table className="w-full min-w-[850px] border-collapse text-left">
          <thead>
            <tr className="bg-slate-50/80">
              <th className="border-b border-slate-100 px-5 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Date
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                First Check In
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Latest Check Out
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Working Hours
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Status / Leave Details
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {paginatedRecords.length > 0 ? (
              paginatedRecords.map((record) => {
                const config = statusConfig[record.status];

                const leaveDetails = record.leave ?? [];

                return (
                  <tr
                    key={
                      record.attendance?.uuid ??
                      record.attendance_date
                    }
                    className="group transition-colors duration-200 hover:bg-indigo-50/[0.25]"
                  >
                    {/* DATE */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50/70 text-[#2E3192] transition-all duration-200 group-hover:border-indigo-200 group-hover:bg-indigo-50">
                          <span className="text-[8px] font-semibold uppercase tracking-wide">
                            {formatDay(record.attendance_date)}
                          </span>

                          <span className="text-sm font-bold leading-tight">
                            {Number(
                              record.attendance_date.slice(-2)
                            )}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <p className="whitespace-nowrap text-[10px] font-bold text-slate-700">
                            {formatDate(record.attendance_date)}
                          </p>

                          <p className="mt-1 text-[9px] text-slate-400">
                            {record.sessions?.length ?? 0} Working Sessions
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* CHECK IN */}

                    <td className="px-4 py-4">
                      <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50/60 px-2.5 py-2">
                        <LogIn
                          size={13}
                          className="shrink-0 text-emerald-600"
                        />

                        <span className="whitespace-nowrap text-[10px] font-semibold tabular-nums text-slate-700">
                          {formatTime(record.first_check_in_at)}
                        </span>
                      </div>
                    </td>

                    {/* CHECK OUT */}

                    <td className="px-4 py-4">
                      <div className="inline-flex items-center gap-2 rounded-lg border border-rose-100 bg-rose-50/60 px-2.5 py-2">
                        <LogOut
                          size={13}
                          className="shrink-0 text-rose-500"
                        />

                        <span className="whitespace-nowrap text-[10px] font-semibold tabular-nums text-slate-700">
                          {formatTime(record.last_check_out_at)}
                        </span>
                      </div>
                    </td>

                    {/* WORKING HOURS */}

                    <td className="px-4 py-4">
                      <div className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 px-2.5 py-2">
                        <Clock3
                          size={13}
                          className="shrink-0 text-[#2E3192]"
                        />

                        <span className="whitespace-nowrap text-[10px] font-bold tabular-nums text-slate-700">
                          {formatWorkingTime(
                            record.total_working_seconds
                          )}
                        </span>
                      </div>
                    </td>

                    {/* STATUS / LEAVE DETAILS */}

                    <td className="px-4 py-4">
                      <div className="flex flex-col items-start gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[9px] font-bold ${config.className}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`}
                          />

                          {config.label}
                        </span>

                        {leaveDetails.map((leave) => (
                          <div
                            key={leave.id}
                            className="max-w-[230px] rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5"
                          >
                            <p className="text-[9px] font-semibold text-slate-600">
                              {formatLeaveType(leave.leave_type)}
                            </p>

                            <p className="mt-0.5 text-[9px] text-slate-400">
                              {leave.duration_type === "FULL_DAY"
                                ? "Full Day"
                                : leave.duration_type === "HALF_DAY"
                                  ? `Half Day${
                                      leave.half_day_session
                                        ? ` (${formatLeaveType(
                                            leave.half_day_session
                                          )})`
                                        : ""
                                    }`
                                  : `${leave.hours ?? 0} Hours`}
                            </p>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                    <CalendarDays size={24} strokeWidth={1.8} />
                  </div>

                  <h3 className="mt-4 text-xs font-bold text-slate-700 sm:text-sm">
                    {isLoading
                      ? "Loading Attendance Records..."
                      : "No Attendance Records Found"}
                  </h3>

                  <p className="mx-auto mt-1.5 max-w-xs text-[10px] leading-relaxed text-slate-400 sm:text-xs">
                    {isLoading
                      ? "Please wait while your records are loading."
                      : "Try changing your search or status filter to find attendance records."}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}

      {filteredRecords.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/30 px-4 py-3.5 sm:px-5">
          <p className="text-[9px] text-slate-400 sm:text-[10px]">
            Showing{" "}
            <span className="font-bold text-slate-700">
              {(currentPage - 1) * itemsPerPage + 1}
            </span>{" "}
            to{" "}
            <span className="font-bold text-slate-700">
              {Math.min(
                currentPage * itemsPerPage,
                filteredRecords.length
              )}
            </span>{" "}
            of{" "}
            <span className="font-bold text-slate-700">
              {filteredRecords.length}
            </span>{" "}
            records
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              disabled={currentPage === 1}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="min-w-[58px] rounded-lg bg-white px-3 py-2 text-center text-[10px] font-bold tabular-nums text-slate-600">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              disabled={currentPage === totalPages}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
