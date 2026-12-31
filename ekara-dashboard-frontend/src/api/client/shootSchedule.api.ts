import axiosInstance from "@/src/lib/axios";

import type {
  ClientShootScheduleListQuery,
  ClientShootScheduleStatsQuery,
  GetClientShootSchedulesResponse,
  GetClientShootScheduleResponse,
  GetClientShootScheduleStatsResponse,
  GetClientUpcomingShootSchedulesResponse,
  GetClientOverdueShootSchedulesResponse,
} from "@/src/types/client/shootSchedule.types";

/* =========================================================
   GET CLIENT SHOOT SCHEDULES
========================================================= */

const getShootSchedules = async (
  query: ClientShootScheduleListQuery = {}
): Promise<GetClientShootSchedulesResponse> => {
  const response =
    await axiosInstance.get<GetClientShootSchedulesResponse>(
      "/client/shoot-schedules",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET CLIENT SHOOT SCHEDULE DETAILS
========================================================= */

const getShootSchedule = async (
  uuid: string
): Promise<GetClientShootScheduleResponse> => {
  const response =
    await axiosInstance.get<GetClientShootScheduleResponse>(
      `/client/shoot-schedules/${uuid}`
    );

  return response.data;
};

/* =========================================================
   GET CLIENT SHOOT SCHEDULE STATS
========================================================= */

const getShootScheduleStats = async (
  query: ClientShootScheduleStatsQuery = {}
): Promise<GetClientShootScheduleStatsResponse> => {
  const response =
    await axiosInstance.get<GetClientShootScheduleStatsResponse>(
      "/client/shoot-schedules/stats",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET UPCOMING SHOOT SCHEDULES
========================================================= */

const getUpcomingShootSchedules = async (): Promise<GetClientUpcomingShootSchedulesResponse> => {
  const response =
    await axiosInstance.get<GetClientUpcomingShootSchedulesResponse>(
      "/client/shoot-schedules/upcoming"
    );

  return response.data;
};

/* =========================================================
   GET OVERDUE SHOOT SCHEDULES
========================================================= */

const getOverdueShootSchedules = async (): Promise<GetClientOverdueShootSchedulesResponse> => {
  const response =
    await axiosInstance.get<GetClientOverdueShootSchedulesResponse>(
      "/client/shoot-schedules/overdue"
    );

  return response.data;
};

/* =========================================================
   APPROVE CLIENT SHOOT SCHEDULE
========================================================= */

const approveShootSchedule = async (
  uuid: string
): Promise<GetClientShootScheduleResponse> => {
  const response =
    await axiosInstance.patch<GetClientShootScheduleResponse>(
      `/client/shoot-schedules/${uuid}/approve`
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const shootScheduleApi = {
  getShootSchedules,
  getShootSchedule,
  getShootScheduleStats,
  getUpcomingShootSchedules,
  getOverdueShootSchedules,
  approveShootSchedule,
};