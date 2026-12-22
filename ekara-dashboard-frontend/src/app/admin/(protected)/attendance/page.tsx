"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Download } from "lucide-react";
import * as XLSX from "xlsx";
import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import AdminAttendanceHeader from "@/src/components/admin/attendance/AdminAttendanceHeader";
import AdminAttendanceStats from "@/src/components/admin/attendance/AdminAttendanceStats";
import AdminAttendanceFilters from "@/src/components/admin/attendance/AdminAttendanceFilters";

import AdminAttendanceTable from "@/src/components/admin/attendance/AdminAttendanceTable";

import AdminAttendanceCalendar, {
  type AdminCalendarAttendanceRecord,
} from "@/src/components/admin/attendance/AdminAttendanceCalendar";

import AdminEmployeeAttendanceDetails, {
  type AdminEmployeeAttendanceRecord,
} from "@/src/components/admin/attendance/AdminEmployeeAttendanceDetails";

import AdminAttendanceHistory from "@/src/components/admin/attendance/AdminAttendanceHistory";

import type {
  AdminAttendanceStatus,
  AdminAttendanceHistoryRecord,
  AdminAttendanceRecord,
  AdminAttendanceTableRecord,
} from "@/src/types/admin/attendance.types";

import useAttendance from "@/src/hooks/admin/useAttendance";

/* =========================================================
   HELPERS
========================================================= */

const getTodayDate = () => {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
};

const getMonthDateRange = (date: string) => {
  const selected = new Date(`${date}T12:00:00+05:30`);

  const year = selected.getFullYear();
  const month = selected.getMonth();

  const startDate = new Date(year, month, 1);
  const endDate = new Date(year, month + 1, 0);

  const formatDate = (value: Date) => {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");

    return `${y}-${m}-${d}`;
  };

  return {
    start_date: formatDate(startDate),
    end_date: formatDate(endDate),
  };
};

/* =========================================================
   COMPONENT
========================================================= */

export default function AdminAttendancePage() {
  /* =========================================================
     API HOOK
  ========================================================= */

const {
  getAllAttendances,
  getAttendanceStats,
  getAttendanceCalendar,
  getAttendanceDetails,
  exportAttendance,
  isExporting,
} = useAttendance();

  /* =========================================================
     FILTER STATES
  ========================================================= */

  const [search, setSearch] = useState("");

  const [selectedDate, setSelectedDate] = useState(
    getTodayDate()
  );

  const [status, setStatus] = useState<
    AdminAttendanceStatus | "ALL"
  >("ALL");

  /* =========================================================
     DATA STATES
  ========================================================= */

  const [attendanceRecords, setAttendanceRecords] = useState<
    AdminAttendanceTableRecord[]
  >([]);

const [calendarSourceRecords, setCalendarSourceRecords] =
  useState<AdminAttendanceRecord[]>([]);

  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalPresent: 0,
    totalAbsent: 0,
    totalWorking: 0,
    totalCompleted: 0,

    // Approved Leave Statistics
    totalLeave: 0,
    totalHalfDayLeave: 0,
    totalPartialLeave: 0,
  });

  /* =========================================================
     LOADING STATES
  ========================================================= */

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);

  /* =========================================================
     DETAILS STATES
  ========================================================= */

  const [selectedAttendance, setSelectedAttendance] =
    useState<AdminEmployeeAttendanceRecord | null>(null);

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  /* =========================================================
     FETCH ATTENDANCE DATA
  ========================================================= */

