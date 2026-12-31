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
   COMMON FIELDS
========================================================= */

// Date validation
const dateField = Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .custom((value, helpers) => {
        const date = new Date(`${value}T00:00:00Z`);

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
            "{{#label}} must be in YYYY-MM-DD format.",

        "date.invalid":
            "{{#label}} must be a valid date.",
    });

// Status
const status = Joi.string()
    .valid(...STATUS_VALUES)
    .messages({
        "any.only":
            "Status must be pending, confirmed, delayed, completed, or cancelled.",
    });

/* =========================================================
   DATE RANGE VALIDATION
========================================================= */

const validateDateRange = (value, helpers) => {
    const {
        start_date,
        end_date,
    } = value;

    if (
        start_date &&
        end_date &&
        end_date < start_date
    ) {
        return helpers.error("schedule.dateRange");
    }

    return value;
};

const rangeMessages = {
    "schedule.dateRange":
        "End date cannot be before start date.",
};

/* =========================================================
   1. GET SHOOT SCHEDULE BY UUID
========================================================= */

const getShootScheduleByIdSchema = Joi.object({
    uuid: Joi.string()
        .guid({ version: ["uuidv4"] })
        .required()
        .messages({
            "string.base":
                "Shoot schedule UUID must be a string.",

            "string.guid":
                "Invalid shoot schedule UUID.",

            "any.required":
                "Shoot schedule UUID is required.",
        }),
});

/* =========================================================
   2. GET / LIST CLIENT SHOOT SCHEDULES
========================================================= */

const getShootScheduleListSchema = Joi.object({
    status: status.optional(),

    start_date: dateField
        .label("Start date")
        .optional(),

    end_date: dateField
        .label("End date")
        .optional(),

    search: Joi.string()
        .trim()
        .max(255)
        .allow("")
        .optional(),

    page: Joi.number()
        .integer()
        .min(1)
        .default(1),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(10),
})
    .custom(validateDateRange)
    .messages(rangeMessages);

/* =========================================================
   3. GET SHOOT SCHEDULE STATS
========================================================= */

const getShootScheduleStatsSchema = Joi.object({
    start_date: dateField
        .label("Start date")
        .optional(),

    end_date: dateField
        .label("End date")
        .optional(),
})
    .custom(validateDateRange)
    .messages(rangeMessages);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getShootScheduleByIdSchema,

    getShootScheduleListSchema,

    getShootScheduleStatsSchema,
};