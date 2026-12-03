
"use client";

import {
  getDataEntryProfileApi,
  updateDataEntryProfileApi,
  changeDataEntryPasswordApi,
} from "@/src/api/dataEntry/settings.api";

import type {
  DataEntryProfile,
  UpdateDataEntryProfilePayload,
  ChangeDataEntryPasswordPayload,
} from "@/src/types/dataEntry/settings.types";

/* =========================================================
   GET DATA ENTRY PROFILE
========================================================= */

export const getDataEntryProfile =
  async (): Promise<DataEntryProfile> => {
    return await getDataEntryProfileApi();
  };

/* =========================================================
   UPDATE DATA ENTRY PROFILE
========================================================= */

export const updateDataEntryProfile = async (
  payload: UpdateDataEntryProfilePayload
): Promise<DataEntryProfile> => {
  return await updateDataEntryProfileApi(payload);
};

/* =========================================================
   CHANGE DATA ENTRY PASSWORD
========================================================= */

export const changeDataEntryPassword = async (
  payload: ChangeDataEntryPasswordPayload
): Promise<void> => {
  await changeDataEntryPasswordApi(payload);
};
