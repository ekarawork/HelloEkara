
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Download,
  RefreshCw,
  CalendarCheck,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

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
    y: 14,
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
    y: -12,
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

        /* ATTENDANCE LIST */

        setAttendanceRecords(
          attendanceResponse?.rows ?? []
        );

        /* ATTENDANCE STATISTICS */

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

        /* CALENDAR RECORDS */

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
    void loadAttendanceData();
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
    void loadAttendanceData(true);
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

        if (record.uuid) {
          const response = await getAttendanceDetails(
            record.uuid
          );

          attendanceData = response
            ? {
                ...record,
                ...response,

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
      <div className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}>

        {/* =================================================
            NAVBAR
        ================================================= */}

        <AdminNavbar />

        {/* =================================================
            MAIN CONTENT WRAPPER
        ================================================= */}

        <div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-3 py-4 sm:px-4 lg:px-5 lg:py-5"
          >
            {/* DECORATIVE BACKGROUND */}

            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-indigo-50/70 blur-2xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <CalendarCheck
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Attendance Management
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Monitor employee attendance, working hours and leave records.
                  </p>
                </div>
              </div>

              {/* REFRESH BUTTON */}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing || isLoading}
                className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <RefreshCw
                  size={15}
                  strokeWidth={2}
                  className={
                    isRefreshing || isLoading
                      ? "animate-spin"
                      : ""
                  }
                />

                <span>
                  {isRefreshing || isLoading
                    ? "Refreshing..."
                    : "Refresh"}
                </span>
              </button>
            </div>
          </motion.header>

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="w-full px-3 pb-6 pt-4 sm:px-4 sm:pt-5 lg:px-5 lg:pt-5">

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="w-full space-y-3 lg:space-y-4"
            >

              {/* =================================================
                  ATTENDANCE HEADER
              ================================================= */}

              <motion.div
                variants={itemVariants}
                className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]"
              >
                <AdminAttendanceHeader
                  onRefresh={handleRefresh}
                  isRefreshing={isRefreshing}
                />
              </motion.div>

              {/* =================================================
                  ATTENDANCE STATISTICS
              ================================================= */}

              <motion.div
                variants={itemVariants}
                whileHover={{ y: -2 }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="min-w-0"
              >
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
              </motion.div>

              {/* =================================================
                  ATTENDANCE FILTERS
              ================================================= */}

              <motion.div
                variants={itemVariants}
                className="min-w-0 overflow-visible rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(15,23,42,0.035)]"
              >
                <AdminAttendanceFilters
                  search={search}
                  selectedDate={selectedDate}
                  status={status}
                  onSearchChange={handleSearchChange}
                  onDateChange={handleDateChange}
                  onStatusChange={handleStatusChange}
                  onReset={handleResetFilters}
                />
              </motion.div>

              {/* =================================================
                  EXPORT ATTENDANCE
              ================================================= */}

              <motion.section
                variants={itemVariants}
                whileHover={{ y: -2 }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(15,23,42,0.035)] sm:p-5"
              >
                {/* DECORATIVE BACKGROUND */}

                <div className="pointer-events-none absolute -right-10 -top-14 h-36 w-36 rounded-full bg-indigo-50/70 blur-2xl" />

                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                  {/* EXPORT INFO */}

                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-[#2E3192]">
                      <Download size={19} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold tracking-tight text-slate-800">
                        Export Attendance
                      </h3>

                      <p className="mt-1 text-[10px] leading-5 text-slate-400 sm:text-xs">
                        Download attendance records for{" "}
                        <span className="font-semibold text-slate-600">
                          {selectedDate}
                        </span>
                        .
                      </p>
                    </div>
                  </div>

                  {/* EXPORT BUTTON */}

                  <button
                    type="button"
                    onClick={handleExportAttendance}
                    disabled={isExporting}
                    className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#242675] hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-sm"
                  >
                    {isExporting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Exporting...
                      </>
                    ) : (
                      <>
                        <Download size={16} />
                        Export Excel
                      </>
                    )}
                  </button>
                </div>
              </motion.section>

              {/* =================================================
                  ATTENDANCE TABLE
              ================================================= */}

              <motion.div
                variants={itemVariants}
                whileHover={{ y: -2 }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="min-w-0"
              >
                <AdminAttendanceTable
                  records={attendanceRecords}
                  isLoading={isLoading}
                  onViewDetails={handleViewDetails}
                  onRefresh={handleRefresh}
                />
              </motion.div>

              {/* =================================================
                  ATTENDANCE CALENDAR
              ================================================= */}

              <motion.div
                variants={itemVariants}
                whileHover={{ y: -2 }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="min-w-0"
              >
                <AdminAttendanceCalendar
                  attendanceData={calendarRecords}
                  selectedDate={selectedDate}
                  onDateSelect={handleCalendarDateSelect}
                  isLoading={isLoading}
                />
              </motion.div>

              {/* =================================================
                  ATTENDANCE HISTORY
              ================================================= */}

              <motion.div
                variants={itemVariants}
                whileHover={{ y: -2 }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className="min-w-0"
              >
                <AdminAttendanceHistory
                  records={historyRecords}
                  loading={isLoading}
                  onViewDetails={handleViewDetails}
                />
              </motion.div>

            </motion.div>
          </main>
        </div>

        {/* =================================================
            EMPLOYEE ATTENDANCE DETAILS
        ================================================= */}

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
