
import axiosInstance from "@/src/lib/axios";

import {
  DataEntryDashboardResponse,
} from "@/src/types/dataEntry/dashboard.types";

/* =========================
   Get Data Entry Dashboard
========================= */

const getDashboard = async (): Promise<DataEntryDashboardResponse> => {
  const response =
    await axiosInstance.get<DataEntryDashboardResponse>(
      "/data-entry/dashboard"
    );

  return response.data;
};

/* =========================
   Export
========================= */

export const dataEntryDashboardApi = {
  getDashboard,
};
