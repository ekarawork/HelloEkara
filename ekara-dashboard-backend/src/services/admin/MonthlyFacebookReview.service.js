
"use strict";

const {
    monthlyFacebookReviewRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   HELPERS
========================================================= */

/**
 * Validate review UUID.
 */
const validateReviewUuid = (uuid) => {
    if (!uuid || typeof uuid !== "string") {
        throw new ApiError(
            400,
            "Valid client review UUID is required."
        );
    }
};

/**
 * Validate pagination and filters.
 */
const normalizeReviewQuery = (query = {}) => {
    const page = Math.max(
        1,
        Number(query.page) || 1
    );

    const limit = Math.max(
        1,
        Math.min(100, Number(query.limit) || 10)
    );

    const rating =
        query.rating !== undefined &&
        query.rating !== null &&
        query.rating !== "" &&
        query.rating !== "ALL"
            ? Number(query.rating)
            : undefined;

    if (
        rating !== undefined &&
        (!Number.isInteger(rating) ||
            rating < 1 ||
            rating > 10)
    ) {
        throw new ApiError(
            400,
            "Rating must be between 1 and 10."
        );
    }

    return {
        search: String(query.search || "").trim(),

        review_month:
            query.review_month || undefined,

        rating,

        start_date:
            query.start_date || undefined,

        end_date:
            query.end_date || undefined,

        page,
        limit,
    };
};

/**
 * Validate review month format.
 */
const validateReviewMonth = (reviewMonth) => {
    if (!reviewMonth) return;

    if (
        !/^\d{4}-\d{2}-01$/.test(reviewMonth)
    ) {
        throw new ApiError(
            400,
            "Review month must be in YYYY-MM-01 format."
        );
    }

    const date = new Date(
        `${reviewMonth}T00:00:00.000Z`
    );

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== reviewMonth
    ) {
        throw new ApiError(
            400,
            "Invalid review month."
        );
    }
};

/**
 * Validate date range.
 */
const validateDateRange = ({
    start_date,
    end_date,
}) => {
    if (
        start_date &&
        !/^\d{4}-\d{2}-\d{2}$/.test(start_date)
    ) {
        throw new ApiError(
            400,
            "Invalid start date."
        );
    }

    if (
        end_date &&
        !/^\d{4}-\d{2}-\d{2}$/.test(end_date)
    ) {
        throw new ApiError(
            400,
            "Invalid end date."
        );
    }

    if (
        start_date &&
        end_date &&
        start_date > end_date
    ) {
        throw new ApiError(
            400,
            "Start date cannot be greater than end date."
        );
    }
};

/**
 * Normalize Sequelize instance.
 */
const formatReviewResponse = (review) => {
    if (!review) return null;

    const data =
        typeof review.toJSON === "function"
            ? review.toJSON()
            : review;

    return {
        ...data,

        client: data.client
            ? {
                id: data.client.id,
                uuid: data.client.uuid,
                name: data.client.name,
                email: data.client.email,
                profile_photo: data.client.profile_photo,
            }
            : null,
    };
};

/* =========================================================
   GET ALL CLIENT MONTHLY REVIEWS
========================================================= */

/**
 * Admin client monthly reviews listing.
 *
 * Supports:
 * - Client search
 * - Review month
 * - Rating
 * - Date range
 * - Pagination
 */
const getMonthlyFacebookReviews = async (query = {}) => {
    try {
        const filters = normalizeReviewQuery(query);

        validateReviewMonth(filters.review_month);

        validateDateRange(filters);

        const result =
            await monthlyFacebookReviewRepository
                .getMonthlyFacebookReviewList(filters);

        return {
            count: result.count,

            page: result.page,

            limit: result.limit,

            totalPages: result.totalPages,

            rows: result.rows.map(formatReviewResponse),
        };
    } catch (error) {
        logger.error(
            `Get Monthly Facebook Reviews Error: ${error.message}`
        );

        throw error;
    }
};

/* =========================================================
   GET SINGLE CLIENT MONTHLY REVIEW
========================================================= */

/**
 * Get complete review details using UUID.
 */
const getMonthlyFacebookReview = async (uuid) => {
    try {
        validateReviewUuid(uuid);

        const review =
            await monthlyFacebookReviewRepository
                .getMonthlyFacebookReviewByUuid(uuid);

        if (!review) {
            throw new ApiError(
                404,
                "Client monthly review not found."
            );
        }

        return formatReviewResponse(review);
    } catch (error) {
        logger.error(
            `Get Monthly Facebook Review Error: ${error.message}`
        );

        throw error;
    }
};

/* =========================================================
   GET CLIENT REVIEW STATISTICS
========================================================= */

/**
 * Get admin client review statistics.
 *
 * Returns:
 * - Total reviews
 * - Average rating
 * - Current month reviews
 * - High rated reviews
 */
const getMonthlyFacebookReviewStats = async () => {
    try {
        const currentMonth = new Date().toLocaleDateString(
            "en-CA",
            {
                timeZone: "Asia/Kolkata",
            }
        ).slice(0, 7) + "-01";

        const stats =
            await monthlyFacebookReviewRepository
                .getMonthlyFacebookReviewStats({
                    current_month: currentMonth,
                });

        return {
            totalReviews: Number(
                stats.totalReviews || 0
            ),

            averageRating: Number(
                stats.averageRating || 0
            ),

            currentMonthReviews: Number(
                stats.currentMonthReviews || 0
            ),

            highRatedReviews: Number(
                stats.highRatedReviews || 0
            ),
        };
    } catch (error) {
        logger.error(
            `Get Monthly Facebook Review Stats Error: ${error.message}`
        );

        throw error;
    }
};

/* =========================================================
   EXPORT CLIENT MONTHLY REVIEWS
========================================================= */

/**
 * Get complete filtered review records for Excel export.
 *
 * No pagination.
 */

const exportMonthlyFacebookReviews = async (query = {}) => {
    try {
        const filters = normalizeReviewQuery(query);

        validateReviewMonth(filters.review_month);

        validateDateRange(filters);

        const reviews =
            await monthlyFacebookReviewRepository
                .getMonthlyFacebookReviewsForExport({
                    search: filters.search,
                    review_month: filters.review_month,
                    rating: filters.rating,
                    start_date: filters.start_date,
                    end_date: filters.end_date,
                });

        const formattedReviews = reviews.map(
            formatReviewResponse
        );

        return {
            count: formattedReviews.length,
            rows: formattedReviews,
        };
    } catch (error) {
        logger.error(
            `Export Monthly Facebook Reviews Error: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getMonthlyFacebookReviews,
    getMonthlyFacebookReview,
    getMonthlyFacebookReviewStats,
    exportMonthlyFacebookReviews,
};
