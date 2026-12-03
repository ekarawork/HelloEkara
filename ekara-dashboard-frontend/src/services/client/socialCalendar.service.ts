import { socialCalendarApi } from "@/src/api/client/socialCalendar.api";

import {
  ClientSocialCalendarDashboardQuery,
  ClientSocialCalendarDashboardData,
  ClientSocialCalendarPost,
} from "@/src/types/client/socialCalendar.types";

/* =========================================================
   GET CLIENT SOCIAL CALENDAR DASHBOARD
========================================================= */

const getSocialCalendarDashboard = async (
  query?: ClientSocialCalendarDashboardQuery
): Promise<ClientSocialCalendarDashboardData> => {
  const response =
    await socialCalendarApi.getSocialCalendarDashboard(
      query
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch Social Calendar dashboard data."
    );
  }

  return response.data;
};

/* =========================================================
   APPROVE CLIENT SOCIAL CALENDAR POST
========================================================= */

const approveSocialCalendarPost = async (
  uuid: string
): Promise<ClientSocialCalendarPost> => {
  const response =
    await socialCalendarApi.approveSocialCalendarPost(
      uuid
    );

  if (
    !response.success ||
    !response.data?.row
  ) {
    throw new Error(
      response.message ||
        "Failed to approve Social Calendar post."
    );
  }

  return response.data.row;
};

/* =========================================================
   EXPORT
========================================================= */

export const socialCalendarService = {
  getSocialCalendarDashboard,
  approveSocialCalendarPost,
};