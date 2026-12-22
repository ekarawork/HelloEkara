import axiosInstance from "@/src/lib/axios";

import {
    GetMonthlyFacebookReviewStatusResponse,
    SubmitMonthlyFacebookReviewRequest,
    SubmitMonthlyFacebookReviewResponse,
} from "@/src/types/client/clientMonthlyFacebookReview.types";

/* =========================================================
   GET MONTHLY FACEBOOK REVIEW STATUS
========================================================= */

const getMonthlyFacebookReviewStatus =
    async (): Promise<GetMonthlyFacebookReviewStatusResponse> => {

        const response =
            await axiosInstance.get<GetMonthlyFacebookReviewStatusResponse>(
                "/client/monthly-facebook-review/status"
            );

        return response.data;
    };

/* =========================================================
   SUBMIT MONTHLY FACEBOOK REVIEW
========================================================= */

const submitMonthlyFacebookReview =
    async (
        payload: SubmitMonthlyFacebookReviewRequest
    ): Promise<SubmitMonthlyFacebookReviewResponse> => {

        const response =
            await axiosInstance.post<SubmitMonthlyFacebookReviewResponse>(
                "/client/monthly-facebook-review/submit",
                payload
            );

        return response.data;
    };

/* =========================================================
   EXPORT
========================================================= */

export const clientMonthlyFacebookReviewApi = {
    getMonthlyFacebookReviewStatus,
    submitMonthlyFacebookReview,
};