const loadAttendanceData = useCallback(
  async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const calendarRange = getMonthDateRange(selectedDate);

      const listQuery = {
        page: 1,
        limit: 100,
        search: search.trim(),
        attendance_date: selectedDate,
        status,
        sortBy: "createdAt",
        sortOrder: "DESC" as const,
      };

      const statsQuery = {
        attendance_date: selectedDate,
      };

      const calendarQuery = {
        ...calendarRange,
      };

      const [
        attendanceResponse,
        statsResponse,
        calendarResponse,
      ] = await Promise.all([
        getAllAttendances(listQuery),
        getAttendanceStats(statsQuery),
        getAttendanceCalendar(calendarQuery),
      ]);

      /* =====================================================
         ATTENDANCE LIST
      ===================================================== */

      setAttendanceRecords(
        attendanceResponse?.rows ?? []
      );

      /* =====================================================
         ATTENDANCE STATISTICS
      ===================================================== */

      if (statsResponse) {
        setStats({
          totalEmployees:
            statsResponse.totalEmployees ?? 0,

          totalPresent:
            statsResponse.totalPresent ?? 0,

          totalAbsent:
            statsResponse.totalAbsent ?? 0,

          totalWorking:
            statsResponse.totalWorking ?? 0,

          totalCompleted:
            statsResponse.totalCompleted ?? 0,

          totalLeave:
            statsResponse.totalLeave ?? 0,

          totalHalfDayLeave:
            statsResponse.totalHalfDayLeave ?? 0,

          totalPartialLeave:
            statsResponse.totalPartialLeave ?? 0,
        });
      }

      /* =====================================================
         CALENDAR RECORDS
      ===================================================== */

      setCalendarSourceRecords(
        calendarResponse ?? []
      );
    } catch (error) {
      console.error(
        "Admin attendance data loading error:",
        error
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  },
  [
    getAllAttendances,
    getAttendanceStats,
    getAttendanceCalendar,
    selectedDate,
    search,
    status,
  ]
);

  /* =========================================================
     INITIAL LOAD AND FILTER CHANGE
  ========================================================= */

  useEffect(() => {
    loadAttendanceData();
  }, [loadAttendanceData]);

  /* =========================================================
   EXPORT ATTENDANCE TO EXCEL
========================================================= */

