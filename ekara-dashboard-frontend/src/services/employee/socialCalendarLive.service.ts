
import { socialCalendarLiveApi } from "@/src/api/employee/socialCalendarLive.api";

import {
  EmployeeSocialCalendarLiveDashboardQuery,
  EmployeeSocialCalendarLiveDashboardData,
  EmployeeSocialCalendarLive,
  UpdateEmployeeSocialCalendarLiveStatusPayload,
} from "@/src/types/employee/socialCalendarLive.types";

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
  getSocialCalendarLiveDashboard,
  getSocialCalendarLive,
  updateSocialCalendarLiveStatus,
};
