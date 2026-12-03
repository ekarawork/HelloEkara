
import axiosInstance from "@/src/lib/axios";

import {
  EmployeeSocialCalendarLiveDashboardQuery,
  GetEmployeeSocialCalendarLiveDashboardResponse,
  GetEmployeeSocialCalendarLiveResponse,
  UpdateEmployeeSocialCalendarLiveStatusPayload,
  UpdateEmployeeSocialCalendarLiveStatusResponse,
} from "@/src/types/employee/socialCalendarLive.types";

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DASHBOARD
========================================================= */

const getSocialCalendarLiveDashboard = async (
  query: EmployeeSocialCalendarLiveDashboardQuery = {}
): Promise<GetEmployeeSocialCalendarLiveDashboardResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeSocialCalendarLiveDashboardResponse>(
      "/employee/social-calendar-lives",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET EMPLOYEE SOCIAL CALENDAR LIVE DETAILS
========================================================= */

const getSocialCalendarLive = async (
  uuid: string
): Promise<GetEmployeeSocialCalendarLiveResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeSocialCalendarLiveResponse>(
      `/employee/social-calendar-lives/${uuid}`
    );

  return response.data;
};

/* =========================================================
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE STATUS
========================================================= */

const updateSocialCalendarLiveStatus = async (
  uuid: string,
  payload: UpdateEmployeeSocialCalendarLiveStatusPayload
): Promise<UpdateEmployeeSocialCalendarLiveStatusResponse> => {
  const response =
    await axiosInstance.patch<UpdateEmployeeSocialCalendarLiveStatusResponse>(
      `/employee/social-calendar-lives/${uuid}/status`,
      payload
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const socialCalendarLiveApi = {
  getSocialCalendarLiveDashboard,
  getSocialCalendarLive,
  updateSocialCalendarLiveStatus,
};