const handleExportAttendance = useCallback(async () => {
  try {
    const result = await exportAttendance({
      start_date: selectedDate,
      end_date: selectedDate,
      status,
      search: search.trim(),
    });

    if (!result || !result.rows.length) {
      return;
    }

    const excelData = result.rows.map((record) => {
      const employeeName = [
        record.employee?.first_name,
        record.employee?.last_name,
      ]
        .filter(Boolean)
        .join(" ");

      const workingHours =
        (record.total_working_seconds || 0) / 3600;

      const leaveDetails = record.leave
        ? [
            `Type: ${record.leave.leave_type}`,
            `Duration: ${record.leave.duration_type}`,
            `Start: ${record.leave.start_date}`,
            `End: ${record.leave.end_date}`,
            record.leave.half_day_session
              ? `Session: ${record.leave.half_day_session}`
              : "",
            record.leave.hours
              ? `Hours: ${record.leave.hours}`
              : "",
          ]
            .filter(Boolean)
            .join(" | ")
        : "";

      const sessions = (record.sessions || [])
        .map((session, index) => {
          const checkIn = session.check_in_at
            ? new Date(session.check_in_at).toLocaleString("en-IN")
            : "-";

          const checkOut = session.check_out_at
            ? new Date(session.check_out_at).toLocaleString("en-IN")
            : "Not checked out";

          const sessionHours =
            (session.working_seconds || 0) / 3600;

          return `Session ${index + 1}: ${checkIn} - ${checkOut} (${sessionHours.toFixed(2)} hrs)`;
        })
        .join("\n");

      return {
        "Attendance Date": record.attendance_date,

        "Employee Code":
          record.employee?.employee_code || "",

        "Employee Name": employeeName,

        "Email": record.employee?.email || "",

        "Department":
          record.employee?.department || "",

        "Designation":
          record.employee?.designation || "",

        "Attendance Status": record.status,

        "First Check In": record.first_check_in_at
          ? new Date(record.first_check_in_at).toLocaleString("en-IN")
          : "",

        "Last Check Out": record.last_check_out_at
          ? new Date(record.last_check_out_at).toLocaleString("en-IN")
          : "",

        "Total Working Hours": workingHours.toFixed(2),

        "Approved Leave Details": leaveDetails,

        "Attendance Sessions": sessions,
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(excelData);

    worksheet["!cols"] = [
      { wch: 16 },
      { wch: 16 },
      { wch: 24 },
      { wch: 30 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
      { wch: 25 },
      { wch: 25 },
      { wch: 20 },
      { wch: 45 },
      { wch: 65 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Attendance"
    );

    const fileName =
      `Admin_Attendance_${selectedDate}.xlsx`;

    XLSX.writeFile(workbook, fileName);

  } catch (error) {
    console.error(
      "Admin attendance export error:",
      error
    );
  }
}, [
  exportAttendance,
  selectedDate,
  status,
  search,
]);

  /* =========================================================
     REFRESH
  ========================================================= */

  const handleRefresh = useCallback(() => {
    loadAttendanceData(true);
  }, [loadAttendanceData]);

  /* =========================================================
     FILTER HANDLERS
  ========================================================= */

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
  }, []);

  const handleDateChange = useCallback((value: string) => {
    if (value) {
      setSelectedDate(value);
    }
  }, []);

  const handleStatusChange = useCallback((value: string) => {
    setStatus(value as AdminAttendanceStatus | "ALL");
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearch("");
    setSelectedDate(getTodayDate());
    setStatus("ALL");
  }, []);

  /* =========================================================
     CALENDAR DATA
  ========================================================= */

  const calendarRecords = useMemo<
    AdminCalendarAttendanceRecord[]
  >(() => {
    return calendarSourceRecords.map((record) => ({
      id: record.id,
      uuid: record.uuid,
      employee_uuid: record.employee_uuid,

      attendance_date: record.attendance_date || "",
      status: record.status,

      total_working_seconds:
        record.total_working_seconds || 0,

      leave: record.leave ?? null,

      employee: record.employee
        ? {
            id: record.employee.id,
            uuid: record.employee.uuid,
            first_name: record.employee.first_name,
            last_name: record.employee.last_name,
            employee_code: record.employee.employee_code,
          }
        : undefined,
    }));
  }, [calendarSourceRecords]);

  /* =========================================================
     HISTORY DATA
  ========================================================= */

  const historyRecords = useMemo<
    AdminAttendanceHistoryRecord[]
  >(() => {
    // Table records already extend AdminAttendanceRecord.
    // Preserve employee_id, leave, sessions and all other fields.
    return attendanceRecords;
  }, [attendanceRecords]);

  /* =========================================================
     MAP EMPLOYEE DATA
  ========================================================= */

  const mapAttendanceEmployee = (
    employee:
      | AdminAttendanceTableRecord["employee"]
      | undefined
  ): AdminEmployeeAttendanceRecord["employee"] => {
    if (!employee) return undefined;

    return {
      id: employee.id,
      uuid: employee.uuid,

      first_name: employee.first_name,
      last_name: employee.last_name,

      email: employee.email,
      employee_code: employee.employee_code,

      designation: employee.designation ?? undefined,
      department: employee.department ?? undefined,

      profile_image: employee.profile_image ?? null,
    };
  };

  /* =========================================================
     VIEW ATTENDANCE DETAILS
  ========================================================= */

  const handleViewDetails = useCallback(
    async (
      record:
        | AdminAttendanceTableRecord
        | AdminAttendanceHistoryRecord
    ) => {
      setIsDetailsOpen(true);
      setIsDetailsLoading(true);
      setSelectedAttendance(null);

      try {
        let attendanceData:
          | AdminAttendanceTableRecord
          | AdminAttendanceHistoryRecord;

        /*
          Actual attendance:
          Fetch details using attendance UUID.

          Leave-only record:
          Use row data directly because it may
          not have an attendance UUID.
        */

        if (record.uuid) {
          const response = await getAttendanceDetails(
            record.uuid
          );

          attendanceData = response
            ? {
                ...record,
                ...response,

                // Preserve leave data from list if details
                // endpoint does not include it.
                leave:
                  response.leave ?? record.leave ?? null,

                employee:
                  response.employee ?? record.employee,
              } as AdminAttendanceTableRecord
            : record;
        } else {
          attendanceData = record;
        }

        const attendance: AdminEmployeeAttendanceRecord = {
          id: attendanceData.id,
          uuid: attendanceData.uuid || "",

          attendance_date:
            attendanceData.attendance_date || "",

          status: attendanceData.status,

          total_working_seconds:
            attendanceData.total_working_seconds || 0,

          first_check_in_at:
            attendanceData.first_check_in_at ?? null,

          last_check_out_at:
            attendanceData.last_check_out_at ?? null,

          sessions: attendanceData.sessions || [],

          employee: mapAttendanceEmployee(
            attendanceData.employee || record.employee
          ),

          leave: attendanceData.leave ?? null,
        };

        setSelectedAttendance(attendance);
      } catch (error) {
        console.error(
          "Attendance details loading error:",
          error
        );

        /*
          Fallback:
          Show available record data when details API fails.
        */

        const attendance: AdminEmployeeAttendanceRecord = {
          id: record.id,
          uuid: record.uuid || "",

          attendance_date:
            record.attendance_date || "",

          status: record.status,

          total_working_seconds:
            record.total_working_seconds || 0,

          first_check_in_at:
            record.first_check_in_at ?? null,

          last_check_out_at:
            record.last_check_out_at ?? null,

          sessions: record.sessions || [],

          employee: mapAttendanceEmployee(record.employee),

          leave: record.leave ?? null,
        };

        setSelectedAttendance(attendance);
      } finally {
        setIsDetailsLoading(false);
      }
    },
    [getAttendanceDetails]
  );

  /* =========================================================
     CLOSE DETAILS
  ========================================================= */

  const handleCloseDetails = useCallback(() => {
    setIsDetailsOpen(false);
    setSelectedAttendance(null);
  }, []);

  /* =========================================================
     CALENDAR DATE SELECT
  ========================================================= */

  const handleCalendarDateSelect = useCallback(
    (date: string) => {
      setSelectedDate(date);
    },
    []
  );

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <ProtectedRoute allowedRoles={["SUPER_ADMIN", "ADMIN"]}>
      <div className="min-h-screen bg-slate-50">

        {/* NAVBAR */}

        <AdminNavbar />

        <main className="w-full">
          <div className="mx-auto w-full max-w-[1700px] space-y-5 px-4 py-6 sm:px-5 lg:px-6 xl:px-8">

            {/* HEADER */}

            <AdminAttendanceHeader
              onRefresh={handleRefresh}
              isRefreshing={isRefreshing}
            />

            {/* STATISTICS */}

            <AdminAttendanceStats
              totalEmployees={stats.totalEmployees}
              presentToday={stats.totalPresent}
              absentToday={stats.totalAbsent}
              currentlyWorking={stats.totalWorking}
              totalLeave={stats.totalLeave}
              totalHalfDayLeave={stats.totalHalfDayLeave}
              totalPartialLeave={stats.totalPartialLeave}
              isLoading={isLoading}
            />

            {/* FILTERS */}

            <AdminAttendanceFilters
              search={search}
              selectedDate={selectedDate}
              status={status}
              onSearchChange={handleSearchChange}
              onDateChange={handleDateChange}
              onStatusChange={handleStatusChange}
              onReset={handleResetFilters}
            />

{/* EXPORT ATTENDANCE */}

<div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

  <div>
    <h3 className="text-sm font-semibold text-slate-800">
      Export Attendance
    </h3>

    <p className="mt-1 text-xs text-slate-500">
      Download attendance records for {selectedDate}.
    </p>
  </div>

  <button
    type="button"
    onClick={handleExportAttendance}
    disabled={isExporting}
    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#242675] disabled:cursor-not-allowed disabled:opacity-60"
  >
    {isExporting ? (
      <>
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
        Exporting...
      </>
    ) : (
      <>
        <Download size={17} />
        Export Excel
      </>
    )}
  </button>

</div>

            {/* ATTENDANCE TABLE */}

            <AdminAttendanceTable
              records={attendanceRecords}
              isLoading={isLoading}
              onViewDetails={handleViewDetails}
              onRefresh={handleRefresh}
            />

            {/* CALENDAR */}

            <AdminAttendanceCalendar
              attendanceData={calendarRecords}
              selectedDate={selectedDate}
              onDateSelect={handleCalendarDateSelect}
              isLoading={isLoading}
            />

            {/* ATTENDANCE HISTORY */}

            <AdminAttendanceHistory
              records={historyRecords}
              loading={isLoading}
              onViewDetails={handleViewDetails}
            />

          </div>
        </main>

        {/* EMPLOYEE ATTENDANCE DETAILS */}

        <AdminEmployeeAttendanceDetails
          attendance={selectedAttendance}
          isOpen={isDetailsOpen}
          isLoading={isDetailsLoading}
          onClose={handleCloseDetails}
        />

      </div>
    </ProtectedRoute>
  );
}
