
"use strict";

const { Op, fn, col } = require("sequelize");

const {
    client,
    client_monthly_facebook_review,
} = require("../../database/models");

/* =========================================================
   COMMON ATTRIBUTES
========================================================= */

const CLIENT_ATTRIBUTES = [
    "id",
    "uuid",
    "name",
    "email",
    "profile_photo",
];

const REVIEW_ATTRIBUTES = [
    "id",
    "uuid",
    "client_id",
    "review_month",
    "rating",
    "review_text",
    "heard_about_us",
    "selected_emoji",
    "submitted_at",
    "createdAt",
    "updatedAt",
];

/* =========================================================
   COMMON HELPERS
========================================================= */

/**
 * Build review filters.
 *
 * Supported:
 * - Client search
 * - Review month
 * - Rating
 * - Date range
 */
const buildReviewWhere = ({
    search = "",
    review_month,
    rating,
    start_date,
    end_date,
} = {}) => {
    const where = {};

    if (review_month) {
        where.review_month = review_month;
    } else if (start_date && end_date) {
        where.review_month = {
            [Op.between]: [start_date, end_date],
        };
    } else if (start_date) {
        where.review_month = {
            [Op.gte]: start_date,
        };
    } else if (end_date) {
        where.review_month = {
            [Op.lte]: end_date,
        };
    }

    if (
        rating !== undefined &&
        rating !== null &&
        rating !== ""
    ) {
        where.rating = Number(rating);
    }

    const clientWhere = {};

    if (search && search.trim()) {
        const searchValue = search.trim();

        clientWhere[Op.or] = [
            {
                name: {
                    [Op.like]: `%${searchValue}%`,
                },
            },
            {
                email: {
                    [Op.like]: `%${searchValue}%`,
                },
            },
        ];
    }

    return {
        where,
        clientWhere,
    };
};

/* =========================================================
   MONTHLY FACEBOOK REVIEW LIST
========================================================= */

/**
 * Get all client monthly reviews for admin.
 *
 * Supports:
 * - Client search
 * - Review month filter
 * - Rating filter
 * - Date range filter
 * - Pagination
 */
const getMonthlyFacebookReviewList = async ({
    search = "",
    review_month,
    rating,
    start_date,
    end_date,
    page = 1,
    limit = 10,
    transaction = null,
} = {}) => {
    const {
        where,
        clientWhere,
    } = buildReviewWhere({
        search,
        review_month,
        rating,
        start_date,
        end_date,
    });

    const safePage = Math.max(
        1,
        Number(page) || 1
    );

    const safeLimit = Math.max(
        1,
        Math.min(100, Number(limit) || 10)
    );

    const offset = (safePage - 1) * safeLimit;

    const result =
        await client_monthly_facebook_review.findAndCountAll({
            where,

            attributes: REVIEW_ATTRIBUTES,

            include: [
                {
                    model: client,
                    as: "client",
                    attributes: CLIENT_ATTRIBUTES,
                    required: true,
                    where: clientWhere,
                },
            ],

            distinct: true,

            order: [
                ["review_month", "DESC"],
                ["submitted_at", "DESC"],
                ["id", "DESC"],
            ],

            limit: safeLimit,
            offset,

            transaction,
        });

    return {
        ...result,

        page: safePage,
        limit: safeLimit,

        totalPages: Math.ceil(
            result.count / safeLimit
        ),
    };
};

/* =========================================================
   REVIEW DETAILS
========================================================= */

/**
 * Get one monthly review by UUID.
 *
 * Includes client details.
 */
const getMonthlyFacebookReviewByUuid = async (
    uuid,
    transaction = null
) => {
    if (!uuid || typeof uuid !== "string") {
        throw new Error(
            "Valid monthly Facebook review UUID is required."
        );
    }

    return await client_monthly_facebook_review.findOne({
        where: {
            uuid,
        },

        attributes: REVIEW_ATTRIBUTES,

        include: [
            {
                model: client,
                as: "client",
                attributes: CLIENT_ATTRIBUTES,
                required: true,
            },
        ],

        transaction,
    });
};

/* =========================================================
   MONTHLY FACEBOOK REVIEW STATISTICS
========================================================= */

/**
 * Get admin dashboard review statistics.
 *
 * Returns:
 * - Total reviews
 * - Average rating
 * - Current month reviews
 * - High rated reviews (8-10)
 */
const getMonthlyFacebookReviewStats = async ({
    current_month,
    transaction = null,
} = {}) => {
    const currentMonthWhere = current_month
        ? {
            review_month: current_month,
        }
        : {};

    const [
        totalReviews,
        ratingStats,
        currentMonthReviews,
        highRatedReviews,
    ] = await Promise.all([
        client_monthly_facebook_review.count({
            transaction,
        }),

        client_monthly_facebook_review.findOne({
            attributes: [
                [
                    fn("AVG", col("rating")),
                    "averageRating",
                ],
            ],

            raw: true,

            transaction,
        }),

        client_monthly_facebook_review.count({
            where: currentMonthWhere,
            transaction,
        }),

        client_monthly_facebook_review.count({
            where: {
                rating: {
                    [Op.gte]: 8,
                },
            },

            transaction,
        }),
    ]);

    return {
        totalReviews: Number(totalReviews || 0),

        averageRating: Number(
            Number(ratingStats?.averageRating || 0).toFixed(1)
        ),

        currentMonthReviews: Number(
            currentMonthReviews || 0
        ),

        highRatedReviews: Number(
            highRatedReviews || 0
        ),
    };
};

/* =========================================================
   REVIEWS FOR EXPORT
========================================================= */

/**
 * Get complete filtered reviews for Excel export.
 *
 * No pagination is applied.
 */
const getMonthlyFacebookReviewsForExport = async ({
    search = "",
    review_month,
    rating,
    start_date,
    end_date,
    transaction = null,
} = {}) => {
    const {
        where,
        clientWhere,
    } = buildReviewWhere({
        search,
        review_month,
        rating,
        start_date,
        end_date,
    });

    return await client_monthly_facebook_review.findAll({
        where,

        attributes: REVIEW_ATTRIBUTES,

        include: [
            {
                model: client,
                as: "client",
                attributes: CLIENT_ATTRIBUTES,
                required: true,
                where: clientWhere,
            },
        ],

        order: [
            ["review_month", "DESC"],
            ["submitted_at", "DESC"],
            ["id", "DESC"],
        ],

        transaction,
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getMonthlyFacebookReviewList,
    getMonthlyFacebookReviewByUuid,
    getMonthlyFacebookReviewStats,
    getMonthlyFacebookReviewsForExport,
};
