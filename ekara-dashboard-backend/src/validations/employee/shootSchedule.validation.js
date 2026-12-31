"use strict";

const Joi = require("joi");

/* =========================================================
   COMMON ENUMS
========================================================= */

const STATUS_VALUES = [
    "pending",
    "confirmed",
    "delayed",
    "completed",
    "cancelled",
];

/* =========================================================
   COMMON DATE FIELD
========================================================= */

const dateField = (label) =>
    Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .custom((value, helpers) => {
            const date = new Date(
                `${value}T00:00:00.000Z`
            );

            if (
                Number.isNaN(date.getTime()) ||
                date.toISOString().slice(0, 10) !== value
            ) {
                return helpers.error("date.invalid");
            }

            return value;
        })
        .messages({
            "string.pattern.base":
                `${label} must be in YYYY-MM-DD format.`,

            "date.invalid":
                `${label} must be a valid calendar date.`,
        });

/* =========================================================
   COMMON UUID FIELD
========================================================= */

const shootScheduleUuid = Joi.string()
    .trim()
    .guid({
        version: [
            "uuidv4",
            "uuidv5",
        ],
    })
    .messages({
        "string.guid":
            "Invalid shoot schedule UUID.",

        "any.required":
            "Shoot schedule UUID is required.",
    });

/* =========================================================
   COMMON STATUS FIELD
========================================================= */

const shootScheduleStatus = Joi.string()
    .valid(...STATUS_VALUES)
    .messages({
        "any.only":
            "Invalid shoot schedule status.",

        "string.base":
            "Shoot schedule status must be a string.",
    });

/* =========================================================
   COMMON CLIENT ID FIELD
========================================================= */

const clientId = Joi.number()
    .integer()
    .positive()
    .messages({
        "number.base":
            "Client ID must be a number.",

        "number.integer":
            "Client ID must be an integer.",

        "number.positive":
            "Client ID must be positive.",
    });

/* =========================================================
   COMMON DATE RANGE VALIDATION
========================================================= */

const validateDateRange = (value, helpers) => {
    if (
        value.startDate &&
        value.endDate &&
        value.startDate > value.endDate
    ) {
        return helpers.error("date.range");
    }

    return value;
};

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE LIST
========================================================= */

const getShootScheduleListSchema = Joi.object({
    clientId: clientId.optional(),

    startDate: dateField("Start date").optional(),

    endDate: dateField("End date").optional(),

    status: shootScheduleStatus.optional(),

    search: Joi.string()
        .trim()
        .max(255)
        .allow("")
        .optional()
        .messages({
            "string.base":
                "Search must be a string.",

            "string.max":
                "Search cannot exceed 255 characters.",
        }),

    page: Joi.number()
        .integer()
        .min(1)
        .default(1)
        .messages({
            "number.base":
                "Page must be a number.",

            "number.integer":
                "Page must be an integer.",

            "number.min":
                "Page must be greater than or equal to 1.",
        }),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(100)
        .messages({
            "number.base":
                "Limit must be a number.",

            "number.integer":
                "Limit must be an integer.",

            "number.min":
                "Limit must be at least 1.",

            "number.max":
                "Limit cannot exceed 100.",
        }),
})
    .custom(validateDateRange)
    .unknown(false)
    .messages({
        "date.range":
            "End date must be greater than or equal to start date.",
    });

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE BY UUID
========================================================= */

const getShootScheduleByUuidSchema = Joi.object({
    uuid: shootScheduleUuid.required(),
}).unknown(false);

/* =========================================================
   GET EMPLOYEE UPCOMING SHOOTS
========================================================= */

const getUpcomingShootSchedulesSchema = Joi.object({
    currentDate: dateField("Current date").required()
        .messages({
            "any.required":
                "Current date is required.",
        }),
}).unknown(false);

/* =========================================================
   GET EMPLOYEE OVERDUE SHOOTS
========================================================= */

const getOverdueShootSchedulesSchema = Joi.object({
    currentDate: dateField("Current date").required()
        .messages({
            "any.required":
                "Current date is required.",
        }),
}).unknown(false);

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE STATISTICS
========================================================= */

const getShootScheduleStatsSchema = Joi.object({
    clientId: clientId.optional(),

    startDate: dateField("Start date").optional(),

    endDate: dateField("End date").optional(),
})
    .custom(validateDateRange)
    .unknown(false)
    .messages({
        "date.range":
            "End date must be greater than or equal to start date.",
    });

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getShootScheduleListSchema,

    getShootScheduleByUuidSchema,

    getUpcomingShootSchedulesSchema,

    getOverdueShootSchedulesSchema,

    getShootScheduleStatsSchema,
};