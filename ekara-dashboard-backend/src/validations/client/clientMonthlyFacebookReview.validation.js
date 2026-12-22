"use strict";

const Joi = require("joi");

/* =========================================================
   SUBMIT MONTHLY FACEBOOK REVIEW
========================================================= */

const submitMonthlyFacebookReviewSchema = Joi.object({

    /* =====================================================
       RATING (1–10)
    ===================================================== */

    rating: Joi.number()
        .integer()
        .min(1)
        .max(10)
        .required()
        .messages({
            "number.base":
                "Please select a valid rating.",

            "number.integer":
                "Rating must be a whole number.",

            "number.min":
                "Rating must be at least 1.",

            "number.max":
                "Rating cannot exceed 10.",

            "any.required":
                "Rating is required.",
        }),

    /* =====================================================
       REVIEW TEXT
    ===================================================== */

    review_text: Joi.string()
        .trim()
        .min(5)
        .max(5000)
        .required()
        .messages({
            "string.empty":
                "Review text is required.",

            "string.min":
                "Review text must be at least 5 characters.",

            "string.max":
                "Review text must not exceed 5000 characters.",

            "any.required":
                "Review text is required.",
        }),

    /* =====================================================
       HEARD ABOUT US
    ===================================================== */

    heard_about_us: Joi.string()
        .valid(
            "Social media",
            "Streaming service ad",
            "Google search",
            "Friends"
        )
        .required()
        .messages({
            "string.empty":
                "Please select how you heard about us.",

            "any.only":
                "Please select a valid option for how you heard about us.",

            "any.required":
                "How you heard about us is required.",
        }),

    /* =====================================================
       EMOJI
    ===================================================== */

    emoji: Joi.string()
        .valid(
            "angry",
            "sad",
            "unhappy",
            "sleepy",
            "neutral",
            "happy",
            "excited",
            "love",
            "fire",
            "rocket"
        )
        .required()
        .messages({
            "string.empty":
                "Please select an emoji.",

            "any.only":
                "Please select a valid emoji.",

            "any.required":
                "Emoji selection is required.",
        }),

    /* =====================================================
       OPTIONAL FACEBOOK REVIEW URL
    ===================================================== */

    facebook_review_url: Joi.string()
        .trim()
        .uri({
            scheme: [
                "http",
                "https",
            ],
        })
        .max(1000)
        .allow("")
        .allow(null)
        .optional()
        .messages({
            "string.uri":
                "Please enter a valid Facebook review URL.",

            "string.max":
                "Facebook review URL must not exceed 1000 characters.",
        }),

    /* =====================================================
       OPTIONAL SCREENSHOT URL
    ===================================================== */

    screenshot_url: Joi.string()
        .trim()
        .uri({
            scheme: [
                "http",
                "https",
            ],
        })
        .max(1000)
        .allow("")
        .allow(null)
        .optional()
        .messages({
            "string.uri":
                "Please enter a valid screenshot URL.",

            "string.max":
                "Screenshot URL must not exceed 1000 characters.",
        }),

})
    .unknown(false);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    submitMonthlyFacebookReviewSchema,
};