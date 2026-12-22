"use strict";

const ResponseHelper = require("../../helpers/response.helper");
const asyncHandler = require("../../middleware/asyncHandler");

const {
    clientMonthlyFacebookReviewService,
} = require("../../services/index");

const {
    submitMonthlyFacebookReviewSchema,
} = require("../../validations/client/clientMonthlyFacebookReview.validation");

/* =========================================================
   GET MONTHLY FACEBOOK REVIEW STATUS
========================================================= */

const getMonthlyFacebookReviewStatus = asyncHandler(
    async (req, res) => {

        const result =
            await clientMonthlyFacebookReviewService.getMonthlyFacebookReviewStatus({
                userId: req.user?.id,
                role: req.user?.role,
                clientId: req.client?.id || null,
            });

        return ResponseHelper.success(
            res,
            result.show
                ? "Monthly Facebook review is pending."
                : "Monthly Facebook review status fetched successfully.",
            result,
            200
        );
    }
);

/* =========================================================
   SUBMIT MONTHLY FACEBOOK REVIEW
========================================================= */

const submitMonthlyFacebookReview = asyncHandler(
    async (req, res) => {

        /* ================================================
           VALIDATE REQUEST BODY
        ================================================ */

        const {
            error,
            value,
        } = submitMonthlyFacebookReviewSchema.validate(
            req.body,
            {
                abortEarly: true,
            }
        );

        if (error) {
            return ResponseHelper.error(
                res,
                error.details[0].message,
                null,
                422
            );
        }

        /* ================================================
           SUBMIT REVIEW
        ================================================ */

        const result =
            await clientMonthlyFacebookReviewService.submitMonthlyFacebookReview({
                userId: req.user?.id,
                role: req.user?.role,
                clientId: req.client?.id || null,

                // New feedback fields
                rating: value.rating,

                reviewText: value.review_text,

                heardAboutUs: value.heard_about_us,

                emoji: value.emoji,

                // Optional legacy fields
                facebookReviewUrl:
                    value.facebook_review_url,

                screenshotUrl:
                    value.screenshot_url,
            });

        /* ================================================
           SEND RESPONSE
        ================================================ */

        return ResponseHelper.success(
            res,
            result.message,
            result,
            200
        );
    }
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getMonthlyFacebookReviewStatus,
    submitMonthlyFacebookReview,
};