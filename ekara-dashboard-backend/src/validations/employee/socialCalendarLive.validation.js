
"use strict";

const Joi = require("joi");

// =========================================================
// COMMON ENUMS
// =========================================================

const PLATFORM_VALUES = [
    "meta",
    "google",
];

const STATUS_VALUES = [
    "planned",
    "live",
    "completed",
    "cancelled",
    "Overdue",
];

// =========================================================
// COMMON FIELDS
// =========================================================

// Post Date
const postDate = Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .custom((value, helpers) => {
        const [year, month, day] = value
            .split("-")
            .map(Number);

        const date = new Date(
            Date.UTC(year, month - 1, day)
        );

        if (
            date.getUTCFullYear() !== year ||
            date.getUTCMonth() !== month - 1 ||
            date.getUTCDate() !== day
        ) {
            return helpers.error("date.invalid");
        }

        return value;
    })
    .messages({
        "string.pattern.base":
            "Post date must be in YYYY-MM-DD format.",
        "date.invalid":
            "Post date must be a valid calendar date.",
    });

// Platform
const platform = Joi.string()
    .trim()
    .valid(...PLATFORM_VALUES)
    .messages({
        "any.only":
            "Platform must be either meta or google.",
        "string.base":
            "Platform must be a string.",
    });

// Notes
const notes = Joi.string()
    .trim()
    .allow("", null)
    .messages({
        "string.base":
            "Notes must be a string.",
    });

// =========================================================
// CREATE EMPLOYEE SOCIAL CALENDAR LIVE
// =========================================================

const createSocialCalendarLiveSchema = Joi.object({
    post_date: postDate.required().messages({
        "any.required":
            "Post date is required.",
    }),

    platform: platform.required().messages({
        "any.required":
            "Platform is required.",
    }),

    notes: notes.optional(),

}).unknown(false);

// =========================================================
// UPDATE EMPLOYEE SOCIAL CALENDAR LIVE
// =========================================================

const updateSocialCalendarLiveSchema = Joi.object({
    post_date: postDate.optional(),

    platform: platform.optional(),

    notes: notes.optional(),

})
    .min(1)
    .unknown(false)
    .messages({
        "object.min":
            "At least one field is required to update the social calendar live.",
    });

// =========================================================
// GET EMPLOYEE SOCIAL CALENDAR LIVE BY UUID
// =========================================================

const getSocialCalendarLiveByUuidSchema = Joi.object({
    uuid: Joi.string()
        .trim()
        .guid({
            version: [
                "uuidv4",
                "uuidv5",
            ],
        })
        .required()
        .messages({
            "string.guid":
                "Invalid social calendar live UUID.",
            "any.required":
                "Social calendar live UUID is required.",
        }),
});

// =========================================================
// GET EMPLOYEE SOCIAL CALENDAR LIVE LIST
// =========================================================

const getSocialCalendarLiveListSchema = Joi.object({
    startDate: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .custom((value, helpers) => {
            const [year, month, day] = value
                .split("-")
                .map(Number);

            const date = new Date(
                Date.UTC(year, month - 1, day)
            );

            if (
                date.getUTCFullYear() !== year ||
                date.getUTCMonth() !== month - 1 ||
                date.getUTCDate() !== day
            ) {
                return helpers.error("date.invalid");
            }

            return value;
        })
        .optional()
        .messages({
            "string.pattern.base":
                "Start date must be in YYYY-MM-DD format.",
            "date.invalid":
                "Start date must be a valid calendar date.",
        }),

    endDate: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .custom((value, helpers) => {
            const [year, month, day] = value
                .split("-")
                .map(Number);

            const date = new Date(
                Date.UTC(year, month - 1, day)
            );

            if (
                date.getUTCFullYear() !== year ||
                date.getUTCMonth() !== month - 1 ||
                date.getUTCDate() !== day
            ) {
                return helpers.error("date.invalid");
            }

            return value;
        })
        .optional()
        .messages({
            "string.pattern.base":
                "End date must be in YYYY-MM-DD format.",
            "date.invalid":
                "End date must be a valid calendar date.",
        }),

    platform: Joi.string()
        .valid(...PLATFORM_VALUES)
        .optional()
        .messages({
            "any.only":
                "Platform must be either meta or google.",
        }),

    status: Joi.string()
        .valid(...STATUS_VALUES)
        .optional()
        .messages({
            "any.only":
                "Invalid social calendar live status.",
        }),

})
    .custom((value, helpers) => {
        if (
            value.startDate &&
            value.endDate &&
            value.startDate > value.endDate
        ) {
            return helpers.error("date.range");
        }

        return value;
    })
    .messages({
        "date.range":
            "End date must be greater than or equal to start date.",
    });

// =========================================================
// UPDATE EMPLOYEE SOCIAL CALENDAR LIVE STATUS
// =========================================================

const updateSocialCalendarLiveStatusSchema = Joi.object({
    status: Joi.string()
        .valid(
            "live",
            "completed"
        )
        .required()
        .messages({
            "any.only":
                "Status must be either live or completed.",
            "any.required":
                "Live status is required.",
        }),
});

// =========================================================
// EXPORT
// =========================================================

module.exports = {
    createSocialCalendarLiveSchema,
    updateSocialCalendarLiveSchema,
    getSocialCalendarLiveByUuidSchema,
    getSocialCalendarLiveListSchema,
    updateSocialCalendarLiveStatusSchema,
};
