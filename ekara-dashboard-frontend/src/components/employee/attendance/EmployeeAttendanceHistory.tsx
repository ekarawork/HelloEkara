
"use client";

import { useMemo, useState } from "react";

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
} from "lucide-react";

import type {
  EmployeeAttendanceHistoryRow,
  EmployeeAttendanceStatus,
} from "@/src/types/employee/attendance.types";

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
  };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
            <History size={19} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-800 sm:text-base">
              Attendance History
            </h2>

            <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
              View your attendance, leaves and weekly offs.
            </p>
          </div>

        </div>

        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[10px] font-semibold text-slate-600">
          {isLoading
            ? "Loading..."
            : `${filteredRecords.length} Records`}
        </span>

      </div>

      {/* FILTERS */}

      <div className="grid grid-cols-1 gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 sm:p-5">

        {/* SEARCH */}

        <div className="relative">

          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search attendance date..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2E3192] focus:bg-white focus:ring-2 focus:ring-[#2E3192]/10"
          />

          {search && (
            <button
              type="button"
              onClick={() => handleSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X size={14} />
            </button>
          )}

        </div>

        {/* STATUS FILTER */}

        <div className="relative">

          <Filter
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            value={statusFilter}
            onChange={(event) =>
              handleStatusFilter(event.target.value)
            }
            className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-[#2E3192] focus:bg-white focus:ring-2 focus:ring-[#2E3192]/10"
          >
            <option value="ALL">All Attendance Status</option>
            <option value="WORKING">Working</option>
            <option value="COMPLETED">Present</option>
            <option value="LEAVE">On Leave</option>
            <option value="HALF_DAY_LEAVE">Half Day Leave</option>
            <option value="PARTIAL_LEAVE">Hourly Leave</option>
            <option value="WEEKLY_OFF">Weekly Off</option>
            <option value="ABSENT">Absent</option>
          </select>

        </div>

      </div>

      {/* TABLE */}

      <div className="relative w-full overflow-x-auto">

        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
            <LoaderCircle
              size={28}
              className="animate-spin text-[#2E3192]"
            />
          </div>
        )}

        <table className="w-full min-w-[850px] border-collapse text-left">

          <thead>
            <tr className="bg-slate-50">

              <th className="px-4 py-3 text-[10px] font-bold text-slate-500 sm:px-5">
                Date
              </th>

              <th className="px-4 py-3 text-[10px] font-bold text-slate-500">
                First Check In
              </th>

              <th className="px-4 py-3 text-[10px] font-bold text-slate-500">
                Latest Check Out
              </th>

              <th className="px-4 py-3 text-[10px] font-bold text-slate-500">
                Working Hours
              </th>

              <th className="px-4 py-3 text-[10px] font-bold text-slate-500">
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
                    key={record.attendance?.uuid ?? record.attendance_date}
                    className="transition-colors hover:bg-slate-50/80"
                  >

                    {/* DATE */}

                    <td className="px-4 py-3.5 sm:px-5">

                      <div className="flex items-center gap-2.5">

                        <div className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg bg-[#2E3192]/5 text-[#2E3192]">

                          <span className="text-[8px] font-semibold uppercase">
                            {formatDay(record.attendance_date)}
                          </span>

                          <span className="text-xs font-bold">
                            {Number(record.attendance_date.slice(-2))}
                          </span>

                        </div>

                        <div>

                          <p className="text-[10px] font-semibold text-slate-700">
                            {formatDate(record.attendance_date)}
                          </p>

                          <p className="mt-0.5 text-[9px] text-slate-400">
                            {record.sessions?.length ?? 0} Working Sessions
                          </p>

                        </div>

                      </div>

                    </td>

                    {/* CHECK IN */}

                    <td className="px-4 py-3.5">

                      <div className="flex items-center gap-1.5 text-slate-600">

                        <LogIn size={13} className="text-emerald-500" />

                        <span className="text-[10px] font-medium">
                          {formatTime(record.first_check_in_at)}
                        </span>

                      </div>

                    </td>

                    {/* CHECK OUT */}

                    <td className="px-4 py-3.5">

                      <div className="flex items-center gap-1.5 text-slate-600">

                        <LogOut size={13} className="text-rose-500" />

                        <span className="text-[10px] font-medium">
                          {formatTime(record.last_check_out_at)}
                        </span>

                      </div>

                    </td>

                    {/* WORKING HOURS */}

                    <td className="px-4 py-3.5">

                      <div className="flex items-center gap-1.5 text-slate-600">

                        <Clock3 size={13} className="text-[#2E3192]" />

                        <span className="text-[10px] font-semibold">
                          {formatWorkingTime(record.total_working_seconds)}
                        </span>

                      </div>

                    </td>

                    {/* STATUS */}

                    <td className="px-4 py-3.5">

                      <div className="flex flex-col items-start gap-1.5">

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-bold ${config.className}`}
                        >

                          <span
                            className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`}
                          />

                          {config.label}

                        </span>

                        {leaveDetails.map((leave) => (
                          <p
                            key={leave.id}
                            className="text-[9px] font-medium text-slate-500"
                          >
                            {formatLeaveType(leave.leave_type)}
                            {" · "}
                            {leave.duration_type === "FULL_DAY"
                              ? "Full Day"
                              : leave.duration_type === "HALF_DAY"
                                ? `Half Day${leave.half_day_session
                                  ? ` (${formatLeaveType(leave.half_day_session)})`
                                  : ""}`
                                : `${leave.hours ?? 0} Hours`}
                          </p>
                        ))}

                      </div>

                    </td>

                  </tr>
                );
              })

            ) : (

              <tr>
                <td colSpan={5} className="px-5 py-12 text-center">

                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <CalendarDays size={22} />
                  </div>

                  <h3 className="mt-3 text-xs font-bold text-slate-700">
                    {isLoading
                      ? "Loading Attendance Records..."
                      : "No Attendance Records Found"}
                  </h3>

                  <p className="mt-1 text-[10px] text-slate-400">
                    {isLoading
                      ? "Please wait while your records are loading."
                      : "Try changing your search or status filter."}
                  </p>

                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* PAGINATION */}

      {filteredRecords.length > 0 && (

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3.5 sm:px-5">

          <p className="text-[9px] text-slate-400 sm:text-[10px]">

            Showing{" "}

            <span className="font-semibold text-slate-700">
              {(currentPage - 1) * itemsPerPage + 1}
            </span>

            {" "}to{" "}

            <span className="font-semibold text-slate-700">
              {Math.min(
                currentPage * itemsPerPage,
                filteredRecords.length
              )}
            </span>

            {" "}of{" "}

            <span className="font-semibold text-slate-700">
              {filteredRecords.length}
            </span>

            {" "}records

          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              disabled={currentPage === 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-[#2E3192]/30 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="min-w-12 text-center text-[10px] font-semibold text-slate-600">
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
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-[#2E3192]/30 hover:text-[#2E3192] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>

          </div>

        </div>

      )}

    </section>
  );
}
