
import { socialCalendarLiveApi } from "@/src/api/admin/socialCalendarLive.api";

import type {
  CreateSocialCalendarLivePayload,
  SocialCalendarLive,
  SocialCalendarLiveListQuery,
  SocialCalendarLiveListResponseData,
  UpdateSocialCalendarLivePayload,
  UpdateSocialCalendarLiveStatusPayload,
} from "@/src/types/admin/socialCalendarLive.types";

/* =========================================================
   CREATE SOCIAL CALENDAR LIVE
========================================================= */

const createLive = async (
  payload: CreateSocialCalendarLivePayload
): Promise<SocialCalendarLive> => {
  const response = await socialCalendarLiveApi.createLive(payload);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Social calendar live creation failed."
    );
  }

  return response.data;
};

/* =========================================================
   GET ALL SOCIAL CALENDAR LIVES
========================================================= */

const getLives = async (
  query?: SocialCalendarLiveListQuery
): Promise<SocialCalendarLiveListResponseData> => {
  const response = await socialCalendarLiveApi.getLives(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch social calendar lives."
    );
  }

  return response.data;
};

/* =========================================================
   GET SOCIAL CALENDAR LIVE DETAILS
========================================================= */

const getLive = async (
  liveUuid: string
): Promise<SocialCalendarLive> => {
  const response = await socialCalendarLiveApi.getLive(liveUuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch social calendar live details."
    );
  }

  return response.data;
};

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE
========================================================= */

const updateLive = async (
  liveUuid: string,
  payload: UpdateSocialCalendarLivePayload
): Promise<SocialCalendarLive> => {
  const response = await socialCalendarLiveApi.updateLive(
    liveUuid,
    payload
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Social calendar live update failed."
    );
  }

  return response.data;
};

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE STATUS
========================================================= */

const updateLiveStatus = async (
  liveUuid: string,
  payload: UpdateSocialCalendarLiveStatusPayload
): Promise<SocialCalendarLive> => {
  const response = await socialCalendarLiveApi.updateLiveStatus(
    liveUuid,
    payload
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Social calendar live status update failed."
    );
  }

  return response.data;
};

/* =========================================================
   MARK SOCIAL CALENDAR LIVE AS OVERDUE
========================================================= */

const markLiveAsOverdue = async (
  liveUuid: string
): Promise<SocialCalendarLive> => {
  const response =
    await socialCalendarLiveApi.markLiveAsOverdue(liveUuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to mark social calendar live as overdue."
    );
  }

  return response.data;
};

/* =========================================================
   DELETE SOCIAL CALENDAR LIVE
========================================================= */

const deleteLive = async (
  liveUuid: string
): Promise<boolean> => {
  const response = await socialCalendarLiveApi.deleteLive(liveUuid);

  if (!response.success) {
    throw new Error(
      response.message || "Social calendar live deletion failed."
    );
  }

  return true;
};

/* =========================================================
   EXPORT
========================================================= */

export const socialCalendarLiveService = {
  createLive,
  getLives,
  getLive,
  updateLive,
  updateLiveStatus,
  markLiveAsOverdue,
  deleteLive,
};
