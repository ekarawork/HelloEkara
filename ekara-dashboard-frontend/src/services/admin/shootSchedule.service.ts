import { shootScheduleApi } from "@/src/api/admin/shootSchedule.api";

import type {
  CreateShootSchedulePayload,
  ShootSchedule,
  ShootScheduleListQuery,
  ShootScheduleListResponseData,
  UpdateShootSchedulePayload,
  ConfirmShootSchedulePayload,
  DelayShootSchedulePayload,
  CompleteShootSchedulePayload,
  CancelShootSchedulePayload,
} from "@/src/types/admin/shootSchedule.types";

/* =========================================================
   CREATE SHOOT SCHEDULE
========================================================= */

const createShootSchedule = async (
  payload: CreateShootSchedulePayload
): Promise<ShootSchedule> => {
  const response = await shootScheduleApi.createShootSchedule(
    payload
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Shoot schedule creation failed."
    );
  }

  return response.data;
};

/* =========================================================
   GET ALL SHOOT SCHEDULES
========================================================= */

const getShootSchedules = async (
  query?: ShootScheduleListQuery
): Promise<ShootScheduleListResponseData> => {
  const response = await shootScheduleApi.getShootSchedules(
    query
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch shoot schedules."
    );
  }

  return response.data;
};

/* =========================================================
   GET SHOOT SCHEDULE DETAILS
========================================================= */

const getShootSchedule = async (
  scheduleUuid: string
): Promise<ShootSchedule> => {
  const response = await shootScheduleApi.getShootSchedule(
    scheduleUuid
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch shoot schedule details."
    );
  }

  return response.data;
};

/* =========================================================
   UPDATE SHOOT SCHEDULE
========================================================= */

const updateShootSchedule = async (
  scheduleUuid: string,
  payload: UpdateShootSchedulePayload
): Promise<ShootSchedule> => {
  const response = await shootScheduleApi.updateShootSchedule(
    scheduleUuid,
    payload
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Shoot schedule update failed."
    );
  }

  return response.data;
};

/* =========================================================
   CONFIRM SHOOT SCHEDULE
========================================================= */

const confirmShootSchedule = async (
  scheduleUuid: string,
  payload: ConfirmShootSchedulePayload = {}
): Promise<ShootSchedule> => {
  const response = await shootScheduleApi.confirmShootSchedule(
    scheduleUuid,
    payload
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Shoot schedule confirmation failed."
    );
  }

  return response.data;
};

/* =========================================================
   DELAY SHOOT SCHEDULE
========================================================= */

const delayShootSchedule = async (
  scheduleUuid: string,
  payload: DelayShootSchedulePayload
): Promise<ShootSchedule> => {
  const response = await shootScheduleApi.delayShootSchedule(
    scheduleUuid,
    payload
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Shoot schedule delay failed."
    );
  }

  return response.data;
};

/* =========================================================
   COMPLETE SHOOT SCHEDULE
========================================================= */

const completeShootSchedule = async (
  scheduleUuid: string,
  payload: CompleteShootSchedulePayload = {}
): Promise<ShootSchedule> => {
  const response = await shootScheduleApi.completeShootSchedule(
    scheduleUuid,
    payload
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Shoot schedule completion failed."
    );
  }

  return response.data;
};

/* =========================================================
   CANCEL SHOOT SCHEDULE
========================================================= */

const cancelShootSchedule = async (
  scheduleUuid: string,
  payload: CancelShootSchedulePayload
): Promise<ShootSchedule> => {
  const response = await shootScheduleApi.cancelShootSchedule(
    scheduleUuid,
    payload
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Shoot schedule cancellation failed."
    );
  }

  return response.data;
};

/* =========================================================
   DELETE SHOOT SCHEDULE
========================================================= */

const deleteShootSchedule = async (
  scheduleUuid: string
): Promise<boolean> => {
  const response = await shootScheduleApi.deleteShootSchedule(
    scheduleUuid
  );

  if (!response.success) {
    throw new Error(
      response.message || "Shoot schedule deletion failed."
    );
  }

  return true;
};

/* =========================================================
   EXPORT
========================================================= */

export const shootScheduleService = {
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