import { shootScheduleApi } from "@/src/api/client/shootSchedule.api";

import type {
  ClientShootSchedule,
  ClientShootScheduleListQuery,
  ClientShootScheduleListData,
  ClientShootScheduleStatsQuery,
  ClientShootScheduleStats,
} from "@/src/types/client/shootSchedule.types";

/* =========================================================
   GET CLIENT SHOOT SCHEDULES
========================================================= */

const getShootSchedules = async (
  query: ClientShootScheduleListQuery = {}
): Promise<ClientShootScheduleListData> => {
  const response =
    await shootScheduleApi.getShootSchedules(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch Shoot Schedules."
    );
  }

  return response.data;
};

/* =========================================================
   GET CLIENT SHOOT SCHEDULE DETAILS
========================================================= */

const getShootSchedule = async (
  uuid: string
): Promise<ClientShootSchedule> => {
  const response =
    await shootScheduleApi.getShootSchedule(uuid);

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
   GET CLIENT SHOOT SCHEDULE STATS
========================================================= */

const getShootScheduleStats = async (
  query: ClientShootScheduleStatsQuery = {}
): Promise<ClientShootScheduleStats> => {
  const response =
    await shootScheduleApi.getShootScheduleStats(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch Shoot Schedule statistics."
    );
  }

  return response.data;
};

/* =========================================================
   GET UPCOMING SHOOT SCHEDULES
========================================================= */

const getUpcomingShootSchedules = async (): Promise<
  ClientShootSchedule[]
> => {
  const response =
    await shootScheduleApi.getUpcomingShootSchedules();

  if (
    !response.success ||
    !response.data?.rows
  ) {
    throw new Error(
      response.message ||
        "Failed to fetch Upcoming Shoot Schedules."
    );
  }

  return response.data.rows;
};

/* =========================================================
   GET OVERDUE SHOOT SCHEDULES
========================================================= */

const getOverdueShootSchedules = async (): Promise<
  ClientShootSchedule[]
> => {
  const response =
    await shootScheduleApi.getOverdueShootSchedules();

  if (
    !response.success ||
    !response.data?.rows
  ) {
    throw new Error(
      response.message ||
        "Failed to fetch Overdue Shoot Schedules."
    );
  }

  return response.data.rows;
};

/* =========================================================
   APPROVE CLIENT SHOOT SCHEDULE
========================================================= */

const approveShootSchedule = async (
  uuid: string
): Promise<ClientShootSchedule> => {
  const response =
    await shootScheduleApi.approveShootSchedule(uuid);

  if (!response.success || !response.data?.row) {
    throw new Error(
      response.message ||
        "Failed to approve Shoot Schedule."
    );
  }

  return response.data.row;
};

/* =========================================================
   EXPORT
========================================================= */

export const shootScheduleService = {
  getShootSchedules,
  getShootSchedule,
  getShootScheduleStats,
  getUpcomingShootSchedules,
  getOverdueShootSchedules,
  approveShootSchedule,
};