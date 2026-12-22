
import { attendanceApi } from "@/src/api/admin/attendance.api";

import {
  AdminAttendanceListQuery,
  AdminAttendanceStatsQuery,
  AdminAttendanceCalendarQuery,
  AdminEmployeeAttendanceHistoryQuery,
  AdminAttendanceEmployeeQuery,
  AdminAttendanceExportQuery,
AdminAttendanceExportData,
  AdminAttendanceListData,
  AdminAttendanceStats,
  AdminAttendanceCalendarData,
  AdminAttendanceRecord,
  AdminEmployeeAttendanceHistoryData,
  AdminAttendanceEmployeeData,
  AdminEmployeeAttendanceDetails,
} from "@/src/types/admin/attendance.types";

/* =========================================================
   GET ALL ATTENDANCE RECORDS - ADMIN
========================================================= */

const getAllAttendances = async (
  query?: AdminAttendanceListQuery
): Promise<AdminAttendanceListData> => {
  const response =
    await attendanceApi.getAllAttendances(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch attendance records."
    );
  }

  return response.data;
};

/* =========================================================
   GET ATTENDANCE STATISTICS - ADMIN
========================================================= */

const getAttendanceStats = async (
  query?: AdminAttendanceStatsQuery
): Promise<AdminAttendanceStats> => {
  const response =
    await attendanceApi.getAttendanceStats(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch attendance statistics."
    );
  }

  return response.data;
};

/* =========================================================
   GET ATTENDANCE CALENDAR - ADMIN
========================================================= */

const getAttendanceCalendar = async (
  query: AdminAttendanceCalendarQuery
): Promise<AdminAttendanceCalendarData> => {
  const response =
    await attendanceApi.getAttendanceCalendar(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch attendance calendar."
    );
  }

  return response.data;
};

/* =========================================================
   GET ATTENDANCE DETAILS - ADMIN
========================================================= */

const getAttendanceDetails = async (
  uuid: string
): Promise<AdminAttendanceRecord> => {
  const response =
    await attendanceApi.getAttendanceDetails(uuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch attendance details."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE ATTENDANCE DETAILS - ADMIN
========================================================= */

const getEmployeeAttendanceDetails = async (
  employeeUuid: string,
  attendanceDate: string
): Promise<AdminEmployeeAttendanceDetails> => {
  const response =
    await attendanceApi.getEmployeeAttendanceDetails(
      employeeUuid,
      attendanceDate
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee attendance details."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE ATTENDANCE HISTORY - ADMIN
========================================================= */

const getEmployeeAttendanceHistory = async (
  employeeUuid: string,
  query?: AdminEmployeeAttendanceHistoryQuery
): Promise<AdminEmployeeAttendanceHistoryData> => {
  const response =
    await attendanceApi.getEmployeeAttendanceHistory(
      employeeUuid,
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee attendance history."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEES FOR ATTENDANCE FILTER - ADMIN
========================================================= */

const getAttendanceEmployees = async (
  query?: AdminAttendanceEmployeeQuery
): Promise<AdminAttendanceEmployeeData> => {
  const response =
    await attendanceApi.getAttendanceEmployees(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch attendance employees."
    );
  }

  return response.data;
};

/* =========================================================
   EXPORT ATTENDANCE DATA - ADMIN
========================================================= */

const exportAttendance = async (
  query: AdminAttendanceExportQuery
): Promise<AdminAttendanceExportData> => {
  const response =
    await attendanceApi.exportAttendance(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to export attendance data."
    );
  }

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const attendanceService = {
  getAllAttendances,
  getAttendanceStats,
  getAttendanceCalendar,
  getAttendanceDetails,
  getEmployeeAttendanceDetails,
  getEmployeeAttendanceHistory,
  getAttendanceEmployees,
  exportAttendance,
};
