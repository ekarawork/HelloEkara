
import axiosInstance from "@/src/lib/axios";

import {
  EmployeeSocialCalendarLiveDashboardQuery,
  GetEmployeeSocialCalendarLiveDashboardResponse,
  GetEmployeeSocialCalendarLiveResponse,
  CreateEmployeeSocialCalendarLivePayload,
  CreateEmployeeSocialCalendarLiveResponse,
  UpdateEmployeeSocialCalendarLivePayload,
  UpdateEmployeeSocialCalendarLiveResponse,
  UpdateEmployeeSocialCalendarLiveStatusPayload,
  UpdateEmployeeSocialCalendarLiveStatusResponse,
} from "@/src/types/employee/socialCalendarLive.types";

/* =========================================================
   CREATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

const createSocialCalendarLive = async (
  payload: CreateEmployeeSocialCalendarLivePayload
): Promise<CreateEmployeeSocialCalendarLiveResponse> => {
  const response =
    await axiosInstance.post<CreateEmployeeSocialCalendarLiveResponse>(
      "/employee/social-calendar-lives",
      payload
    );

  return response.data;
};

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
   UPDATE EMPLOYEE SOCIAL CALENDAR LIVE
========================================================= */

const updateSocialCalendarLive = async (
  uuid: string,
  payload: UpdateEmployeeSocialCalendarLivePayload
): Promise<UpdateEmployeeSocialCalendarLiveResponse> => {
  const response =
    await axiosInstance.patch<UpdateEmployeeSocialCalendarLiveResponse>(
      `/employee/social-calendar-lives/${uuid}`,
      payload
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
  createSocialCalendarLive,
  getSocialCalendarLiveDashboard,
  getSocialCalendarLive,
  updateSocialCalendarLive,
  updateSocialCalendarLiveStatus,
};
