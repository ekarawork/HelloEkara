
"use client";

import { useMemo, useState } from "react";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LogIn,
  LogOut,
  LoaderCircle,
} from "lucide-react";

import type {
  EmployeeAttendanceHistoryRow,
  EmployeeAttendanceStatus,
} from "@/src/types/employee/attendance.types";

/* =========================================================
   TYPES
========================================================= */

interface EmployeeAttendanceCalendarProps {
  attendanceData?: EmployeeAttendanceHistoryRow[];
  isLoading?: boolean;
}

/* =========================================================
   CONSTANTS
========================================================= */

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/* =========================================================
   STATUS CONFIG
========================================================= */

const statusConfig: Record<
  EmployeeAttendanceStatus,
  {
    label: string;
    color: string;
    background: string;
    border: string;
    dot: string;
  }
> = {
  WORKING: {
    label: "Working",
    color: "text-blue-700",
    background: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-500",
  },

  COMPLETED: {
    label: "Present",
    color: "text-emerald-700",
    background: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },

  LEAVE: {
    label: "On Leave",
    color: "text-violet-700",
    background: "bg-violet-50",
    border: "border-violet-200",
    dot: "bg-violet-500",
  },

  HALF_DAY_LEAVE: {
    label: "Half Day Leave",
    color: "text-amber-700",
    background: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },

  PARTIAL_LEAVE: {
    label: "Hourly Leave",
    color: "text-orange-700",
    background: "bg-orange-50",
    border: "border-orange-200",
    dot: "bg-orange-500",
  },

  WEEKLY_OFF: {
    label: "Weekly Off",
    color: "text-slate-600",
    background: "bg-slate-100",
    border: "border-slate-200",
    dot: "bg-slate-400",
  },

  ABSENT: {
    label: "Absent",
    color: "text-rose-700",
    background: "bg-rose-50",
    border: "border-rose-200",
    dot: "bg-rose-500",
  },
};

/* =========================================================
   HELPERS
========================================================= */

const formatDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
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

