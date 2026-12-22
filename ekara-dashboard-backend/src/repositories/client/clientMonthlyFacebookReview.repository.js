
"use strict";

const {
    Op,
} = require("sequelize");

const {
    client_monthly_facebook_review,
} = require("../../database/models");

/* =========================================================
   GET MONTHLY FACEBOOK REVIEW
========================================================= */

const getMonthlyFacebookReview = async (
    clientId,
    reviewMonth
) => {
    return await client_monthly_facebook_review.findOne({
        where: {
            client_id: clientId,
            review_month: reviewMonth,
        },

        raw: true,
    });
};

/* =========================================================
   CREATE MONTHLY FACEBOOK REVIEW
========================================================= */

const createMonthlyFacebookReview = async ({
    clientId,
    reviewMonth,
    rating,
    reviewText,
    heardAboutUs,
    emoji,
    facebookReviewUrl,
    screenshotUrl,
}) => {
    return await client_monthly_facebook_review.create({
        client_id: clientId,

        review_month: reviewMonth,

        rating,

        review_text: reviewText,

        heard_about_us: heardAboutUs,

        // Map frontend emoji to database selected_emoji column
        selected_emoji: emoji,

        facebook_review_url: facebookReviewUrl || null,

        screenshot_url: screenshotUrl || null,

        submitted_at: new Date(),
    });
};

/* =========================================================
   GET CLIENT MONTHLY FACEBOOK REVIEW HISTORY
========================================================= */

const getClientMonthlyFacebookReviews = async (
    clientId,
    {
        startMonth,
        endMonth,
        page = 1,
        limit = 10,
    } = {}
) => {
    const where = {
        client_id: clientId,
    };

    /* =====================================================
       MONTH FILTER
    ===================================================== */

    if (startMonth && endMonth) {
        where.review_month = {
            [Op.between]: [
                startMonth,
                endMonth,
            ],
        };
    } else if (startMonth) {
        where.review_month = {
            [Op.gte]: startMonth,
        };
    } else if (endMonth) {
        where.review_month = {
            [Op.lte]: endMonth,
        };
    }

    /* =====================================================
       PAGINATION
    ===================================================== */

    const offset = (page - 1) * limit;

    /* =====================================================
       FETCH REVIEWS
    ===================================================== */

    const result =
        await client_monthly_facebook_review.findAndCountAll({
            where,

            order: [
                ["review_month", "DESC"],
            ],

            limit,
            offset,

            raw: true,
        });

    /* =====================================================
       RETURN
    ===================================================== */

    return {
        rows: result.rows,

        count: result.count,

        page,

        limit,

        totalPages: Math.ceil(
            result.count / limit
        ),
    };
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getMonthlyFacebookReview,
    createMonthlyFacebookReview,
    getClientMonthlyFacebookReviews,
};
