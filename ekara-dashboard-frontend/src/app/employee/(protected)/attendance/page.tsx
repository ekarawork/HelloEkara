
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import * as XLSX from "xlsx";

import {
  RefreshCw,
  CalendarDays,
  Clock3,
  ClipboardList,
  Download,
  CalendarRange,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

import EmployeeTodayAttendance from "@/src/components/employee/attendance/EmployeeTodayAttendance";
import EmployeeAttendanceTimer from "@/src/components/employee/attendance/EmployeeAttendanceTimer";
import EmployeeAttendanceActions from "@/src/components/employee/attendance/EmployeeAttendanceActions";
import EmployeeAttendanceStats from "@/src/components/employee/attendance/EmployeeAttendanceStats";
import EmployeeAttendanceCalendar from "@/src/components/employee/attendance/EmployeeAttendanceCalendar";
import EmployeeAttendanceHistory from "@/src/components/employee/attendance/EmployeeAttendanceHistory";
import AttendancePeriodPicker from "@/src/components/employee/attendance/AttendancePeriodPicker";
import useEmployeeAttendance from "@/src/hooks/employee/useEmployeeAttendance";

import type {
  TodayEmployeeAttendanceData,
  EmployeeAttendanceHistoryRow,
} from "@/src/types/employee/attendance.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   ANIMATION VARIANTS
========================================================= */

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

const headerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

/* =========================================================
   TYPES
========================================================= */

type AttendanceRangeType =
  | "DAY"
  | "MONTH"
  | "YEAR"
  | "CUSTOM";

/* =========================================================
   HELPERS
========================================================= */

const getInitialTodayAttendance = (): TodayEmployeeAttendanceData => ({
  status: "NOT_STARTED",
  attendance_date: "",
  attendance: null,
  sessions: [],
  total_working_seconds: 0,
  first_check_in_at: null,
  last_check_out_at: null,
});

const getLocalDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getMonthStart = (date: Date): string => {
  const firstDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    1
  );

  return getLocalDateString(firstDay);
};

const getMonthEnd = (date: Date): string => {
  const lastDay = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0
  );

  return getLocalDateString(lastDay);
};

const getYearStart = (year: number): string => {
  return `${year}-01-01`;
};

const getYearEnd = (year: number): string => {
  return `${year}-12-31`;
};

/* =========================================================
   PAGE
========================================================= */

