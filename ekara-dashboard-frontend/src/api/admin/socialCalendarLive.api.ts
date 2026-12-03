
import axiosInstance from "@/src/lib/axios";

import type {
  CreateSocialCalendarLivePayload,
  CreateSocialCalendarLiveResponse,
  GetSocialCalendarLiveResponse,
  GetSocialCalendarLivesResponse,
  UpdateSocialCalendarLivePayload,
  UpdateSocialCalendarLiveResponse,
  UpdateSocialCalendarLiveStatusPayload,
  UpdateSocialCalendarLiveStatusResponse,
  DeleteSocialCalendarLiveResponse,
  SocialCalendarLiveListQuery,
} from "@/src/types/admin/socialCalendarLive.types";

/* =========================================================
   CREATE SOCIAL CALENDAR LIVE
========================================================= */

const createLive = async (
  payload: CreateSocialCalendarLivePayload
): Promise<CreateSocialCalendarLiveResponse> => {
  const response =
    await axiosInstance.post<CreateSocialCalendarLiveResponse>(
      "/admin/social-calendar-lives/create",
      payload
    );

  return response.data;
};

/* =========================================================
   GET ALL SOCIAL CALENDAR LIVES
========================================================= */

const getLives = async (
  query: SocialCalendarLiveListQuery = {}
): Promise<GetSocialCalendarLivesResponse> => {
  const response =
    await axiosInstance.get<GetSocialCalendarLivesResponse>(
      "/admin/social-calendar-lives/list",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET SINGLE SOCIAL CALENDAR LIVE
========================================================= */

const getLive = async (
  liveUuid: string
): Promise<GetSocialCalendarLiveResponse> => {
  const response =
    await axiosInstance.get<GetSocialCalendarLiveResponse>(
      `/admin/social-calendar-lives/list/${liveUuid}`
    );

  return response.data;
};

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE
========================================================= */

const updateLive = async (
  liveUuid: string,
  payload: UpdateSocialCalendarLivePayload
): Promise<UpdateSocialCalendarLiveResponse> => {
  const response =
    await axiosInstance.patch<UpdateSocialCalendarLiveResponse>(
      `/admin/social-calendar-lives/update/${liveUuid}`,
      payload
    );

  return response.data;
};

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE STATUS
========================================================= */

const updateLiveStatus = async (
  liveUuid: string,
  payload: UpdateSocialCalendarLiveStatusPayload
): Promise<UpdateSocialCalendarLiveStatusResponse> => {
  const response =
    await axiosInstance.patch<UpdateSocialCalendarLiveStatusResponse>(
      `/admin/social-calendar-lives/status/${liveUuid}`,
      payload
    );

  return response.data;
};

/* =========================================================
   MARK SOCIAL CALENDAR LIVE AS OVERDUE
========================================================= */

const markLiveAsOverdue = async (
  liveUuid: string
): Promise<UpdateSocialCalendarLiveResponse> => {
  const response =
    await axiosInstance.patch<UpdateSocialCalendarLiveResponse>(
      `/admin/social-calendar-lives/overdue/${liveUuid}`
    );

  return response.data;
};

/* =========================================================
   DELETE SOCIAL CALENDAR LIVE
========================================================= */

const deleteLive = async (
  liveUuid: string
): Promise<DeleteSocialCalendarLiveResponse> => {
  const response =
    await axiosInstance.delete<DeleteSocialCalendarLiveResponse>(
      `/admin/social-calendar-lives/delete/${liveUuid}`
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const socialCalendarLiveApi = {
  createLive,
  getLives,
  getLive,
  updateLive,
  updateLiveStatus,
  markLiveAsOverdue,
  deleteLive,
};
