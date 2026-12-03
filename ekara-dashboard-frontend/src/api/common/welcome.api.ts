
import axiosInstance from "@/src/lib/axios";

import {
    GetWelcomeResponse,
    MarkWelcomeAsShownRequest,
    MarkWelcomeAsShownResponse,
    WelcomeRole,
} from "@/src/types/common/welcome.types";

/* =========================================================
   GET WELCOME DATA
========================================================= */

const getWelcomeData = async (
    role: WelcomeRole
): Promise<GetWelcomeResponse> => {
    const response =
        await axiosInstance.get<GetWelcomeResponse>(
            `/common/welcome/${role.toLowerCase()}`
        );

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
        await axiosInstance.post<MarkWelcomeAsShownResponse>(
            `/common/welcome/${role.toLowerCase()}/mark-shown`,
            payload
        );

    return response.data;
};

/* =========================================================
   EXPORT
========================================================= */

export const welcomeApi = {
    getWelcomeData,
    markWelcomeAsShown,
};