export default function EmployeeAttendancePage() {
  /* =======================================================
     API HOOK
  ======================================================= */

  const {
    checkInEmployee,
    checkOutEmployee,
    getTodayEmployeeAttendance,
    getEmployeeAttendanceHistory,
    exportEmployeeAttendance,

    isLoading,
    isHistoryLoading,
    isCheckingIn,
    isCheckingOut,
    isExporting,
  } = useEmployeeAttendance();

  /* =======================================================
     STATE
  ======================================================= */

  const today = useMemo(() => new Date(), []);

  const [todayAttendance, setTodayAttendance] =
    useState<TodayEmployeeAttendanceData>(
      getInitialTodayAttendance
    );

  const [attendanceRecords, setAttendanceRecords] =
    useState<EmployeeAttendanceHistoryRow[]>([]);

  const [hasLoadedToday, setHasLoadedToday] =
    useState(false);

  const [rangeType, setRangeType] =
    useState<AttendanceRangeType>("MONTH");

  const [selectedDate, setSelectedDate] =
    useState(getLocalDateString(today));

  const [selectedYear, setSelectedYear] =
    useState(String(today.getFullYear()));

  const [customStartDate, setCustomStartDate] =
    useState(getMonthStart(today));

  const [customEndDate, setCustomEndDate] =
    useState(getMonthEnd(today));

  /* =======================================================
     SELECTED DATE RANGE
  ======================================================= */

  const selectedRange = useMemo(() => {
    switch (rangeType) {
      case "DAY":
        return {
          start_date: selectedDate,
          end_date: selectedDate,
        };

      case "MONTH": {
        const date = new Date(`${selectedDate}T12:00:00`);

        return {
          start_date: getMonthStart(date),
          end_date: getMonthEnd(date),
        };
      }

      case "YEAR": {
        const year = Number(selectedYear);

        return {
          start_date: getYearStart(year),
          end_date: getYearEnd(year),
        };
      }

      case "CUSTOM":
        return {
          start_date: customStartDate,
          end_date: customEndDate,
        };

      default:
        return {
          start_date: getMonthStart(today),
          end_date: getMonthEnd(today),
        };
    }
  }, [
    rangeType,
    selectedDate,
    selectedYear,
    customStartDate,
    customEndDate,
    today,
  ]);

  const isCustomRangeValid =
    Boolean(customStartDate) &&
    Boolean(customEndDate) &&
    customStartDate <= customEndDate;

  /* =======================================================
     LOAD ATTENDANCE DATA
  ======================================================= */

  const loadAttendanceData = useCallback(async () => {
    const todayPromise = getTodayEmployeeAttendance();

    const historyPromise = isCustomRangeValid
      ? getEmployeeAttendanceHistory({
          start_date: selectedRange.start_date,
          end_date: selectedRange.end_date,
          limit: 100,
          offset: 0,
        })
      : Promise.resolve(null);

    const [todayResult, historyResult] = await Promise.all([
      todayPromise,
      historyPromise,
    ]);

    if (todayResult) {
      setTodayAttendance(todayResult);
      setHasLoadedToday(true);
    }

    if (historyResult) {
      setAttendanceRecords(historyResult.rows ?? []);
    }
  }, [
    getTodayEmployeeAttendance,
    getEmployeeAttendanceHistory,
    selectedRange.start_date,
    selectedRange.end_date,
    isCustomRangeValid,
  ]);

  /* =======================================================
     INITIAL LOAD + RANGE CHANGE
  ======================================================= */

  useEffect(() => {
    void loadAttendanceData();
  }, [loadAttendanceData]);

  /* =======================================================
     ACTIVE SESSION
  ======================================================= */

  const activeSession = useMemo(() => {
    return (
      todayAttendance.sessions?.find(
        (session) => session.check_out_at === null
      ) ?? null
    );
  }, [todayAttendance.sessions]);

  /* =======================================================
     CHECK IN
  ======================================================= */

  const handleCheckIn = useCallback(async () => {
    if (
      !hasLoadedToday ||
      todayAttendance.status === "WORKING"
    ) {
      return;
    }

    const result = await checkInEmployee();

    if (result) {
      await loadAttendanceData();
    }
  }, [
    hasLoadedToday,
    todayAttendance.status,
    checkInEmployee,
    loadAttendanceData,
  ]);

  /* =======================================================
     CHECK OUT
  ======================================================= */

  const handleCheckOut = useCallback(async () => {
    if (
      !hasLoadedToday ||
      todayAttendance.status !== "WORKING"
    ) {
      return;
    }

    const result = await checkOutEmployee();

    if (result) {
      await loadAttendanceData();
    }
  }, [
    hasLoadedToday,
    todayAttendance.status,
    checkOutEmployee,
    loadAttendanceData,
  ]);

  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh = useCallback(async () => {
    await loadAttendanceData();
  }, [loadAttendanceData]);

  /* =======================================================
     EXPORT ATTENDANCE EXCEL
  ======================================================= */

  const handleExportAttendance = useCallback(async () => {
    if (!isCustomRangeValid) {
      return;
    }

    try {
      const result = await exportEmployeeAttendance({
        start_date: selectedRange.start_date,
        end_date: selectedRange.end_date,
      });

      if (!result || !result.rows) {
        return;
      }

      const excelData = result.rows.map((record) => ({
        "Attendance Date": record.attendance_date,
        "Attendance Status": record.status,
        "First Check In": record.first_check_in_at
          ? new Date(record.first_check_in_at).toLocaleString("en-IN")
          : "-",
        "Last Check Out": record.last_check_out_at
          ? new Date(record.last_check_out_at).toLocaleString("en-IN")
          : "-",
        "Total Working Hours": (
          (record.total_working_seconds ?? 0) / 3600
        ).toFixed(2),
        "Approved Leave Details": record.leave
          ? JSON.stringify(record.leave)
          : "-",
        Sessions: record.sessions?.length
          ? record.sessions
              .map((session, index) => {
                const checkIn = session.check_in_at
                  ? new Date(session.check_in_at).toLocaleString("en-IN")
                  : "-";

                const checkOut = session.check_out_at
                  ? new Date(session.check_out_at).toLocaleString("en-IN")
                  : "Not Checked Out";

                return `Session ${index + 1}: ${checkIn} - ${checkOut}`;
              })
              .join("\n")
          : "-",
      }));

      const worksheet = XLSX.utils.json_to_sheet(excelData);

      worksheet["!cols"] = [
        { wch: 16 },
        { wch: 20 },
        { wch: 25 },
        { wch: 25 },
        { wch: 20 },
        { wch: 35 },
        { wch: 55 },
      ];

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Attendance"
      );

      const fileName =
        `Employee_Attendance_${result.start_date}_to_${result.end_date}.xlsx`;

      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error("Attendance export failed:", error);
    }
  }, [
    exportEmployeeAttendance,
    selectedRange.start_date,
    selectedRange.end_date,
    isCustomRangeValid,
  ]);

  /* =======================================================
     DISPLAY VALUES
  ======================================================= */

  const formattedTodayAttendance = useMemo(() => {
    return {
      ...todayAttendance,
      total_working_seconds: Math.max(
        0,
        todayAttendance.total_working_seconds ?? 0
      ),
    };
  }, [todayAttendance]);

  const completedWorkingSeconds =
    formattedTodayAttendance.total_working_seconds;

  const activeSessionCheckInAt =
    activeSession?.check_in_at ?? null;

  /* =======================================================
     ATTENDANCE STATISTICS
  ======================================================= */

  const attendanceStats = useMemo(() => {
    const presentDays = attendanceRecords.filter(
      (record) =>
        record.status === "WORKING" ||
        record.status === "COMPLETED"
    ).length;

    const absentDays = attendanceRecords.filter(
      (record) => record.status === "ABSENT"
    ).length;

    const totalWorkingSeconds = attendanceRecords.reduce(
      (total, record) =>
        total + (record.total_working_seconds ?? 0),
      0
    );

    const totalMinutes = Math.floor(
      totalWorkingSeconds / 60
    );

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const totalWorkingDays = presentDays + absentDays;

    const attendancePercentage =
      totalWorkingDays > 0
        ? (presentDays / totalWorkingDays) * 100
        : 0;

    return {
      presentDays,
      absentDays,
      lateDays: 0,
      totalWorkingHours: `${hours}h ${String(minutes).padStart(2, "0")}m`,
      attendancePercentage,
    };
  }, [attendanceRecords]);

  /* =======================================================
     RANGE HANDLERS
  ======================================================= */

  const handleRangeTypeChange = (
    value: AttendanceRangeType
  ) => {
    setRangeType(value);
  };

  /* =======================================================
     DISPLAY DATE
  ======================================================= */

  const todayDate = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  );

  const isRefreshing = isLoading || isHistoryLoading;

  /* =======================================================
     SHARED INPUT STYLES
  ======================================================= */

  const dateInputClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 shadow-sm outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#2E3192] focus:ring-4 focus:ring-[#2E3192]/[0.07]";

  const labelClass =
    "mb-2 block text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:text-[11px]";

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div
        className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}
      >
        <EmployeeNavbar />

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-4 py-5 sm:px-5 lg:px-6 lg:py-6"
          >
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <CalendarDays
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Attendance & Time Tracking
                  </h1>

                  <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-sm">
                    Manage your daily attendance and working hours.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">

                <div className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[11px] font-medium text-slate-600 shadow-sm sm:text-xs">
                  <CalendarDays
                    size={15}
                    className="text-[#2E3192]"
                    strokeWidth={1.8}
                  />

                  <span>{todayDate}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void handleRefresh();
                  }}
                  disabled={isRefreshing}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={15}
                    strokeWidth={2}
                    className={isRefreshing ? "animate-spin" : ""}
                  />

                  <span>
                    {isRefreshing ? "Refreshing..." : "Refresh"}
                  </span>
                </button>
              </div>
            </div>
          </motion.header>

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-4 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-6 lg:pt-7">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full space-y-5 lg:space-y-6"
            >


