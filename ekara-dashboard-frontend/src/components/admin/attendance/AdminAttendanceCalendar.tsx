
"use client";

import { useEffect, useMemo, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Users,
  UserCheck,
  UserX,
  Clock3,
  CircleCheck,
  CalendarCheck,
  CalendarClock,
  Sun,
  Clock,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

export type AdminCalendarAttendanceStatus =
  | "WORKING"
  | "COMPLETED"
  | "ABSENT"
  | "LEAVE"
  | "HALF_DAY_LEAVE"
  | "PARTIAL_LEAVE";

export interface AdminCalendarAttendanceRecord {
  id: number;
  uuid: string | null;
  employee_uuid?: string | null;
  attendance_date: string;
  status: AdminCalendarAttendanceStatus;
  total_working_seconds?: number;
  leave?: {
    id: number;
    leave_type: string;
    duration_type: "FULL_DAY" | "HALF_DAY" | "HOURLY";
    start_date: string;
    end_date: string;
    half_day_session?: string | null;
    hours?: number | null;
    status: "APPROVED";
  } | null;
  employee?: {
    id: number;
    uuid?: string;
    first_name: string;
    last_name: string;
    employee_code?: string;
  };
}

interface AdminAttendanceCalendarProps {
  attendanceData?: AdminCalendarAttendanceRecord[];
  selectedDate?: string;
  onDateSelect?: (date: string) => void;
  isLoading?: boolean;
}

/* =========================================================
   CONSTANTS
========================================================= */

const WEEK_DAYS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

const STATUS_CONFIG: Record<
  AdminCalendarAttendanceStatus,
  {
    label: string;
    color: string;
    light: string;
  }
> = {
  WORKING: {
    label: "Working",
    color: "bg-emerald-500",
    light: "bg-emerald-50 text-emerald-700",
  },
  COMPLETED: {
    label: "Present",
    color: "bg-blue-500",
    light: "bg-blue-50 text-blue-700",
  },
  ABSENT: {
    label: "Absent",
    color: "bg-rose-500",
    light: "bg-rose-50 text-rose-700",
  },
  LEAVE: {
    label: "On Leave",
    color: "bg-amber-500",
    light: "bg-amber-50 text-amber-700",
  },
  HALF_DAY_LEAVE: {
    label: "Half Day",
    color: "bg-orange-500",
    light: "bg-orange-50 text-orange-700",
  },
  PARTIAL_LEAVE: {
    label: "Hourly Leave",
    color: "bg-violet-500",
    light: "bg-violet-50 text-violet-700",
  },
};

/* =========================================================
   HELPERS
========================================================= */

function getLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTodayDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function formatDisplayDate(date: string) {
  if (!date) return "—";

  const parsedDate = new Date(`${date}T12:00:00+05:30`);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function getMonthFromDate(date: string) {
  if (!date) {
    const today = getTodayDate();
    const [year, month] = today.split("-").map(Number);

    return new Date(year, month - 1, 1);
  }

  const [year, month] = date.split("-").map(Number);

  return new Date(year, month - 1, 1);
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AdminAttendanceCalendar({
  attendanceData = [],
  selectedDate,
  onDateSelect,
  isLoading = false,
}: AdminAttendanceCalendarProps) {
  const today = getTodayDate();

  const [visibleMonth, setVisibleMonth] = useState(() =>
    getMonthFromDate(selectedDate || today)
  );

  const [internalSelectedDate, setInternalSelectedDate] =
    useState(today);

  const activeDate = selectedDate ?? internalSelectedDate;

  /* =========================================================
     SYNC VISIBLE MONTH
  ========================================================= */

  useEffect(() => {
    if (!selectedDate) return;

    setVisibleMonth(getMonthFromDate(selectedDate));
  }, [selectedDate]);

  /* =========================================================
     MONTH INFORMATION
  ========================================================= */

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const monthLabel = visibleMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  /* =========================================================
     GROUP ATTENDANCE BY DATE
  ========================================================= */

  const attendanceByDate = useMemo(() => {
    const grouped: Record<
      string,
      AdminCalendarAttendanceRecord[]
    > = {};

    attendanceData.forEach((record) => {
      if (!record.attendance_date) return;

      if (!grouped[record.attendance_date]) {
        grouped[record.attendance_date] = [];
      }

      grouped[record.attendance_date].push(record);
    });

    return grouped;
  }, [attendanceData]);

  /* =========================================================
     CALENDAR DAYS
  ========================================================= */

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const mondayOffset = (firstDay + 6) % 7;

    const daysInMonth = new Date(
      year,
      month + 1,
      0
    ).getDate();

    const days: Array<{
      date: string;
      day: number;
      isCurrentMonth: boolean;
    }> = [];

    for (let i = 0; i < mondayOffset; i++) {
      const date = new Date(
        year,
        month,
        1 - (mondayOffset - i)
      );

      days.push({
        date: getLocalDateString(date),
        day: date.getDate(),
        isCurrentMonth: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);

      days.push({
        date: getLocalDateString(date),
        day,
        isCurrentMonth: true,
      });
    }

    const remaining = 42 - days.length;

    for (let day = 1; day <= remaining; day++) {
      const date = new Date(year, month + 1, day);

      days.push({
        date: getLocalDateString(date),
        day: date.getDate(),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [year, month]);

  /* =========================================================
     MONTH RECORDS
  ========================================================= */

  const monthRecords = useMemo(() => {
    const monthPrefix = `${year}-${String(month + 1).padStart(
      2,
      "0"
    )}`;

    return attendanceData.filter((record) =>
      record.attendance_date.startsWith(monthPrefix)
    );
  }, [attendanceData, year, month]);

  /* =========================================================
     MONTH STATISTICS
  ========================================================= */

  const monthStats = useMemo(() => {
    return {
      present: monthRecords.filter(
        (record) => record.status === "COMPLETED"
      ).length,

      working: monthRecords.filter(
        (record) => record.status === "WORKING"
      ).length,

      absent: monthRecords.filter(
        (record) => record.status === "ABSENT"
      ).length,

      leave: monthRecords.filter(
        (record) => record.status === "LEAVE"
      ).length,

      halfDayLeave: monthRecords.filter(
        (record) => record.status === "HALF_DAY_LEAVE"
      ).length,

      partialLeave: monthRecords.filter(
        (record) => record.status === "PARTIAL_LEAVE"
      ).length,

      total: monthRecords.length,
    };
  }, [monthRecords]);

  /* =========================================================
     SELECTED DATE RECORDS
  ========================================================= */

  const selectedRecords = attendanceByDate[activeDate] || [];

  /* =========================================================
     DATE SELECT
  ========================================================= */

  const handleDateSelect = (date: string) => {
    setInternalSelectedDate(date);
    onDateSelect?.(date);
  };

  /* =========================================================
     MONTH NAVIGATION
  ========================================================= */

  const changeMonth = (direction: number) => {
    setVisibleMonth((previous) => {
      return new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      );
    });
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2E3192]/10 text-[#2E3192]">
            <CalendarDays size={20} />
          </div>

          <div>
            <h2 className="text-base font-bold text-gray-900">
              Attendance Calendar
            </h2>

            <p className="mt-0.5 text-xs text-gray-500">
              Monthly employee attendance overview
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/5 hover:text-[#2E3192]"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="min-w-[135px] text-center text-sm font-semibold text-gray-800">
            {monthLabel}
          </div>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-[#2E3192]/30 hover:bg-[#2E3192]/5 hover:text-[#2E3192]"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-0 xl:grid-cols-[1fr_280px]">
        {/* Calendar */}
        <div className="p-4 sm:p-5">
          {/* Legend */}
          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            {Object.entries(STATUS_CONFIG).map(([key, value]) => (
              <div key={key} className="flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${value.color}`}
                />

                <span className="text-xs text-gray-500">
                  {value.label}
                </span>
              </div>
            ))}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 42 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 animate-pulse rounded-lg bg-gray-100"
                />
              ))}
            </div>
          ) : (
            <>
              {/* Week Days */}
              <div className="mb-2 grid grid-cols-7 gap-1">
                {WEEK_DAYS.map((day) => (
                  <div
                    key={day}
                    className="py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-gray-400"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 sm:gap-2">
                {calendarDays.map((calendarDay) => {
                  const records =
                    attendanceByDate[calendarDay.date] || [];

                  const isSelected =
                    activeDate === calendarDay.date;

                  const isToday =
                    today === calendarDay.date;

                  const completed = records.filter(
                    (record) => record.status === "COMPLETED"
                  ).length;

                  const working = records.filter(
                    (record) => record.status === "WORKING"
                  ).length;

                  const absent = records.filter(
                    (record) => record.status === "ABSENT"
                  ).length;

                  const leave = records.filter(
                    (record) => record.status === "LEAVE"
                  ).length;

                  const halfDayLeave = records.filter(
                    (record) => record.status === "HALF_DAY_LEAVE"
                  ).length;

                  const partialLeave = records.filter(
                    (record) => record.status === "PARTIAL_LEAVE"
                  ).length;

                  return (
                    <button
                      key={calendarDay.date}
                      type="button"
                      onClick={() =>
                        handleDateSelect(calendarDay.date)
                      }
                      aria-label={`${calendarDay.date}, ${records.length} attendance records`}
                      aria-pressed={isSelected}
                      className={`flex min-h-[72px] flex-col items-center rounded-lg border p-1.5 transition-all sm:min-h-[88px] sm:p-2 ${
                        isSelected
                          ? "border-[#2E3192] bg-[#2E3192]/5 ring-1 ring-[#2E3192]"
                          : "border-gray-100 bg-white hover:border-[#2E3192]/30 hover:bg-gray-50"
                      } ${
                        !calendarDay.isCurrentMonth
                          ? "opacity-40"
                          : ""
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                          isToday
                            ? "bg-[#2E3192] text-white"
                            : isSelected
                              ? "text-[#2E3192]"
                              : "text-gray-700"
                        }`}
                      >
                        {calendarDay.day}
                      </span>

                      {records.length > 0 && (
                        <div className="mt-2 flex flex-wrap justify-center gap-1">
                          {completed > 0 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                          )}

                          {working > 0 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          )}

                          {absent > 0 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                          )}

                          {leave > 0 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                          )}

                          {halfDayLeave > 0 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                          )}

                          {partialLeave > 0 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                          )}
                        </div>
                      )}

                      {records.length > 0 && (
                        <span className="mt-1 text-[9px] font-medium text-gray-400 sm:text-[10px]">
                          {records.length} Records
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Right Summary */}
        <div className="border-t border-gray-100 bg-gray-50/50 p-4 sm:p-5 xl:border-l xl:border-t-0">
          <h3 className="text-sm font-bold text-gray-800">
            Monthly Summary
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            {monthLabel} attendance records
          </p>

          <div className="mt-4 space-y-3">
            {/* Present */}
            <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <UserCheck size={16} />
                </div>

                <span className="text-xs font-medium text-gray-600">
                  Present Records
                </span>
              </div>

              <span className="text-sm font-bold text-gray-800">
                {monthStats.present}
              </span>
            </div>

            {/* Working */}
            <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Clock3 size={16} />
                </div>

                <span className="text-xs font-medium text-gray-600">
                  Working Records
                </span>
              </div>

              <span className="text-sm font-bold text-gray-800">
                {monthStats.working}
              </span>
            </div>

            {/* Absent */}
            <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <UserX size={16} />
                </div>

                <span className="text-xs font-medium text-gray-600">
                  Absent Records
                </span>
              </div>

              <span className="text-sm font-bold text-gray-800">
                {monthStats.absent}
              </span>
            </div>

            {/* Full Day Leave */}
            <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <CalendarCheck size={16} />
                </div>

                <span className="text-xs font-medium text-gray-600">
                  Full Day Leave
                </span>
              </div>

              <span className="text-sm font-bold text-gray-800">
                {monthStats.leave}
              </span>
            </div>

            {/* Half Day Leave */}
            <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                  <Sun size={16} />
                </div>

                <span className="text-xs font-medium text-gray-600">
                  Half Day Leave
                </span>
              </div>

              <span className="text-sm font-bold text-gray-800">
                {monthStats.halfDayLeave}
              </span>
            </div>

            {/* Hourly Leave */}
            <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                  <CalendarClock size={16} />
                </div>

                <span className="text-xs font-medium text-gray-600">
                  Hourly Leave
                </span>
              </div>

              <span className="text-sm font-bold text-gray-800">
                {monthStats.partialLeave}
              </span>
            </div>
          </div>

          {/* Selected Date */}
          <div className="mt-5 border-t border-gray-200 pt-4">
            <div className="flex items-center gap-2">
              <CalendarCheck size={16} className="text-[#2E3192]" />

              <h3 className="text-sm font-bold text-gray-800">
                Selected Date
              </h3>
            </div>

            <p className="mt-2 text-xs font-medium text-gray-500">
              {formatDisplayDate(activeDate)}
            </p>

            <div className="mt-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <Users size={14} />
                Total Records
              </span>

              <span className="text-sm font-bold text-gray-800">
                {selectedRecords.length}
              </span>
            </div>

            {selectedRecords.length > 0 ? (
              <div className="mt-3 space-y-2">
                {selectedRecords.slice(0, 4).map((record) => (
                  <div
                    key={`${record.employee_uuid || record.employee?.id || record.id}-${record.attendance_date}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white p-2.5"
                  >
                    <span className="min-w-0 truncate text-xs font-medium text-gray-700">
                      {record.employee
                        ? `${record.employee.first_name} ${record.employee.last_name}`
                        : "Employee"}
                    </span>

                    <span
                      className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold ${
                        STATUS_CONFIG[record.status].light
                      }`}
                    >
                      {STATUS_CONFIG[record.status].label}
                    </span>
                  </div>
                ))}

                {selectedRecords.length > 4 && (
                  <p className="text-center text-[11px] text-gray-400">
                    +{selectedRecords.length - 4} more records
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-3 rounded-lg border border-dashed border-gray-200 bg-white px-3 py-5 text-center">
                <CircleCheck
                  size={20}
                  className="mx-auto text-gray-300"
                />

                <p className="mt-2 text-xs text-gray-400">
                  No attendance records for this date.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
