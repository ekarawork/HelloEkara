
"use strict";

const Joi = require("joi");

// =========================
// Common Enums
// =========================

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

// =========================
// Common Fields
// =========================

// Employee ID
const employeeId = Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
        "number.base": "Employee ID must be a number.",
        "number.integer": "Employee ID must be an integer.",
        "number.positive": "Employee ID must be greater than 0.",
        "any.required": "Employee ID is required.",
    });

// Post Date
const postDate = Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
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
        "any.required":
            "Post date is required.",
    });

// Platform
const platform = Joi.string()
    .valid(...PLATFORM_VALUES)
    .required()
    .messages({
        "any.only":
            "Platform must be either meta or google.",
        "any.required":
            "Platform is required.",
    });

// Status
const status = Joi.string()
    .valid(...STATUS_VALUES)
    .messages({
        "any.only":
            "Status must be planned, live, completed, cancelled, or Overdue.",
    });

// Notes
const notes = Joi.string()
    .trim()
    .allow("", null)
    .optional()
    .messages({
        "string.base":
            "Notes must be a string.",
    });

// =========================
// Create Social Calendar Live
// =========================

const createSocialCalendarLiveSchema = Joi.object({
    employee_id: employeeId,

    post_date: postDate,

    platform,

    notes,

}).unknown(false);

// =========================
// Update Social Calendar Live
// =========================

const updateSocialCalendarLiveSchema = Joi.object({
    employee_id: Joi.number()
        .integer()
        .positive()
        .optional()
        .messages({
            "number.base":
                "Employee ID must be a number.",
            "number.integer":
                "Employee ID must be an integer.",
            "number.positive":
                "Employee ID must be greater than 0.",
        }),

    post_date: Joi.string()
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
                "Post date must be in YYYY-MM-DD format.",
            "date.invalid":
                "Post date must be a valid calendar date.",
        }),

    platform: Joi.string()
        .valid(...PLATFORM_VALUES)
        .optional()
        .messages({
            "any.only":
                "Platform must be either meta or google.",
        }),

    notes,

})
    .min(1)
    .unknown(false)
    .messages({
        "object.min":
            "At least one field is required to update the social calendar live.",
    });

// =========================
// Get Social Calendar Live By ID
// =========================

const getSocialCalendarLiveByIdSchema = Joi.object({
    id: Joi.number()
        .integer()
        .positive()
        .required()
        .messages({
            "number.base":
                "Live ID must be a number.",
            "number.integer":
                "Live ID must be an integer.",
            "number.positive":
                "Live ID must be greater than 0.",
            "any.required":
                "Live ID is required.",
        }),
});

// =========================
// Delete Social Calendar Live
// =========================

const deleteSocialCalendarLiveSchema = Joi.object({
    id: Joi.number()
        .integer()
        .positive()
        .required()
        .messages({
            "number.base":
                "Live ID must be a number.",
            "number.integer":
                "Live ID must be an integer.",
            "number.positive":
                "Live ID must be greater than 0.",
            "any.required":
                "Live ID is required.",
        }),
});

// =========================
// Get/List Social Calendar Lives
// =========================

const getSocialCalendarLiveListSchema = Joi.object({
    employee_id: Joi.number()
        .integer()
        .positive()
        .optional()
        .messages({
            "number.base":
                "Employee ID must be a number.",
            "number.integer":
                "Employee ID must be an integer.",
            "number.positive":
                "Employee ID must be greater than 0.",
        }),

    start_date: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .optional()
        .messages({
            "string.pattern.base":
                "Start date must be in YYYY-MM-DD format.",
        }),

    end_date: Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .optional()
        .messages({
            "string.pattern.base":
                "End date must be in YYYY-MM-DD format.",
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
            value.start_date &&
            value.end_date &&
            value.start_date > value.end_date
        ) {
            return helpers.error("date.range");
        }

        return value;
    })
    .messages({
        "date.range":
            "End date must be greater than or equal to start date.",
    });

// =========================
// Update Live Status
// =========================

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

// =========================
// Export
// =========================

module.exports = {
    createSocialCalendarLiveSchema,
    updateSocialCalendarLiveSchema,
    getSocialCalendarLiveByIdSchema,
    deleteSocialCalendarLiveSchema,
    getSocialCalendarLiveListSchema,
    updateSocialCalendarLiveStatusSchema,
};
