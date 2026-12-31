import { shootScheduleApi } from "@/src/api/employee/shootSchedule.api";

import type {
  EmployeeShootSchedule,
  EmployeeShootScheduleDashboardQuery,
  EmployeeShootScheduleDashboardData,
  EmployeeShootScheduleStats,
  EmployeeShootScheduleStatsQuery,
  EmployeeUpcomingShootSchedulesQuery,
  EmployeeOverdueShootSchedulesQuery,
} from "@/src/types/employee/shootSchedule.types";

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE DASHBOARD
========================================================= */

const getShootScheduleDashboard = async (
  query?: EmployeeShootScheduleDashboardQuery
): Promise<EmployeeShootScheduleDashboardData> => {
  const response =
    await shootScheduleApi.getShootScheduleDashboard(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch Shoot Schedule dashboard data."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE DETAILS
========================================================= */

const getShootSchedule = async (
  uuid: string
): Promise<EmployeeShootSchedule> => {
  const response =
    await shootScheduleApi.getShootSchedule(
      uuid
    );

  if (
    !response.success ||
    !response.data?.row
  ) {
    throw new Error(
      response.message ||
        "Failed to fetch Shoot Schedule details."
    );
  }

  return response.data.row;
};

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE STATS
========================================================= */

const getShootScheduleStats = async (
  query?: EmployeeShootScheduleStatsQuery
): Promise<EmployeeShootScheduleStats> => {
  const response =
    await shootScheduleApi.getShootScheduleStats(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch Shoot Schedule statistics."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE UPCOMING SHOOT SCHEDULES
========================================================= */

const getUpcomingShootSchedules = async (
  query: EmployeeUpcomingShootSchedulesQuery
): Promise<EmployeeShootSchedule[]> => {
  const response =
    await shootScheduleApi.getUpcomingShootSchedules(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch upcoming Shoot Schedules."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE OVERDUE SHOOT SCHEDULES
========================================================= */

const getOverdueShootSchedules = async (
  query: EmployeeOverdueShootSchedulesQuery
): Promise<EmployeeShootSchedule[]> => {
  const response =
    await shootScheduleApi.getOverdueShootSchedules(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch overdue Shoot Schedules."
    );
  }

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const shootScheduleService = {
  getShootScheduleDashboard,
  getShootSchedule,
  getShootScheduleStats,
  getUpcomingShootSchedules,
  getOverdueShootSchedules,
};