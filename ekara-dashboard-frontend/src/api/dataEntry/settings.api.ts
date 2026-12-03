
"use client";

import axiosInstance from "@/src/lib/axios";

import type {
  DataEntryProfile,
  UpdateDataEntryProfilePayload,
  ChangeDataEntryPasswordPayload,
} from "@/src/types/dataEntry/settings.types";

/* =========================================================
   GET DATA ENTRY PROFILE
========================================================= */

export const getDataEntryProfileApi =
  async (): Promise<DataEntryProfile> => {
    const response = await axiosInstance.get<{
      data: DataEntryProfile;
    }>("/data-entry/settings/profile");

    return response.data.data;
  };

/* =========================================================
   UPDATE DATA ENTRY PROFILE
========================================================= */

export const updateDataEntryProfileApi = async (
  payload: UpdateDataEntryProfilePayload
): Promise<DataEntryProfile> => {
  const response = await axiosInstance.put<{
    data: DataEntryProfile;
  }>("/data-entry/settings/profile", payload);

  return response.data.data;
};

/* =========================================================
   CHANGE DATA ENTRY PASSWORD
========================================================= */

export const changeDataEntryPasswordApi = async (
  payload: ChangeDataEntryPasswordPayload
): Promise<void> => {
  await axiosInstance.put(
    "/data-entry/settings/change-password",
    payload
  );
};
