import axiosInstance from "@/src/lib/axios";

import {
  ClientSocialCalendarDashboardQuery,
  GetClientSocialCalendarDashboardResponse,
  ApproveClientSocialCalendarPostResponse,
} from "@/src/types/client/socialCalendar.types";

/* =========================================================
   GET CLIENT SOCIAL CALENDAR DASHBOARD
========================================================= */

const getSocialCalendarDashboard = async (
  query: ClientSocialCalendarDashboardQuery = {}
): Promise<GetClientSocialCalendarDashboardResponse> => {
  const response =
    await axiosInstance.get<GetClientSocialCalendarDashboardResponse>(
      "/client/social-calendar/dashboard",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   APPROVE CLIENT SOCIAL CALENDAR POST
========================================================= */

const approveSocialCalendarPost = async (
  uuid: string
): Promise<ApproveClientSocialCalendarPostResponse> => {
  const response =
    await axiosInstance.patch<ApproveClientSocialCalendarPostResponse>(
      `/client/social-calendar/${uuid}/status`
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const socialCalendarApi = {
  getSocialCalendarDashboard,
  approveSocialCalendarPost,
};