
import { welcomeApi } from "@/src/api/common/welcome.api";

import {
  GetWelcomeResponse,
  MarkWelcomeAsShownRequest,
  MarkWelcomeAsShownResponse,
  WelcomeData,
  WelcomeRole,
} from "@/src/types/common/welcome.types";

/* =========================================================
   GET WELCOME DATA
========================================================= */

const getWelcomeData = async (
  role: WelcomeRole
): Promise<WelcomeData> => {
  const response: GetWelcomeResponse =
    await welcomeApi.getWelcomeData(role);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch welcome data."
    );
  }

  return response.data;
};

/* =========================================================
   MARK WELCOME AS SHOWN
========================================================= */

const markWelcomeAsShown = async (
  role: WelcomeRole,
  payload: MarkWelcomeAsShownRequest
): Promise<MarkWelcomeAsShownResponse> => {
  const response =
    await welcomeApi.markWelcomeAsShown(
      role,
      payload
    );

  if (!response.success) {
    throw new Error(
      response.message ||
        "Failed to mark welcome message as shown."
    );
  }

  return response;
};

/* =========================================================
   EXPORT
========================================================= */

export const welcomeService = {
  getWelcomeData,
  markWelcomeAsShown,
};
