
import axiosInstance from "@/src/lib/axios";

import type {
  CreateSocialCalendarPostPayload,
  CreateSocialCalendarPostResponse,
  GetSocialCalendarPostResponse,
  GetSocialCalendarPostsResponse,
  UpdateSocialCalendarPostPayload,
  UpdateSocialCalendarPostResponse,
  DeleteSocialCalendarPostResponse,
  SocialCalendarListQuery,
  ScheduleSocialCalendarPostPayload,
  ScheduleSocialCalendarPostResponse,
  PublishSocialCalendarPostResponse,
  GetClientSocialAccountsQuery,
  GetClientSocialAccountsResponse,
} from "@/src/types/admin/socialCalendar.types";

/* =========================================================
   SOCIAL CALENDAR FORM DATA HELPER
========================================================= */

const buildPostFormData = (
  payload: object,
  media?: {
    thumbnail?: File | null;
    video?: File | null;
    images?: File[];
  }
): FormData => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  if (media?.thumbnail) {
    formData.append("thumbnail", media.thumbnail);
  }

  if (media?.video) {
    formData.append("video", media.video);
  }

  media?.images?.forEach((image) => {
    formData.append("images", image);
  });

  return formData;
};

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
): Promise<CreateSocialCalendarPostResponse> => {
  const formData = buildPostFormData(payload, media);

  const response =
    await axiosInstance.post<CreateSocialCalendarPostResponse>(
      "/admin/social-calendar/create",
      formData
    );

  return response.data;
};

/* =========================================================
   GET ALL SOCIAL CALENDAR POSTS
========================================================= */

const getPosts = async (
  query: SocialCalendarListQuery = {}
): Promise<GetSocialCalendarPostsResponse> => {
  const response =
    await axiosInstance.get<GetSocialCalendarPostsResponse>(
      "/admin/social-calendar/list",
      {
        params: query,
      }
    );

  return response.data;
};

/* =========================================================
   GET SINGLE SOCIAL CALENDAR POST
========================================================= */

const getPost = async (
  postUuid: string
): Promise<GetSocialCalendarPostResponse> => {
  const response =
    await axiosInstance.get<GetSocialCalendarPostResponse>(
      `/admin/social-calendar/list/${postUuid}`
    );

  return response.data;
};

/* =========================================================
   GET CLIENT SOCIAL ACCOUNTS
========================================================= */

const getClientSocialAccounts = async (
  query: GetClientSocialAccountsQuery
): Promise<GetClientSocialAccountsResponse> => {
  const response =
    await axiosInstance.get<GetClientSocialAccountsResponse>(
      "/admin/social-calendar/client-social-accounts",
      {
        params: query,
      }
    );

  return response.data;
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
): Promise<UpdateSocialCalendarPostResponse> => {
  const formData = buildPostFormData(payload, media);

  const response =
    await axiosInstance.patch<UpdateSocialCalendarPostResponse>(
      `/admin/social-calendar/update/${postUuid}`,
      formData
    );

  return response.data;
};

/* =========================================================
   SCHEDULE SOCIAL CALENDAR POST
========================================================= */

const schedulePost = async (
  postUuid: string,
  payload: ScheduleSocialCalendarPostPayload
): Promise<ScheduleSocialCalendarPostResponse> => {
  const response =
    await axiosInstance.patch<ScheduleSocialCalendarPostResponse>(
      `/admin/social-calendar/schedule/${postUuid}`,
      payload
    );

  return response.data;
};

/* =========================================================
   PUBLISH SOCIAL CALENDAR POST
========================================================= */

const publishPost = async (
  postUuid: string
): Promise<PublishSocialCalendarPostResponse> => {
  const response =
    await axiosInstance.patch<PublishSocialCalendarPostResponse>(
      `/admin/social-calendar/publish/${postUuid}`
    );

  return response.data;
};

/* =========================================================
   DELETE SOCIAL CALENDAR POST
========================================================= */

const deletePost = async (
  postUuid: string
): Promise<DeleteSocialCalendarPostResponse> => {
  const response =
    await axiosInstance.delete<DeleteSocialCalendarPostResponse>(
      `/admin/social-calendar/delete/${postUuid}`
    );

  return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const socialCalendarApi = {
  createPost,
  getPosts,
  getPost,
  getClientSocialAccounts,
  updatePost,
  schedulePost,
  publishPost,
  deletePost,
};
