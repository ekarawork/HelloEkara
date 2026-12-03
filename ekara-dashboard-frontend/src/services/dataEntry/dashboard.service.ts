
import { dataEntryDashboardApi } from "@/src/api/dataEntry/dashboard.api";

import {
  DataEntryDashboardData,
} from "@/src/types/dataEntry/dashboard.types";

/* =========================
   Get Data Entry Dashboard
========================= */

const getDashboard = async (): Promise<DataEntryDashboardData> => {
  const response =
    await dataEntryDashboardApi.getDashboard();

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch Data Entry dashboard."
    );
  }

  return response.data;
};

/* =========================
   Export
========================= */

export const dataEntryDashboardService = {
  getDashboard,
};
