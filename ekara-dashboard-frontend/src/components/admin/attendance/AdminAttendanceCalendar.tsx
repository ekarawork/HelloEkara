
"use client";

import { useEffect, useMemo, useState } from "react";

import { Poppins } from "next/font/google";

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
  LoaderCircle,
} from "lucide-react";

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

/* =========================================================
   STATUS CONFIG
========================================================= */

const STATUS_CONFIG: Record<
  AdminCalendarAttendanceStatus,
  {
    label: string;
    color: string;
    background: string;
    border: string;
    dot: string;
    icon: string;
  }
> = {
  WORKING: {
    label: "Working",
    color: "text-emerald-700",
    background: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    icon: "bg-emerald-50 text-emerald-600",
  },

  COMPLETED: {
    label: "Present",
    color: "text-blue-700",
    background: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-500",
    icon: "bg-blue-50 text-blue-600",
  },

  ABSENT: {
    label: "Absent",
    color: "text-rose-700",
    background: "bg-rose-50",
    border: "border-rose-200",
    dot: "bg-rose-500",
    icon: "bg-rose-50 text-rose-600",
  },

  LEAVE: {
    label: "On Leave",
    color: "text-amber-700",
    background: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
    icon: "bg-amber-50 text-amber-600",
  },

  HALF_DAY_LEAVE: {
    label: "Half Day",
    color: "text-orange-700",
    background: "bg-orange-50",
    border: "border-orange-200",
    dot: "bg-orange-500",
    icon: "bg-orange-50 text-orange-600",
  },

  PARTIAL_LEAVE: {
    label: "Hourly Leave",
    color: "text-violet-700",
    background: "bg-violet-50",
    border: "border-violet-200",
    dot: "bg-violet-500",
    icon: "bg-violet-50 text-violet-600",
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
    weekday: "long",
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
   LOADING SKELETON
========================================================= */

function CalendarSkeleton() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {WEEK_DAYS.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-[9px] font-bold text-slate-300"
          >
            {day}
          </div>
        ))}

        {Array.from({ length: 42 }).map((_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse rounded-xl bg-slate-100 sm:h-16"
          />
        ))}
      </div>
    </div>
  );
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

  /* =======================================================
     SYNC VISIBLE MONTH
  ======================================================= */

  useEffect(() => {
    if (!selectedDate) return;

    setVisibleMonth(getMonthFromDate(selectedDate));
  }, [selectedDate]);

  /* =======================================================
     MONTH INFORMATION
  ======================================================= */

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const monthLabel = visibleMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  /* =======================================================
     GROUP ATTENDANCE BY DATE
  ======================================================= */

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

  /* =======================================================
     CALENDAR DAYS
  ======================================================= */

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

  /* =======================================================
     MONTH RECORDS
  ======================================================= */

  const monthRecords = useMemo(() => {
    const monthPrefix = `${year}-${String(month + 1).padStart(
      2,
      "0"
    )}`;

    return attendanceData.filter((record) =>
      record.attendance_date.startsWith(monthPrefix)
    );
  }, [attendanceData, year, month]);

  /* =======================================================
     MONTH STATISTICS
  ======================================================= */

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

  /* =======================================================
     SELECTED DATE RECORDS
  ======================================================= */

  const selectedRecords = attendanceByDate[activeDate] || [];

  /* =======================================================
     DATE SELECT
  ======================================================= */

  const handleDateSelect = (date: string) => {
    setInternalSelectedDate(date);
    onDateSelect?.(date);
  };

  /* =======================================================
     MONTH NAVIGATION
  ======================================================= */

  const changeMonth = (direction: number) => {
    setVisibleMonth((previous) => {
      return new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      );
    });
  };

  const goToToday = () => {
    setVisibleMonth(getMonthFromDate(today));
    handleDateSelect(today);
  };

  /* =======================================================
     SUMMARY CONFIG
  ======================================================= */

  const summaryItems = [
    {
      label: "Present Records",
      value: monthStats.present,
      icon: <UserCheck size={16} />,
      color: "bg-blue-50 text-blue-600",
      border: "hover:border-blue-200",
    },
    {
      label: "Working Records",
      value: monthStats.working,
      icon: <Clock3 size={16} />,
      color: "bg-emerald-50 text-emerald-600",
      border: "hover:border-emerald-200",
    },
    {
      label: "Absent Records",
      value: monthStats.absent,
      icon: <UserX size={16} />,
      color: "bg-rose-50 text-rose-600",
      border: "hover:border-rose-200",
    },
    {
      label: "Full Day Leave",
      value: monthStats.leave,
      icon: <CalendarCheck size={16} />,
      color: "bg-amber-50 text-amber-600",
      border: "hover:border-amber-200",
    },
    {
      label: "Half Day Leave",
      value: monthStats.halfDayLeave,
      icon: <Sun size={16} />,
      color: "bg-orange-50 text-orange-600",
      border: "hover:border-orange-200",
    },
    {
      label: "Hourly Leave",
      value: monthStats.partialLeave,
      icon: <CalendarClock size={16} />,
      color: "bg-violet-50 text-violet-600",
      border: "hover:border-violet-200",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]`}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">

        <div className="flex min-w-0 items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <CalendarDays size={20} strokeWidth={1.8} />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              Attendance Calendar
            </h2>

            <p className="mt-0.5 text-[10px] font-medium text-slate-500 sm:text-[11px]">
              Monthly employee attendance overview.
            </p>
          </div>

        </div>

        <div className="flex items-center gap-2">

          <span className="hidden text-[10px] font-medium text-slate-400 sm:block">
            {monthRecords.length} Total Records
          </span>

          <button
            type="button"
            onClick={goToToday}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-[10px] font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-[0.98] sm:text-xs"
          >
            <CalendarCheck size={14} />
            Today
          </button>

        </div>

      </div>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <div className="grid min-w-0 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_290px]">

        {/* ===================================================
            CALENDAR PANEL
        =================================================== */}

        <div className="min-w-0 p-3.5 sm:p-5">

          {/* MONTH NAVIGATION */}

          <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-2">

            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent bg-white text-slate-500 shadow-sm transition-all hover:border-indigo-100 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95"
            >
              <ChevronLeft size={19} />
            </button>

            <div className="text-center">
              <h3 className="text-sm font-bold tracking-tight text-slate-800 sm:text-base">
                {monthLabel}
              </h3>

              <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                Monthly Attendance
              </p>
            </div>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent bg-white text-slate-500 shadow-sm transition-all hover:border-indigo-100 hover:bg-indigo-50 hover:text-[#2E3192] active:scale-95"
            >
              <ChevronRight size={19} />
            </button>

          </div>

          {/* LEGEND */}

          <div className="mb-4 flex flex-wrap items-center gap-x-3.5 gap-y-2">

            {Object.entries(STATUS_CONFIG).map(([key, value]) => (
              <div
                key={key}
                className="flex items-center gap-1.5"
              >
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${value.dot}`}
                />

                <span className="text-[9px] font-medium text-slate-500 sm:text-[10px]">
                  {value.label}
                </span>
              </div>
            ))}

          </div>

          {/* CALENDAR GRID */}

          <div className="relative min-w-0">

            {isLoading ? (

              <CalendarSkeleton />

            ) : (

              <>
                {/* WEEK DAYS */}

                <div className="mb-2 grid grid-cols-7 gap-1.5 sm:gap-2">
                  {WEEK_DAYS.map((day) => (
                    <div
                      key={day}
                      className="py-2 text-center text-[9px] font-bold uppercase tracking-wide text-slate-400 sm:text-[10px]"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* CALENDAR DAYS */}

                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">

                  {calendarDays.map((calendarDay) => {
                    const records =
                      attendanceByDate[calendarDay.date] || [];

                    const isSelected =
                      activeDate === calendarDay.date;

                    const isToday =
                      today === calendarDay.date;

                    const completed = records.some(
                      (record) => record.status === "COMPLETED"
                    );

                    const working = records.some(
                      (record) => record.status === "WORKING"
                    );

                    const absent = records.some(
                      (record) => record.status === "ABSENT"
                    );

                    const leave = records.some(
                      (record) => record.status === "LEAVE"
                    );

                    const halfDayLeave = records.some(
                      (record) => record.status === "HALF_DAY_LEAVE"
                    );

                    const partialLeave = records.some(
                      (record) => record.status === "PARTIAL_LEAVE"
                    );

                    return (
                      <button
                        key={calendarDay.date}
                        type="button"
                        onClick={() =>
                          handleDateSelect(calendarDay.date)
                        }
                        aria-label={`${calendarDay.date}, ${records.length} attendance records`}
                        aria-pressed={isSelected}
                        className={`relative flex min-h-[55px] min-w-0 flex-col items-center justify-center rounded-xl border p-1 transition-all duration-200 sm:min-h-[76px] sm:p-2 ${
                          isSelected
                            ? "border-[#2E3192] bg-[#2E3192] text-white shadow-[0_4px_12px_rgba(46,49,146,0.22)]"
                            : "border-slate-100 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50/40"
                        } ${
                          !calendarDay.isCurrentMonth
                            ? "opacity-35"
                            : ""
                        } ${
                          isToday && !isSelected
                            ? "ring-2 ring-inset ring-[#2E3192]/30"
                            : ""
                        }`}
                      >

                        <span className="text-[10px] font-semibold sm:text-sm">
                          {calendarDay.day}
                        </span>

                        {records.length > 0 && (
                          <>
                            <div className="mt-1.5 flex min-h-[6px] flex-wrap items-center justify-center gap-1">

                              {completed && (
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                  isSelected ? "bg-white" : "bg-blue-500"
                                }`} />
                              )}

                              {working && (
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                  isSelected ? "bg-white" : "bg-emerald-500"
                                }`} />
                              )}

                              {absent && (
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                  isSelected ? "bg-white" : "bg-rose-500"
                                }`} />
                              )}

                              {leave && (
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                  isSelected ? "bg-white" : "bg-amber-500"
                                }`} />
                              )}

                              {halfDayLeave && (
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                  isSelected ? "bg-white" : "bg-orange-500"
                                }`} />
                              )}

                              {partialLeave && (
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                  isSelected ? "bg-white" : "bg-violet-500"
                                }`} />
                              )}

                            </div>

                            <span className={`mt-1 text-[8px] font-medium sm:text-[9px] ${
                              isSelected
                                ? "text-indigo-100"
                                : "text-slate-400"
                            }`}>
                              {records.length} Records
                            </span>
                          </>
                        )}

                      </button>
                    );
                  })}

                </div>
              </>

            )}

          </div>

          {/* =================================================
              SELECTED DATE DETAILS
          ================================================= */}

          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">

            {/* DETAILS HEADER */}

            <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">

              <div className="flex min-w-0 items-center gap-2.5">

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                  <CalendarDays size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-[9px] font-medium text-slate-400">
                    Selected Date
                  </p>

                  <h3 className="mt-0.5 break-words text-xs font-bold text-slate-800 sm:text-sm">
                    {formatDisplayDate(activeDate)}
                  </h3>
                </div>

              </div>

              <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[9px] font-semibold text-[#2E3192]">
                <Users size={12} />
                {selectedRecords.length} Records
              </span>

            </div>

            {/* DETAILS BODY */}

            <div className="p-3.5 sm:p-4">

              {selectedRecords.length > 0 ? (

                <div className="space-y-2">

                  {selectedRecords.map((record) => {
                    const config = STATUS_CONFIG[record.status];

                    const employeeName = record.employee
                      ? `${record.employee.first_name} ${record.employee.last_name}`.trim()
                      : "Employee";

                    return (
                      <div
                        key={`${record.employee_uuid || record.employee?.id || record.id}-${record.attendance_date}`}
                        className="flex min-w-0 flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition-all duration-200 hover:border-indigo-100 hover:bg-white hover:shadow-sm min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between"
                      >

                        <div className="flex min-w-0 items-center gap-2.5">

                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-100 bg-white text-[#2E3192]">
                            <Users size={16} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-[10px] font-semibold text-slate-800 sm:text-xs">
                              {employeeName}
                            </p>

                            {record.employee?.employee_code && (
                              <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                                {record.employee.employee_code}
                              </p>
                            )}
                          </div>

                        </div>

                        <span
                          className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[9px] font-semibold ${config.background} ${config.color} ${config.border}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
                          {config.label}
                        </span>

                      </div>
                    );
                  })}

                </div>

              ) : (

                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/40 px-3 py-7 text-center">

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
                    <CircleCheck size={21} />
                  </div>

                  <p className="mt-3 text-[11px] font-semibold text-slate-600">
                    No Attendance Records
                  </p>

                  <p className="mt-1 text-[9px] font-medium text-slate-400">
                    No attendance record available for this date.
                  </p>

                </div>

              )}

            </div>

          </div>

        </div>

        {/* ===================================================
            RIGHT SUMMARY PANEL
        =================================================== */}

        <aside className="min-w-0 border-t border-slate-100 bg-slate-50/60 p-3.5 sm:p-5 xl:border-l xl:border-t-0">

          {/* SUMMARY HEADER */}

          <div className="flex items-center gap-2.5">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
              <ActivityIcon />
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-800 sm:text-sm">
                Monthly Summary
              </h3>

              <p className="mt-0.5 text-[9px] font-medium text-slate-400">
                {monthLabel} overview
              </p>
            </div>

          </div>

          {/* TOTAL RECORDS */}

          <div className="mt-4 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-white p-3.5">

            <p className="text-[9px] font-medium text-slate-500">
              Total Attendance Records
            </p>

            <div className="mt-1 flex items-end justify-between gap-2">

              <p className="text-2xl font-bold tabular-nums tracking-tight text-[#2E3192]">
                {monthStats.total}
              </p>

              <span className="mb-1 rounded-lg bg-white px-2 py-1 text-[9px] font-semibold text-[#2E3192] shadow-sm">
                This Month
              </span>

            </div>

          </div>

          {/* SUMMARY ITEMS */}

          <div className="mt-3 grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 xl:grid-cols-1">

            {summaryItems.map((item) => (
              <div
                key={item.label}
                className={`flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${item.border}`}
              >

                <div className="flex min-w-0 items-center gap-2.5">

                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.color}`}>
                    {item.icon}
                  </div>

                  <span className="min-w-0 text-[10px] font-medium text-slate-600">
                    {item.label}
                  </span>

                </div>

                <span className="text-sm font-bold tabular-nums text-slate-800">
                  {item.value}
                </span>

              </div>
            ))}

          </div>

          {/* SELECTED DATE SUMMARY */}

          <div className="mt-5 border-t border-slate-200 pt-4">

            <div className="flex items-center gap-2">
              <CalendarCheck size={16} className="text-[#2E3192]" />

              <h3 className="text-xs font-bold text-slate-800">
                Selected Date
              </h3>
            </div>

            <p className="mt-2 break-words text-[10px] font-medium leading-5 text-slate-500">
              {formatDisplayDate(activeDate)}
            </p>

            <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">

              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                <Users size={14} />
                Total Records
              </span>

              <span className="text-sm font-bold tabular-nums text-slate-800">
                {selectedRecords.length}
              </span>

            </div>

            {selectedRecords.length > 0 ? (

              <div className="mt-3 space-y-2">

                {selectedRecords.slice(0, 4).map((record) => {
                  const config = STATUS_CONFIG[record.status];

                  const employeeName = record.employee
                    ? `${record.employee.first_name} ${record.employee.last_name}`.trim()
                    : "Employee";

                  return (
                    <div
                      key={`${record.employee_uuid || record.employee?.id || record.id}-${record.attendance_date}`}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white p-2.5"
                    >

                      <span className="min-w-0 truncate text-[10px] font-semibold text-slate-700">
                        {employeeName}
                      </span>

                      <span
                        className={`shrink-0 rounded-md px-2 py-1 text-[8px] font-semibold ${config.background} ${config.color}`}
                      >
                        {config.label}
                      </span>

                    </div>
                  );
                })}

                {selectedRecords.length > 4 && (
                  <p className="pt-1 text-center text-[10px] font-medium text-slate-400">
                    +{selectedRecords.length - 4} more records
                  </p>
                )}

              </div>

            ) : (

              <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-white px-3 py-5 text-center">

                <CircleCheck
                  size={20}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-[10px] font-medium text-slate-400">
                  No attendance records for this date.
                </p>

              </div>

            )}

          </div>

        </aside>

      </div>

    </section>
  );
}

/* =========================================================
   SUMMARY ICON
========================================================= */

function ActivityIcon() {
  return <Clock3 size={18} strokeWidth={1.8} />;
}
