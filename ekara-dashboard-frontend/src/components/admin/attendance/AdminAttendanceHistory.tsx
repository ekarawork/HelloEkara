
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Poppins } from "next/font/google";

import {
  History,
  Search,
  Clock3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  CalendarX,
  RotateCcw,
  Filter,
  X,
  LoaderCircle,
  FileClock,
  Check,
  ChevronDown,
  LogIn,
  LogOut,
} from "lucide-react";

import type {
  AdminAttendanceStatus,
  AdminAttendanceLeave,
  AdminAttendanceHistoryRecord,
} from "@/src/types/admin/attendance.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

export type AdminAttendanceHistoryStatus =
  | "WORKING"
  | "COMPLETED"
  | "ABSENT"
  | "LEAVE"
  | "HALF_DAY_LEAVE"
  | "PARTIAL_LEAVE";

export interface AdminAttendanceHistoryLeave {
  id: number;
  uuid?: string;
  leave_type:
    | "CASUAL"
    | "SICK"
    | "EARNED"
    | "UNPAID"
    | "EMERGENCY"
    | "OTHER";
  duration_type: "FULL_DAY" | "HALF_DAY" | "HOURLY";
  start_date: string;
  end_date: string;
  half_day_session?: "FIRST_HALF" | "SECOND_HALF" | null;
  start_time?: string | null;
  end_time?: string | null;
  hours?: number | null;
  total_days?: number | null;
  status?: "APPROVED";
  approved_at?: string | null;
}

interface AdminAttendanceHistoryProps {
  records: AdminAttendanceHistoryRecord[];
  loading?: boolean;
  onViewDetails?: (record: AdminAttendanceHistoryRecord) => void;
}

const ITEMS_PER_PAGE = 8;

/* =========================================================
   STATUS CONFIG
========================================================= */

const STATUS_CONFIG: Record<
  AdminAttendanceStatus,
  {
    label: string;
    className: string;
    dot: string;
  }
> = {
  WORKING: {
    label: "Working",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },

  COMPLETED: {
    label: "Present",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },

  ABSENT: {
    label: "Absent",
    className: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },

  LEAVE: {
    label: "Full Day Leave",
    className: "bg-violet-50 text-violet-700 border-violet-200",
    dot: "bg-violet-500",
  },

  HALF_DAY_LEAVE: {
    label: "Half Day Leave",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },

  PARTIAL_LEAVE: {
    label: "Hourly Leave",
    className: "bg-orange-50 text-orange-700 border-orange-200",
    dot: "bg-orange-500",
  },
};

/* =========================================================
   STATUS OPTIONS
========================================================= */

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Attendance Status" },
  { value: "WORKING", label: "Working" },
  { value: "COMPLETED", label: "Present" },
  { value: "ABSENT", label: "Absent" },
  { value: "LEAVE", label: "Full Day Leave" },
  { value: "HALF_DAY_LEAVE", label: "Half Day Leave" },
  { value: "PARTIAL_LEAVE", label: "Hourly Leave" },
];