{/* =============================================
    TODAY'S ATTENDANCE + TIME TRACKING + ACTION
============================================= */}

<motion.div variants={itemVariants}>
  {!hasLoadedToday ? (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[0_4px_20px_rgba(15,23,42,0.035)]">

      {isLoading ? (
        <>
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-[#2E3192]" />

          <p className="text-xs font-medium text-slate-600 sm:text-sm">
            Loading today's attendance...
          </p>
        </>
      ) : (
        <>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
            <Clock3 size={22} />
          </div>

          <p className="mt-3 text-sm font-semibold text-slate-700">
            Unable to load today's attendance.
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Please refresh and try again.
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#252879] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={14} />
            Try Again
          </button>
        </>
      )}
    </div>
  ) : (
    <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">

      {/* LEFT SIDE: TODAY'S ATTENDANCE + TIME TRACKING */}

      <div className="flex min-w-0 flex-col gap-5">

        <EmployeeTodayAttendance
          attendance={formattedTodayAttendance}
        />

        <EmployeeAttendanceTimer
          workingSeconds={completedWorkingSeconds}
          activeSessionCheckInAt={activeSessionCheckInAt}
          dailyTargetHours={8}
          status={todayAttendance.status}
        />

      </div>

      {/* RIGHT SIDE: ATTENDANCE ACTION */}

      <div className="min-w-0">
        <EmployeeAttendanceActions
          status={todayAttendance.status}
          onCheckIn={handleCheckIn}
          onCheckOut={handleCheckOut}
          isCheckingIn={isCheckingIn}
          isCheckingOut={isCheckingOut}
        />
      </div>

    </div>
  )}
</motion.div>


              {/* =============================================
                  MONTHLY ATTENDANCE STATS
              ============================================= */}

              <motion.div variants={itemVariants}>
                <EmployeeAttendanceStats
                  presentDays={attendanceStats.presentDays}
                  absentDays={attendanceStats.absentDays}
                  lateDays={attendanceStats.lateDays}
                  totalWorkingHours={attendanceStats.totalWorkingHours}
                  attendancePercentage={attendanceStats.attendancePercentage}
                  isLoading={isHistoryLoading}
                />
              </motion.div>

              {/* =============================================
                  ATTENDANCE DATE RANGE FILTER
              ============================================= */}

              <motion.section
                variants={itemVariants}
                className="overflow-visible rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]"
              >

                {/* SECTION HEADER */}

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">

                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                      <ClipboardList size={19} />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold tracking-tight text-slate-800 sm:text-base">
                        Attendance Records
                      </h2>

                      <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                        Select a date range to view your attendance and approved leaves.
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                    <CalendarRange
                      size={14}
                      className="text-[#2E3192]"
                    />

                    <span className="text-[10px] font-semibold text-slate-600">
                      Date Range
                    </span>
                  </div>
                </div>

                <div className="space-y-5 p-4 sm:p-5">

                  {/* RANGE TYPE */}

                  <div>
                    <label className={labelClass}>
                      Select Attendance Period
                    </label>

                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">

                      {([
                        { value: "DAY", label: "Single Day" },
                        { value: "MONTH", label: "Full Month" },
                        { value: "YEAR", label: "Full Year" },
                        { value: "CUSTOM", label: "Custom Range" },
                      ] as const).map((item) => {
                        const isActive = rangeType === item.value;

                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() =>
                              handleRangeTypeChange(item.value)
                            }
                            className={`inline-flex h-10 items-center justify-center rounded-xl border px-3 text-[10px] font-semibold transition-all duration-200 active:scale-[0.98] sm:px-4 sm:text-xs ${
                              isActive
                                ? "border-[#2E3192] bg-[#2E3192] text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)]"
                                : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>


{/* RANGE INPUTS */}

<AttendancePeriodPicker
  rangeType={rangeType}
  selectedDate={selectedDate}
  selectedYear={selectedYear}
  customStartDate={customStartDate}
  customEndDate={customEndDate}
  today={today}
  onSelectedDateChange={setSelectedDate}
  onSelectedYearChange={setSelectedYear}
  onCustomStartDateChange={setCustomStartDate}
  onCustomEndDateChange={setCustomEndDate}
/>


                  {/* SELECTED RANGE + EXPORT */}

                  <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="min-w-0 space-y-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Selected Date Range
                      </p>

                      <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2">
                        <CalendarDays
                          size={14}
                          className="shrink-0 text-[#2E3192]"
                        />

                        <span className="text-[10px] font-semibold text-[#2E3192] sm:text-xs">
                          {selectedRange.start_date}
                          {" — "}
                          {selectedRange.end_date}
                        </span>
                      </div>

                      {rangeType === "CUSTOM" && !isCustomRangeValid && (
                        <p className="text-[10px] font-medium text-rose-600">
                          Please select a valid date range.
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleExportAttendance}
                      disabled={!isCustomRangeValid || isExporting}
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(46,49,146,0.18)] transition-all duration-200 hover:bg-[#252879] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isExporting ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Exporting...
                        </>
                      ) : (
                        <>
                          <Download size={15} />
                          Export Excel
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.section>

              {/* =============================================
                  ATTENDANCE CALENDAR
              ============================================= */}

              <motion.div variants={itemVariants}>
                <EmployeeAttendanceCalendar
                  attendanceData={attendanceRecords}
                  isLoading={isHistoryLoading}
                />
              </motion.div>

              {/* =============================================
                  ATTENDANCE HISTORY
              ============================================= */}

              <motion.div variants={itemVariants}>
                <EmployeeAttendanceHistory
                  records={attendanceRecords}
                  isLoading={isHistoryLoading}
                />
              </motion.div>

            </motion.div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}