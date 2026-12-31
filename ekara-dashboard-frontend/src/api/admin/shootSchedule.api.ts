import axiosInstance from "@/src/lib/axios";

import type {
  CreateShootSchedulePayload,
  CreateShootScheduleResponse,
  GetShootScheduleResponse,
  GetShootSchedulesResponse,
  UpdateShootSchedulePayload,
  UpdateShootScheduleResponse,
  DeleteShootScheduleResponse,
  ShootScheduleListQuery,
  ConfirmShootSchedulePayload,
  ConfirmShootScheduleResponse,
  DelayShootSchedulePayload,
  DelayShootScheduleResponse,
  CompleteShootSchedulePayload,
  CompleteShootScheduleResponse,
  CancelShootSchedulePayload,
  CancelShootScheduleResponse,
} from "@/src/types/admin/shootSchedule.types";

/* =========================================================
   CREATE SHOOT SCHEDULE
========================================================= */

const createShootSchedule = async (
  payload: CreateShootSchedulePayload
): Promise<CreateShootScheduleResponse> => {
  const response =
    await axiosInstance.post<CreateShootScheduleResponse>(
      "/admin/client-shoot-schedules/create",
      payload
    );

  return response.data;
};

/* =========================================================
   GET ALL SHOOT SCHEDULES
========================================================= */

const getShootSchedules = async (
  query: ShootScheduleListQuery = {}
): Promise<GetShootSchedulesResponse> => {
  const response =
    await axiosInstance.get<GetShootSchedulesResponse>(
      "/admin/client-shoot-schedules/list",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET SINGLE SHOOT SCHEDULE
========================================================= */

const getShootSchedule = async (
  scheduleUuid: string
): Promise<GetShootScheduleResponse> => {
  const response =
    await axiosInstance.get<GetShootScheduleResponse>(
      `/admin/client-shoot-schedules/list/${scheduleUuid}`
    );

  return response.data;
};

/* =========================================================
   UPDATE SHOOT SCHEDULE
========================================================= */

const updateShootSchedule = async (
  scheduleUuid: string,
  payload: UpdateShootSchedulePayload
): Promise<UpdateShootScheduleResponse> => {
  const response =
    await axiosInstance.patch<UpdateShootScheduleResponse>(
      `/admin/client-shoot-schedules/update/${scheduleUuid}`,
      payload
    );

  return response.data;
};

/* =========================================================
   CONFIRM SHOOT SCHEDULE
========================================================= */

const confirmShootSchedule = async (
  scheduleUuid: string,
  payload: ConfirmShootSchedulePayload = {}
): Promise<ConfirmShootScheduleResponse> => {
  const response =
    await axiosInstance.patch<ConfirmShootScheduleResponse>(
      `/admin/client-shoot-schedules/confirm/${scheduleUuid}`,
      payload
    );

  return response.data;
};

/* =========================================================
   DELAY SHOOT SCHEDULE
========================================================= */

const delayShootSchedule = async (
  scheduleUuid: string,
  payload: DelayShootSchedulePayload
): Promise<DelayShootScheduleResponse> => {
  const response =
    await axiosInstance.patch<DelayShootScheduleResponse>(
      `/admin/client-shoot-schedules/delay/${scheduleUuid}`,
      payload
    );

  return response.data;
};

/* =========================================================
   COMPLETE SHOOT SCHEDULE
========================================================= */

const completeShootSchedule = async (
  scheduleUuid: string,
  payload: CompleteShootSchedulePayload = {}
): Promise<CompleteShootScheduleResponse> => {
  const response =
    await axiosInstance.patch<CompleteShootScheduleResponse>(
      `/admin/client-shoot-schedules/complete/${scheduleUuid}`,
      payload
    );

  return response.data;
};

/* =========================================================
   CANCEL SHOOT SCHEDULE
========================================================= */

const cancelShootSchedule = async (
  scheduleUuid: string,
  payload: CancelShootSchedulePayload
): Promise<CancelShootScheduleResponse> => {
  const response =
    await axiosInstance.patch<CancelShootScheduleResponse>(
      `/admin/client-shoot-schedules/cancel/${scheduleUuid}`,
      payload
    );

  return response.data;
};

/* =========================================================
   DELETE SHOOT SCHEDULE
========================================================= */

const deleteShootSchedule = async (
  scheduleUuid: string
): Promise<DeleteShootScheduleResponse> => {
  const response =
    await axiosInstance.delete<DeleteShootScheduleResponse>(
      `/admin/client-shoot-schedules/delete/${scheduleUuid}`
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const shootScheduleApi = {
  createShootSchedule,
  getShootSchedules,
  getShootSchedule,
  updateShootSchedule,
  confirmShootSchedule,
  delayShootSchedule,
  completeShootSchedule,
  cancelShootSchedule,
  deleteShootSchedule,
};