export default function EmployeeAttendanceCalendar({
  attendanceData = [],
  isLoading = false,
}: EmployeeAttendanceCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();

    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    formatDateKey(new Date())
  );

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const totalDays = new Date(year, month + 1, 0).getDate();

  const firstDayOffset =
    (new Date(year, month, 1).getDay() + 6) % 7;

  /* =======================================================
     MONTH ATTENDANCE
  ======================================================= */

  const monthAttendance = useMemo(() => {
    const monthPrefix = `${year}-${String(month + 1).padStart(
      2,
      "0"
    )}`;

    return attendanceData.filter((item) =>
      item.attendance_date.startsWith(monthPrefix)
    );
  }, [attendanceData, year, month]);

  const attendanceMap = useMemo(() => {
    return new Map(
      monthAttendance.map((item) => [
        item.attendance_date,
        item,
      ])
    );
  }, [monthAttendance]);

  const selectedAttendance = attendanceMap.get(selectedDate);

  /* =======================================================
     DATE LABELS
  ======================================================= */

  const selectedDateObject = selectedDate
    ? new Date(`${selectedDate}T12:00:00`)
    : null;

  const todayKey = formatDateKey(new Date());

  const monthLabel = currentMonth.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "long",
    year: "numeric",
  });

  const selectedDateLabel = selectedDateObject
    ? selectedDateObject.toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Select a date";

  /* =======================================================
     NAVIGATION
  ======================================================= */

  const changeMonth = (direction: number) => {
    setCurrentMonth(new Date(year, month + direction, 1));
    setSelectedDate("");
  };

  const goToToday = () => {
    const today = new Date();

    setCurrentMonth(
      new Date(today.getFullYear(), today.getMonth(), 1)
    );

    setSelectedDate(todayKey);
  };

  /* =======================================================
     LEGEND
  ======================================================= */

  const legendItems: EmployeeAttendanceStatus[] = [
    "COMPLETED",
    "WORKING",
    "LEAVE",
    "HALF_DAY_LEAVE",
    "PARTIAL_LEAVE",
    "WEEKLY_OFF",
    "ABSENT",
  ];

  /* =======================================================
     UI
  ======================================================= */

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

      {/* HEADER */}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
            <CalendarDays size={19} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-800 sm:text-base">
              Attendance Calendar
            </h2>

            <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
              View attendance, approved leaves and weekly offs.
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={goToToday}
          className="rounded-lg border border-[#2E3192]/20 px-3 py-2 text-[10px] font-semibold text-[#2E3192] transition hover:bg-[#2E3192]/5 sm:text-xs"
        >
          Today
        </button>

      </div>

      {/* MONTH NAVIGATION */}

      <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">

        <button
          type="button"
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-[#2E3192]"
        >
          <ChevronLeft size={19} />
        </button>

        <h3 className="text-sm font-bold text-slate-800">
          {monthLabel}
        </h3>

        <button
          type="button"
          onClick={() => changeMonth(1)}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-[#2E3192]"
        >
          <ChevronRight size={19} />
        </button>

      </div>

      {/* CALENDAR */}

      <div className="relative">

        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-[1px]">
            <LoaderCircle
              size={28}
              className="animate-spin text-[#2E3192]"
            />
          </div>
        )}

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">

          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[9px] font-bold text-slate-400 sm:text-xs"
            >
              {day}
            </div>
          ))}

          {Array.from({ length: firstDayOffset }).map(
            (_, index) => (
              <div key={`empty-${index}`} />
            )
          )}

          {Array.from({ length: totalDays }).map((_, index) => {
            const day = index + 1;

            const date = new Date(year, month, day);

            const dateKey = formatDateKey(date);

            const attendance = attendanceMap.get(dateKey);

            const status = attendance?.status ?? null;

            const config = status
              ? statusConfig[status]
              : null;

            const isSelected = selectedDate === dateKey;
            const isToday = todayKey === dateKey;
            const isFutureDate = dateKey > todayKey;

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => setSelectedDate(dateKey)}
                aria-label={`${dateKey}${
                  status ? `, ${config?.label}` : ""
                }`}
                aria-pressed={isSelected}
                className={`relative flex min-h-[42px] flex-col items-center justify-center rounded-lg border text-[11px] font-semibold transition-all duration-150 sm:min-h-[52px] sm:text-sm ${
                  isSelected
                    ? "border-[#2E3192] bg-[#2E3192] text-white shadow-sm"
                    : config
                      ? `${config.background} ${config.border} ${config.color} hover:brightness-95`
                      : "border-transparent bg-slate-50 text-slate-600 hover:border-slate-200 hover:bg-slate-100"
                } ${
                  isToday && !isSelected
                    ? "ring-2 ring-[#2E3192]/30"
                    : ""
                } ${
                  isFutureDate ? "opacity-60" : ""
                }`}
              >

                {day}

                {attendance && (
                  <span
                    className={`mt-1 h-1 w-1 rounded-full sm:h-1.5 sm:w-1.5 ${
                      isSelected
                        ? "bg-white"
                        : config?.dot
                    }`}
                  />
                )}

              </button>
            );
          })}

        </div>

      </div>

      {/* LEGEND */}

      <div className="mt-5 border-t border-slate-100 pt-4">

        <p className="mb-3 text-[10px] font-bold text-slate-600 sm:text-xs">
          Attendance Legend
        </p>

        <div className="flex flex-wrap gap-x-4 gap-y-2">

          {legendItems.map((status) => {
            const config = statusConfig[status];

            return (
              <div
                key={status}
                className="flex items-center gap-1.5"
              >
                <span
                  className={`h-2 w-2 rounded-full ${config.dot}`}
                />

                <span className="text-[9px] text-slate-500 sm:text-[10px]">
                  {config.label}
                </span>
              </div>
            );
          })}

        </div>

      </div>

      {/* SELECTED DATE DETAILS */}

      <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

          <div>
            <p className="text-[9px] font-medium text-slate-400">
              Selected Date
            </p>

            <h3 className="mt-1 text-xs font-bold text-slate-800 sm:text-sm">
              {selectedDateLabel}
            </h3>
          </div>

          {selectedAttendance && (
            <span
              className={`rounded-lg border px-2.5 py-1 text-[9px] font-bold sm:text-[10px] ${
                statusConfig[selectedAttendance.status].background
              } ${
                statusConfig[selectedAttendance.status].color
              } ${
                statusConfig[selectedAttendance.status].border
              }`}
            >
              {statusConfig[selectedAttendance.status].label}
            </span>
          )}

        </div>

        {!selectedDate ? (

          <p className="text-[10px] text-slate-400">
            Select a date from the calendar to view its attendance details.
          </p>

        ) : selectedAttendance ? (

          <div className="space-y-3">

            {/* DAILY SUMMARY */}

            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">

              <div className="rounded-lg border border-slate-200 bg-white p-3">

                <div className="mb-2 flex items-center gap-1.5 text-slate-400">
                  <LogIn size={13} />
                  <span className="text-[9px]">
                    First Check In
                  </span>
                </div>

                <p className="text-xs font-bold text-slate-700">
                  {formatTime(selectedAttendance.first_check_in_at)}
                </p>

              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3">

                <div className="mb-2 flex items-center gap-1.5 text-slate-400">
                  <LogOut size={13} />
                  <span className="text-[9px]">
                    Latest Check Out
                  </span>
                </div>

                <p className="text-xs font-bold text-slate-700">
                  {formatTime(selectedAttendance.last_check_out_at)}
                </p>

              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3">

                <div className="mb-2 flex items-center gap-1.5 text-slate-400">
                  <Clock3 size={13} />
                  <span className="text-[9px]">
                    Total Working Hours
                  </span>
                </div>

                <p className="text-xs font-bold text-slate-700">
                  {formatWorkingTime(
                    selectedAttendance.total_working_seconds
                  )}
                </p>

              </div>

            </div>

            {/* APPROVED LEAVE DETAILS */}

            {selectedAttendance.leave &&
              selectedAttendance.leave.length > 0 && (

                <div className="rounded-lg border border-violet-200 bg-violet-50/50 p-3">

                  <h4 className="mb-3 text-[10px] font-bold text-violet-800 sm:text-xs">
                    Approved Leave Details
                  </h4>

                  <div className="space-y-2">

                    {selectedAttendance.leave.map((leave) => (

                      <div
                        key={leave.id}
                        className="rounded-lg border border-violet-100 bg-white p-3"
                      >

                        <div className="flex flex-wrap items-center justify-between gap-2">

                          <span className="text-[10px] font-bold text-slate-700">
                            {formatLeaveType(leave.leave_type)}
                          </span>

                          <span className="rounded-md bg-violet-50 px-2 py-1 text-[9px] font-semibold text-violet-700">
                            {leave.duration_type === "FULL_DAY"
                              ? "Full Day"
                              : leave.duration_type === "HALF_DAY"
                                ? "Half Day"
                                : "Hourly"}
                          </span>

                        </div>

                        {leave.duration_type === "HALF_DAY" &&
                          leave.half_day_session && (
                            <p className="mt-2 text-[9px] text-slate-500">
                              Session: {formatLeaveType(leave.half_day_session)}
                            </p>
                          )}

                        {leave.duration_type === "HOURLY" && (
                          <p className="mt-2 text-[9px] text-slate-500">
                            Time: {leave.start_time ?? "--"}
                            {" - "}
                            {leave.end_time ?? "--"}
                            {" · "}
                            {leave.hours ?? 0} Hours
                          </p>
                        )}

                      </div>

                    ))}

                  </div>

                </div>

              )}

            {/* WORKING SESSIONS */}

            <div className="rounded-lg border border-slate-200 bg-white p-3">

              <div className="mb-3 flex items-center justify-between gap-2">

                <h4 className="text-[10px] font-bold text-slate-700 sm:text-xs">
                  Working Sessions
                </h4>

                <span className="rounded-md bg-[#2E3192]/5 px-2 py-1 text-[9px] font-semibold text-[#2E3192]">
                  {selectedAttendance.sessions?.length ?? 0} Sessions
                </span>

              </div>

              {selectedAttendance.sessions?.length ? (

                <div className="space-y-2">

                  {selectedAttendance.sessions.map((session, index) => (

                    <div
                      key={session.uuid}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-2.5"
                    >

                      <div className="flex items-center gap-2">

                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E3192]/10 text-[10px] font-bold text-[#2E3192]">
                          {index + 1}
                        </span>

                        <div>
                          <p className="text-[10px] font-semibold text-slate-700">
                            Session {index + 1}
                          </p>

                          <p className="mt-0.5 text-[9px] text-slate-400">
                            {formatTime(session.check_in_at)}
                            {" - "}
                            {session.check_out_at
                              ? formatTime(session.check_out_at)
                              : "In Progress"}
                          </p>
                        </div>

                      </div>

                      <span className="text-[10px] font-bold text-slate-600">
                        {formatWorkingTime(session.working_seconds)}
                      </span>

                    </div>

                  ))}

                </div>

              ) : (

                <p className="text-[10px] text-slate-400">
                  No working sessions available.
                </p>

              )}

            </div>

          </div>

        ) : (

          <div className="flex items-center gap-2 text-slate-400">

            <CalendarDays size={15} />

            <p className="text-[10px]">
              No attendance record available for this date.
            </p>

          </div>

        )}

      </div>

    </section>
  );
}
