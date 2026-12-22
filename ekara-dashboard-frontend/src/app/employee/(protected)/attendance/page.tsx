
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as XLSX from "xlsx";
import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

import EmployeeAttendanceHeader from "@/src/components/employee/attendance/EmployeeAttendanceHeader";
import EmployeeTodayAttendance from "@/src/components/employee/attendance/EmployeeTodayAttendance";
import EmployeeAttendanceTimer from "@/src/components/employee/attendance/EmployeeAttendanceTimer";
import EmployeeAttendanceActions from "@/src/components/employee/attendance/EmployeeAttendanceActions";
import EmployeeAttendanceStats from "@/src/components/employee/attendance/EmployeeAttendanceStats";
import EmployeeAttendanceCalendar from "@/src/components/employee/attendance/EmployeeAttendanceCalendar";
import EmployeeAttendanceHistory from "@/src/components/employee/attendance/EmployeeAttendanceHistory";

import useEmployeeAttendance from "@/src/hooks/employee/useEmployeeAttendance";

import type {
  TodayEmployeeAttendanceData,
  EmployeeAttendanceHistoryRow,
} from "@/src/types/employee/attendance.types";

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

    const [todayResult, historyResult] =
      await Promise.all([
        todayPromise,
        historyPromise,
      ]);

    /* TODAY ATTENDANCE */

    if (todayResult) {
      setTodayAttendance(todayResult);
      setHasLoadedToday(true);
    }

    /* ATTENDANCE HISTORY */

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

  /* =========================================================
   EXPORT ATTENDANCE EXCEL
========================================================= */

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
      "Sessions": record.sessions?.length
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
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div className="min-h-screen bg-slate-50">

        <EmployeeNavbar />

        <main className="w-full bg-slate-50">

          {/* PAGE HEADER */}

          <header className="w-full px-4 pt-5 sm:px-5 lg:px-6 lg:pt-6">

            <EmployeeAttendanceHeader
              onRefresh={handleRefresh}
              isRefreshing={isLoading || isHistoryLoading}
            />

          </header>

          {/* MAIN CONTENT */}

          <section className="w-full px-4 pb-8 pt-5 sm:px-5 lg:px-6 lg:pt-6">

            <div className="space-y-5">

              {/* TODAY'S ATTENDANCE */}

              {!hasLoadedToday ? (

                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

                  {isLoading ? (
                    <>
                      <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

                      <p className="text-sm font-medium text-slate-600">
                        Loading today's attendance...
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-slate-700">
                        Unable to load today's attendance.
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Please refresh and try again.
                      </p>

                      <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={isLoading}
                        className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Try Again
                      </button>
                    </>
                  )}

                </div>

              ) : (

                <>
                  <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">

                    <div className="min-w-0">

                      <EmployeeTodayAttendance
                        attendance={formattedTodayAttendance}
                      />

                    </div>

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

                  {/* LIVE TIME TRACKING */}

                  <EmployeeAttendanceTimer
                    workingSeconds={completedWorkingSeconds}
                    activeSessionCheckInAt={activeSessionCheckInAt}
                    dailyTargetHours={8}
                    status={todayAttendance.status}
                  />
                </>

              )}

              {/* MONTHLY ATTENDANCE STATS */}

              <EmployeeAttendanceStats
  presentDays={attendanceStats.presentDays}
  absentDays={attendanceStats.absentDays}
  lateDays={attendanceStats.lateDays}
  totalWorkingHours={attendanceStats.totalWorkingHours}
  attendancePercentage={attendanceStats.attendancePercentage}
  isLoading={isHistoryLoading}
/>

              {/* ATTENDANCE DATE RANGE FILTER */}

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

                <div className="mb-4">
                  <h2 className="text-base font-bold text-slate-800">
                    Attendance Records
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Select a date range to view your attendance and approved leaves.
                  </p>
                </div>

                {/* RANGE TYPE */}

                <div className="flex flex-wrap gap-2">

                  {([
                    { value: "DAY", label: "Single Day" },
                    { value: "MONTH", label: "Full Month" },
                    { value: "YEAR", label: "Full Year" },
                    { value: "CUSTOM", label: "Custom Range" },
                  ] as const).map((item) => (

                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        handleRangeTypeChange(item.value)
                      }
                      className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                        rangeType === item.value
                          ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                          : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      }`}
                    >
                      {item.label}
                    </button>

                  ))}

                </div>

                {/* RANGE INPUTS */}

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                  {rangeType === "DAY" && (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        Select Date
                      </label>

                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(event) =>
                          setSelectedDate(event.target.value)
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  )}

                  {rangeType === "MONTH" && (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        Select Month
                      </label>

                      <input
                        type="month"
                        value={selectedDate.slice(0, 7)}
                        onChange={(event) => {
                          const value = event.target.value;

                          if (value) {
                            setSelectedDate(`${value}-01`);
                          }
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  )}

                  {rangeType === "YEAR" && (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        Select Year
                      </label>

                      <select
                        value={selectedYear}
                        onChange={(event) =>
                          setSelectedYear(event.target.value)
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      >
                        {Array.from(
                          { length: 10 },
                          (_, index) =>
                            today.getFullYear() - index
                        ).map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {rangeType === "CUSTOM" && (
                    <>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                          Start Date
                        </label>

                        <input
                          type="date"
                          value={customStartDate}
                          max={customEndDate || undefined}
                          onChange={(event) =>
                            setCustomStartDate(event.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                          End Date
                        </label>

                        <input
                          type="date"
                          value={customEndDate}
                          min={customStartDate || undefined}
                          onChange={(event) =>
                            setCustomEndDate(event.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                      </div>
                    </>
                  )}

                </div>

<div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

  <div className="flex flex-wrap items-center gap-2">

    <span className="text-xs font-medium text-slate-500">
      Showing:
    </span>

    <span className="rounded-md bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
      {selectedRange.start_date}
      {" — "}
      {selectedRange.end_date}
    </span>

    {rangeType === "CUSTOM" && !isCustomRangeValid && (
      <span className="text-xs font-medium text-red-600">
        Please select a valid date range.
      </span>
    )}

  </div>

  <button
    type="button"
    onClick={handleExportAttendance}
    disabled={!isCustomRangeValid || isExporting}
    className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {isExporting ? (
      <>
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        Exporting...
      </>
    ) : (
      <>
        <span>↓</span>
        Export Excel
      </>
    )}
  </button>

</div>

              </div>

              {/* ATTENDANCE CALENDAR */}

              <EmployeeAttendanceCalendar
                attendanceData={attendanceRecords}
                isLoading={isHistoryLoading}
              />

              {/* ATTENDANCE HISTORY */}

              <EmployeeAttendanceHistory
                records={attendanceRecords}
                isLoading={isHistoryLoading}
              />

            </div>

          </section>

        </main>

      </div>
    </ProtectedRoute>
  );
}
