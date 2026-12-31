import axiosInstance from "@/src/lib/axios";

import type {
  EmployeeShootScheduleDashboardQuery,
  EmployeeShootScheduleStatsQuery,
  EmployeeUpcomingShootSchedulesQuery,
  EmployeeOverdueShootSchedulesQuery,
  GetEmployeeShootScheduleDashboardResponse,
  GetEmployeeShootScheduleResponse,
  GetEmployeeShootScheduleStatsResponse,
  GetEmployeeUpcomingShootSchedulesResponse,
  GetEmployeeOverdueShootSchedulesResponse,
} from "@/src/types/employee/shootSchedule.types";

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE DASHBOARD
========================================================= */

const getShootScheduleDashboard = async (
  query: EmployeeShootScheduleDashboardQuery = {}
): Promise<GetEmployeeShootScheduleDashboardResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeShootScheduleDashboardResponse>(
      "/employee/shoot-schedules",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE DETAILS
========================================================= */

const getShootSchedule = async (
  uuid: string
): Promise<GetEmployeeShootScheduleResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeShootScheduleResponse>(
      `/employee/shoot-schedules/${uuid}`
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE STATS
========================================================= */

const getShootScheduleStats = async (
  query: EmployeeShootScheduleStatsQuery = {}
): Promise<GetEmployeeShootScheduleStatsResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeShootScheduleStatsResponse>(
      "/employee/shoot-schedules/stats",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE UPCOMING SHOOT SCHEDULES
========================================================= */

const getUpcomingShootSchedules = async (
  query: EmployeeUpcomingShootSchedulesQuery
): Promise<GetEmployeeUpcomingShootSchedulesResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeUpcomingShootSchedulesResponse>(
      "/employee/shoot-schedules/upcoming",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE OVERDUE SHOOT SCHEDULES
========================================================= */

const getOverdueShootSchedules = async (
  query: EmployeeOverdueShootSchedulesQuery
): Promise<GetEmployeeOverdueShootSchedulesResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeOverdueShootSchedulesResponse>(
      "/employee/shoot-schedules/overdue",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const shootScheduleApi = {
  getShootScheduleDashboard,
  getShootSchedule,
  getShootScheduleStats,
  getUpcomingShootSchedules,
  getOverdueShootSchedules,
};