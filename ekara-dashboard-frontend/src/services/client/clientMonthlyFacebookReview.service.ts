import {
    clientMonthlyFacebookReviewApi,
} from "@/src/api/client/clientMonthlyFacebookReview.api";

import {
    GetMonthlyFacebookReviewStatusResponse,
    GetMonthlyFacebookReviewStatusData,
    SubmitMonthlyFacebookReviewRequest,
    SubmitMonthlyFacebookReviewResponse,
    SubmitMonthlyFacebookReviewData,
} from "@/src/types/client/clientMonthlyFacebookReview.types";

/* =========================================================
   GET MONTHLY FACEBOOK REVIEW STATUS
========================================================= */

const getMonthlyFacebookReviewStatus =
    async (): Promise<GetMonthlyFacebookReviewStatusData> => {

        const response: GetMonthlyFacebookReviewStatusResponse =
            await clientMonthlyFacebookReviewApi.getMonthlyFacebookReviewStatus();

        if (!response.success || !response.data) {
            throw new Error(
                response.message ||
                    "Failed to fetch monthly Facebook review status."
            );
        }

        return response.data;
    };

/* =========================================================
   SUBMIT MONTHLY FACEBOOK REVIEW
========================================================= */

const submitMonthlyFacebookReview =
    async (
        payload: SubmitMonthlyFacebookReviewRequest
    ): Promise<SubmitMonthlyFacebookReviewData> => {

        const response: SubmitMonthlyFacebookReviewResponse =
            await clientMonthlyFacebookReviewApi.submitMonthlyFacebookReview(
                payload
            );

        if (!response.success || !response.data) {
            throw new Error(
                response.message ||
                    "Failed to submit monthly Facebook review."
            );
        }

        return response.data;
    };

/* =========================================================
   EXPORT
========================================================= */

export const clientMonthlyFacebookReviewService = {
    getMonthlyFacebookReviewStatus,
    submitMonthlyFacebookReview,
};