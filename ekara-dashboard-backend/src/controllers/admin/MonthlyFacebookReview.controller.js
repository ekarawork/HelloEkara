
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    monthlyFacebookReviewService,
} = require("../../services/index");

/* ========================= Get Monthly Facebook Reviews ========================= */

const getMonthlyFacebookReviews = asyncHandler(
    async (req, res) => {
        const result =
            await monthlyFacebookReviewService.getMonthlyFacebookReviews({
                page: Number(req.query.page) || 1,

                limit: Number(req.query.limit) || 10,

                search: req.query.search || "",

                review_month:
                    req.query.review_month || undefined,

                rating:
                    req.query.rating || "ALL",

                start_date:
                    req.query.start_date || undefined,

                end_date:
                    req.query.end_date || undefined,

                sortBy:
                    req.query.sortBy || "review_month",

                sortOrder:
                    req.query.sortOrder || "DESC",
            });

        return ResponseHelper.success(
            res,
            "Monthly Facebook reviews fetched successfully.",
            result
        );
    }
);

/* ========================= Get Monthly Facebook Review Statistics ========================= */

const getMonthlyFacebookReviewStats = asyncHandler(
    async (req, res) => {
        const result =
            await monthlyFacebookReviewService.getMonthlyFacebookReviewStats();

        return ResponseHelper.success(
            res,
            "Monthly Facebook review statistics fetched successfully.",
            result
        );
    }
);

/* ========================= Get Monthly Facebook Review Details ========================= */

const getMonthlyFacebookReviewDetails = asyncHandler(
    async (req, res) => {
        const review =
            await monthlyFacebookReviewService.getMonthlyFacebookReview(
                req.params.uuid
            );

        return ResponseHelper.success(
            res,
            "Monthly Facebook review details fetched successfully.",
            review
        );
    }
);

/* ========================= Export Monthly Facebook Reviews ========================= */

const exportMonthlyFacebookReviews = asyncHandler(
    async (req, res) => {
        const result =
            await monthlyFacebookReviewService.exportMonthlyFacebookReviews({
                search:
                    req.query.search || "",

                review_month:
                    req.query.review_month || undefined,

                rating:
                    req.query.rating || "ALL",

                start_date:
                    req.query.start_date || undefined,

                end_date:
                    req.query.end_date || undefined,
            });

        return ResponseHelper.success(
            res,
            "Monthly Facebook reviews export data fetched successfully.",
            result
        );
    }
);

/* ========================= Exports ========================= */

module.exports = {
    getMonthlyFacebookReviews,
    getMonthlyFacebookReviewStats,
    getMonthlyFacebookReviewDetails,
    exportMonthlyFacebookReviews,
};
