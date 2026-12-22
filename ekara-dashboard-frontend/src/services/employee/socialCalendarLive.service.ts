
import { socialCalendarLiveApi } from "@/src/api/employee/socialCalendarLive.api";

import {
  EmployeeSocialCalendarLiveDashboardQuery,
  EmployeeSocialCalendarLiveDashboardData,
  EmployeeSocialCalendarLive,
  CreateEmployeeSocialCalendarLivePayload,
  UpdateEmployeeSocialCalendarLivePayload,
  UpdateEmployeeSocialCalendarLiveStatusPayload,
} from "@/src/types/employee/socialCalendarLive.types";

/* =========================================================
   CREATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

const createSocialCalendarLive = async (
  payload: CreateEmployeeSocialCalendarLivePayload
): Promise<EmployeeSocialCalendarLive> => {
  const response =
    await socialCalendarLiveApi.createSocialCalendarLive(
      payload
    );

  if (
    !response.success ||
    !response.data?.row
  ) {
    throw new Error(
      response.message ||
        "Failed to create Social Calendar Live."
    );
  }

  return response.data.row;
};

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DASHBOARD
========================================================= */

const getSocialCalendarLiveDashboard = async (
  query?: EmployeeSocialCalendarLiveDashboardQuery
): Promise<EmployeeSocialCalendarLiveDashboardData> => {
  const response =
    await socialCalendarLiveApi.getSocialCalendarLiveDashboard(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch Social Calendar Live dashboard data."
    );
  }

  return response.data;
};

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DETAILS
========================================================= */

const getSocialCalendarLive = async (
  uuid: string
): Promise<EmployeeSocialCalendarLive> => {
  const response =
    await socialCalendarLiveApi.getSocialCalendarLive(
      uuid
    );

  if (
    !response.success ||
    !response.data?.row
  ) {
    throw new Error(
      response.message ||
        "Failed to fetch Social Calendar Live details."
    );
  }

  return response.data.row;
};

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

const updateSocialCalendarLive = async (
  uuid: string,
  payload: UpdateEmployeeSocialCalendarLivePayload
): Promise<EmployeeSocialCalendarLive> => {
  const response =
    await socialCalendarLiveApi.updateSocialCalendarLive(
      uuid,
      payload
    );

  if (
    !response.success ||
    !response.data?.row
  ) {
    throw new Error(
      response.message ||
        "Failed to update Social Calendar Live."
    );
  }

  return response.data.row;
};

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE STATUS
========================================================= */

const updateSocialCalendarLiveStatus = async (
  uuid: string,
  payload: UpdateEmployeeSocialCalendarLiveStatusPayload
): Promise<EmployeeSocialCalendarLive> => {
  const response =
    await socialCalendarLiveApi.updateSocialCalendarLiveStatus(
      uuid,
      payload
    );

  if (
    !response.success ||
    !response.data?.row
  ) {
    throw new Error(
      response.message ||
        "Failed to update Social Calendar Live status."
    );
  }

  return response.data.row;
};

/* =========================================================
   EXPORT
========================================================= */

export const socialCalendarLiveService = {
  createSocialCalendarLive,
  getSocialCalendarLiveDashboard,
  getSocialCalendarLive,
  updateSocialCalendarLive,
  updateSocialCalendarLiveStatus,
};
