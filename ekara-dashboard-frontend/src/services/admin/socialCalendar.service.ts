
import { socialCalendarApi } from "@/src/api/admin/socialCalendar.api";

import type {
  CreateSocialCalendarPostPayload,
  SocialCalendarPost,
  SocialCalendarListQuery,
  SocialCalendarListResponseData,
  UpdateSocialCalendarPostPayload,
  ScheduleSocialCalendarPostPayload,
  GetClientSocialAccountsQuery,
  SocialCalendarSocialAccount,
} from "@/src/types/admin/socialCalendar.types";

/* =========================================================
   CREATE SOCIAL CALENDAR POST
========================================================= */

const createPost = async (
  payload: CreateSocialCalendarPostPayload,
  media?: {
    thumbnail?: File | null;
    video?: File | null;
    images?: File[];
  }
): Promise<SocialCalendarPost> => {
  const response = await socialCalendarApi.createPost(
    payload,
    media
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Social calendar post creation failed."
    );
  }

  return response.data;
};

/* =========================================================
   GET ALL SOCIAL CALENDAR POSTS
========================================================= */

const getPosts = async (
  query?: SocialCalendarListQuery
): Promise<SocialCalendarListResponseData> => {
  const response = await socialCalendarApi.getPosts(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch social calendar posts."
    );
  }

  return response.data;
};

/* =========================================================
   GET SOCIAL CALENDAR POST DETAILS
========================================================= */

const getPost = async (
  postUuid: string
): Promise<SocialCalendarPost> => {
  const response = await socialCalendarApi.getPost(postUuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch social calendar post details."
    );
  }

  return response.data;
};

/* =========================================================
   GET CLIENT SOCIAL ACCOUNTS
========================================================= */

const getClientSocialAccounts = async (
  query: GetClientSocialAccountsQuery
): Promise<SocialCalendarSocialAccount[]> => {
  const response =
    await socialCalendarApi.getClientSocialAccounts(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch client social accounts."
    );
  }

  return response.data.rows;
};

/* =========================================================
   UPDATE SOCIAL CALENDAR POST
========================================================= */

const updatePost = async (
  postUuid: string,
  payload: UpdateSocialCalendarPostPayload,
  media?: {
    thumbnail?: File | null;
    video?: File | null;
    images?: File[];
  }
): Promise<SocialCalendarPost> => {
  const response = await socialCalendarApi.updatePost(
    postUuid,
    payload,
    media
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Social calendar post update failed."
    );
  }

  return response.data;
};

/* =========================================================
   SCHEDULE SOCIAL CALENDAR POST
========================================================= */

const schedulePost = async (
  postUuid: string,
  payload: ScheduleSocialCalendarPostPayload
): Promise<SocialCalendarPost> => {
  const response = await socialCalendarApi.schedulePost(
    postUuid,
    payload
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Social calendar post scheduling failed."
    );
  }

  return response.data;
};

/* =========================================================
   DELETE SOCIAL CALENDAR POST
========================================================= */

const deletePost = async (
  postUuid: string
): Promise<boolean> => {
  const response = await socialCalendarApi.deletePost(postUuid);

  if (!response.success) {
    throw new Error(
      response.message || "Social calendar post deletion failed."
    );
  }

  return true;
};

/* =========================================================
   PUBLISH SOCIAL CALENDAR POST
========================================================= */

const publishPost = async (
  postUuid: string
): Promise<SocialCalendarPost> => {
  const response = await socialCalendarApi.publishPost(postUuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Social calendar post publishing failed."
    );
  }

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const socialCalendarService = {
  createPost,
  getPosts,
  getPost,
  getClientSocialAccounts,
  updatePost,
  schedulePost,
  publishPost,
  deletePost,
};