/* =========================================================
   HELPERS
========================================================= */

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(`${value.slice(0, 10)}T12:00:00+05:30`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function formatTime(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
}

function formatDuration(seconds = 0) {
  const safeSeconds = Math.max(0, seconds);

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  return `${String(hours).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getInitials(firstName = "", lastName = "") {
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`;

  return initials.toUpperCase() || "E";
}

function formatLeaveType(value?: string) {
  if (!value) return "—";

  return value
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
}

function formatLeaveDuration(leave?: AdminAttendanceLeave | null) {
  if (!leave) return "—";

  if (leave.duration_type === "FULL_DAY") {
    return "Full Day";
  }

  if (leave.duration_type === "HALF_DAY") {
    const session =
      leave.half_day_session === "FIRST_HALF"
        ? "First Half"
        : leave.half_day_session === "SECOND_HALF"
          ? "Second Half"
          : "";

    return session ? `Half Day (${session})` : "Half Day";
  }

  if (leave.duration_type === "HOURLY") {
    return `${leave.hours ?? 0} Hours`;
  }

  return "—";
}

/* =========================================================
   LOADING ROW
========================================================= */

function LoadingRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-slate-100" />

          <div className="space-y-2">
            <div className="h-3 w-28 rounded bg-slate-100" />
            <div className="h-2.5 w-16 rounded bg-slate-100" />
          </div>
        </div>
      </td>

      {Array.from({ length: 6 }).map((_, index) => (
        <td key={index} className="px-4 py-5">
          <div className="h-8 w-24 rounded-lg bg-slate-100" />
        </td>
      ))}
    </tr>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AdminAttendanceHistory({
  records = [],
  loading: isLoading = false,
  onViewDetails,
}: AdminAttendanceHistoryProps) {
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState<
    AdminAttendanceStatus | "ALL"
  >("ALL");

  const [currentPage, setCurrentPage] = useState(1);

  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const statusDropdownRef = useRef<HTMLDivElement>(null);

  /* =========================================================
     SELECTED STATUS LABEL
  ========================================================= */

  const selectedStatusLabel =
    STATUS_OPTIONS.find((option) => option.value === statusFilter)?.label ??
    "All Attendance Status";

  /* =========================================================
     OUTSIDE CLICK + ESCAPE
  ========================================================= */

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

  /* =========================================================
     FILTER RECORDS
  ========================================================= */

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return records.filter((record) => {
      const employeeName = record.employee
        ? `${record.employee.first_name} ${record.employee.last_name}`
        : "";

      const employeeCode = record.employee?.employee_code || "";
      const employeeEmail = record.employee?.email || "";

      const searchMatch =
        !normalizedSearch ||
        employeeName.toLowerCase().includes(normalizedSearch) ||
        employeeCode.toLowerCase().includes(normalizedSearch) ||
        employeeEmail.toLowerCase().includes(normalizedSearch);

      const statusMatch =
        statusFilter === "ALL" ||
        record.status === statusFilter;

      return searchMatch && statusMatch;
    });
  }, [records, search, statusFilter]);

  /* =========================================================
     PAGINATION
  ========================================================= */

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / ITEMS_PER_PAGE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedRecords = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;

    return filteredRecords.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredRecords, safeCurrentPage]);

  useEffect(() => {
    setCurrentPage((previous) => Math.min(previous, totalPages));
  }, [totalPages]);

  /* =========================================================
     HANDLERS
  ========================================================= */

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value as AdminAttendanceStatus | "ALL");
    setCurrentPage(1);
    setStatusDropdownOpen(false);
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setCurrentPage(1);
    setStatusDropdownOpen(false);
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <section
      className={`${poppins.className} w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]`}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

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
              Review employee attendance and approved leave records.
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <FileClock size={14} className="text-[#2E3192]" />

          <span className="text-[10px] font-semibold text-slate-600">
            {isLoading ? "Loading..." : `${filteredRecords.length} Records`}
          </span>
        </div>
      </div>

      {/* =====================================================
          FILTERS
      ===================================================== */}

      <div className="grid grid-cols-1 gap-3 border-b border-slate-100 bg-slate-50/40 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(220px,0.8fr)] sm:p-5">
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
            placeholder="Search employee name, email or code..."
            aria-label="Search attendance history"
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

        <div className="flex min-w-0 items-center gap-2">
          <div ref={statusDropdownRef} className="relative min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setStatusDropdownOpen((previous) => !previous)}
              aria-haspopup="listbox"
              aria-expanded={statusDropdownOpen}
              className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border-2 bg-white px-3.5 text-left shadow-sm outline-none transition-all duration-200 ${
                statusDropdownOpen
                  ? "border-[#2E3192] ring-4 ring-[#2E3192]/[0.07]"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <Filter
                  size={16}
                  className={`shrink-0 transition-colors ${
                    statusDropdownOpen
                      ? "text-[#2E3192]"
                      : "text-slate-400"
                  }`}
                />

                <span className="truncate text-[11px] font-medium text-slate-700 sm:text-xs">
                  {selectedStatusLabel}
                </span>
              </span>

              <ChevronDown
                size={18}
                className={`shrink-0 text-slate-500 transition-transform duration-300 ${
                  statusDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {statusDropdownOpen && (
              <div
                role="listbox"
                aria-label="Attendance status"
                className="absolute left-0 top-[calc(100%+10px)] z-50 w-full overflow-hidden rounded-[20px] border border-slate-200 bg-white p-2 shadow-[0_15px_45px_rgba(15,23,42,0.16)] animate-in fade-in slide-in-from-top-2 duration-200"
              >
                <div className="max-h-[320px] overflow-y-auto overscroll-contain">
                  {STATUS_OPTIONS.map((option) => {
                    const isSelected = statusFilter === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleStatusFilter(option.value)}
                        className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 ${
                          isSelected
                            ? "bg-indigo-50 text-[#2E3192]"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                          {isSelected && (
                            <Check
                              size={18}
                              strokeWidth={3}
                              className="text-[#2E3192]"
                            />
                          )}
                        </span>

                        <span
                          className={`text-[11px] sm:text-xs ${
                            isSelected ? "font-bold" : "font-medium"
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

          <button
            type="button"
            onClick={resetFilters}
            title="Reset filters"
            aria-label="Reset filters"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* =====================================================
          TABLE
      ===================================================== */}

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

        <table className="w-full min-w-[1050px] border-collapse text-left">
          <thead>
            <tr className="bg-slate-50/80">
              <th className="border-b border-slate-100 px-5 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Employee
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Attendance Date
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Check In
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Check Out
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Working Hours
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Status / Leave
              </th>

              <th className="border-b border-slate-100 px-4 py-3.5 text-right text-[9px] font-bold uppercase tracking-wider text-slate-500">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <LoadingRow key={index} />
              ))
            ) : paginatedRecords.length > 0 ? (
              paginatedRecords.map((record) => {
                const employee = record.employee;
                const status = STATUS_CONFIG[record.status];

                const isLeave = [
                  "LEAVE",
                  "HALF_DAY_LEAVE",
                  "PARTIAL_LEAVE",
                ].includes(record.status);

                const canViewDetails = Boolean(
                  onViewDetails &&
                    (
                      record.uuid ||
                      record.employee_uuid ||
                      record.employee?.uuid ||
                      record.employee?.id
                    )
                );

                return (
                  <tr
                    key={`${record.employee_uuid || record.employee?.id || record.id}-${record.attendance_date}`}
                    className="group transition-colors duration-200 hover:bg-indigo-50/[0.25]"
                  >
                    {/* EMPLOYEE */}

                    <td className="px-5 py-4">
                      <div className="flex min-w-[200px] items-center gap-3">
                        {employee?.profile_image ? (
                          <img
                            src={employee.profile_image}
                            alt={`${employee.first_name} ${employee.last_name}`}
                            className="h-10 w-10 shrink-0 rounded-xl border border-slate-100 object-cover shadow-sm"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-xs font-bold text-[#2E3192]">
                            {getInitials(
                              employee?.first_name,
                              employee?.last_name
                            )}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-bold text-slate-700">
                            {employee
                              ? `${employee.first_name} ${employee.last_name}`
                              : "Employee"}
                          </p>

                          <p className="mt-1 truncate text-[9px] font-medium text-slate-400">
                            {employee?.employee_code || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* DATE */}

                    <td className="px-4 py-4">
                      <div className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 px-2.5 py-2">
                        <CalendarDays
                          size={13}
                          className="shrink-0 text-[#2E3192]"
                        />

                        <span className="whitespace-nowrap text-[10px] font-semibold text-slate-700">
                          {formatDate(record.attendance_date)}
                        </span>
                      </div>
                    </td>

                    {/* CHECK IN */}

                    <td className="px-4 py-4">
                      {isLeave ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : (
                        <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50/60 px-2.5 py-2">
                          <LogIn
                            size={13}
                            className="shrink-0 text-emerald-600"
                          />

                          <span className="whitespace-nowrap text-[10px] font-semibold tabular-nums text-slate-700">
                            {formatTime(record.first_check_in_at)}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* CHECK OUT */}

                    <td className="px-4 py-4">
                      {isLeave ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : (
                        <div className="inline-flex items-center gap-2 rounded-lg border border-rose-100 bg-rose-50/60 px-2.5 py-2">
                          <LogOut
                            size={13}
                            className="shrink-0 text-rose-500"
                          />

                          <span className="whitespace-nowrap text-[10px] font-semibold tabular-nums text-slate-700">
                            {formatTime(record.last_check_out_at)}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* WORKING HOURS / LEAVE DURATION */}

                    <td className="px-4 py-4">
                      {isLeave ? (
                        <div className="min-w-[120px]">
                          <span className="text-[10px] font-bold text-slate-700">
                            {formatLeaveDuration(record.leave)}
                          </span>

                          {record.leave?.leave_type && (
                            <p className="mt-1 text-[9px] font-medium text-slate-400">
                              {formatLeaveType(record.leave.leave_type)}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 px-2.5 py-2">
                          <Clock3
                            size={13}
                            className="shrink-0 text-[#2E3192]"
                          />

                          <span className="whitespace-nowrap text-[10px] font-bold tabular-nums text-slate-700">
                            {formatDuration(record.total_working_seconds)}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* STATUS */}

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[9px] font-bold ${status.className}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                        />

                        {status.label}
                      </span>
                    </td>

                    {/* ACTION */}

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        disabled={!canViewDetails}
                        onClick={() => {
                          if (!canViewDetails) return;
                          onViewDetails?.(record);
                        }}
                        title={
                          !canViewDetails
                            ? "Employee information is missing"
                            : "View details"
                        }
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-[10px] font-bold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-[#2E3192] hover:bg-[#2E3192] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-indigo-100 disabled:hover:bg-indigo-50/70 disabled:hover:text-[#2E3192]"
                      >
                        <Eye size={13} />
                        Details
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                    <CalendarX size={24} strokeWidth={1.8} />
                  </div>

                  <h3 className="mt-4 text-xs font-bold text-slate-700 sm:text-sm">
                    No Attendance History Found
                  </h3>

                  <p className="mx-auto mt-1.5 max-w-xs text-[10px] leading-relaxed text-slate-400 sm:text-xs">
                    Try changing your search or status filter to find
                    attendance records.
                  </p>

                  {(search || statusFilter !== "ALL") && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-[10px] font-bold text-[#2E3192] transition hover:bg-indigo-100"
                    >
                      <RotateCcw size={12} />
                      Reset Filters
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* =====================================================
          PAGINATION
      ===================================================== */}

      {!isLoading && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/30 px-4 py-3.5 sm:px-5">
          <p className="text-[9px] text-slate-400 sm:text-[10px]">
            Showing{" "}
            <span className="font-bold text-slate-700">
              {filteredRecords.length === 0
                ? 0
                : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}
            </span>{" "}
            to{" "}
            <span className="font-bold text-slate-700">
              {Math.min(
                safeCurrentPage * ITEMS_PER_PAGE,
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
              disabled={safeCurrentPage === 1}
              aria-label="Previous page"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="min-w-[75px] rounded-lg bg-white px-3 py-2 text-center text-[10px] font-bold tabular-nums text-slate-600">
              {safeCurrentPage} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              disabled={safeCurrentPage >= totalPages}
              aria-label="Next page"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
