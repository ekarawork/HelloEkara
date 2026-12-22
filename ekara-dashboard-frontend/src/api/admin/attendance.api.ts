import axiosInstance from "@/src/lib/axios";

import {
  AdminAttendanceListQuery,
  AdminAttendanceStatsQuery,
  AdminAttendanceCalendarQuery,
  AdminEmployeeAttendanceHistoryQuery,
  AdminAttendanceEmployeeQuery,
  GetAdminEmployeeAttendanceDetailsResponse,
  GetAdminAttendanceListResponse,
  GetAdminAttendanceStatsResponse,
  GetAdminAttendanceCalendarResponse,
  GetAdminAttendanceDetailsResponse,
  GetAdminEmployeeAttendanceHistoryResponse,
  GetAdminAttendanceEmployeesResponse,
  AdminAttendanceExportQuery,
GetAdminAttendanceExportResponse,
} from "@/src/types/admin/attendance.types";

/* =========================================================
   GET ALL ATTENDANCE RECORDS - ADMIN
========================================================= */

const getAllAttendances = async (
  query: AdminAttendanceListQuery = {}
): Promise<GetAdminAttendanceListResponse> => {
  const response =
    await axiosInstance.get<GetAdminAttendanceListResponse>(
      "/admin/attendance/list",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET ATTENDANCE STATISTICS - ADMIN
========================================================= */

const getAttendanceStats = async (
  query: AdminAttendanceStatsQuery = {}
): Promise<GetAdminAttendanceStatsResponse> => {
  const response =
    await axiosInstance.get<GetAdminAttendanceStatsResponse>(
      "/admin/attendance/stats",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET ATTENDANCE CALENDAR - ADMIN
========================================================= */

const getAttendanceCalendar = async (
  query: AdminAttendanceCalendarQuery
): Promise<GetAdminAttendanceCalendarResponse> => {
  const response =
    await axiosInstance.get<GetAdminAttendanceCalendarResponse>(
      "/admin/attendance/calendar",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET ATTENDANCE DETAILS - ADMIN
========================================================= */

const getAttendanceDetails = async (
  uuid: string
): Promise<GetAdminAttendanceDetailsResponse> => {
  const response =
    await axiosInstance.get<GetAdminAttendanceDetailsResponse>(
      `/admin/attendance/list/${uuid}`
    );

  return response.data;
};


/* =========================================================
   GET EMPLOYEE ATTENDANCE DETAILS - ADMIN
========================================================= */

const getEmployeeAttendanceDetails = async (
  employeeUuid: string,
  attendanceDate: string
): Promise<GetAdminEmployeeAttendanceDetailsResponse> => {
  const response =
    await axiosInstance.get<GetAdminEmployeeAttendanceDetailsResponse>(
      `/admin/attendance/employee/${employeeUuid}`,
      {
        params: {
          attendance_date: attendanceDate,
        },
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE ATTENDANCE HISTORY - ADMIN
========================================================= */

const getEmployeeAttendanceHistory = async (
  employeeUuid: string,
  query: AdminEmployeeAttendanceHistoryQuery = {}
): Promise<GetAdminEmployeeAttendanceHistoryResponse> => {
  const response =
    await axiosInstance.get<GetAdminEmployeeAttendanceHistoryResponse>(
      `/admin/attendance/employee/${employeeUuid}/history`,
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEES FOR ATTENDANCE FILTER - ADMIN
========================================================= */

const getAttendanceEmployees = async (
  query: AdminAttendanceEmployeeQuery = {}
): Promise<GetAdminAttendanceEmployeesResponse> => {
  const response =
    await axiosInstance.get<GetAdminAttendanceEmployeesResponse>(
      "/admin/attendance/employees",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   EXPORT ATTENDANCE DATA - ADMIN
========================================================= */

const exportAttendance = async (
  query: AdminAttendanceExportQuery
): Promise<GetAdminAttendanceExportResponse> => {
  const response =
    await axiosInstance.get<GetAdminAttendanceExportResponse>(
      "/admin/attendance/export",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const attendanceApi = {
  getAllAttendances,
  getAttendanceStats,
  getAttendanceCalendar,
  getAttendanceDetails,
  getEmployeeAttendanceHistory,
  getAttendanceEmployees,
  getEmployeeAttendanceDetails,
  exportAttendance,
};