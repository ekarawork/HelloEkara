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

// Client ID
const clientId = Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
        "number.base": "Client ID must be a number.",
        "number.integer": "Client ID must be an integer.",
        "number.positive": "Client ID must be greater than 0.",
        "any.required": "Client ID is required.",
    });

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

// Time validation (HH:mm or HH:mm:ss)
const timeField = Joi.string()
    .pattern(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
    .messages({
        "string.pattern.base":
            "{{#label}} must be a valid time in HH:mm or HH:mm:ss format.",
    });

// Notes
const notes = Joi.string()
    .trim()
    .max(5000)
    .allow("", null)
    .optional()
    .messages({
        "string.base": "Notes must be a string.",
        "string.max": "Notes cannot exceed 5000 characters.",
    });

// Status
const status = Joi.string()
    .valid(...STATUS_VALUES)
    .messages({
        "any.only":
            "Status must be pending, confirmed, delayed, completed, or cancelled.",
    });

// Cancellation reason
const cancellationReason = Joi.string()
    .trim()
    .min(3)
    .max(2000)
    .messages({
        "string.base":
            "Cancellation reason must be a string.",
        "string.empty":
            "Cancellation reason is required.",
        "string.min":
            "Cancellation reason must contain at least 3 characters.",
        "string.max":
            "Cancellation reason cannot exceed 2000 characters.",
        "any.required":
            "Cancellation reason is required.",
    });

/* =========================================================
   DATE AND TIME RANGE VALIDATION
========================================================= */

const validateScheduleRange = (value, helpers) => {
    const {
        start_date,
        end_date,
        start_time,
        end_time,
    } = value;

    // End date cannot be before start date.
    if (
        start_date &&
        end_date &&
        end_date < start_date
    ) {
        return helpers.error("schedule.dateRange");
    }

    // Validate time when both dates are the same.
    if (
        start_date &&
        end_date &&
        start_date === end_date &&
        start_time &&
        end_time
    ) {
        const toSeconds = (time) => {
            const [hours, minutes, seconds = 0] =
                time.split(":").map(Number);

            return hours * 3600 + minutes * 60 + seconds;
        };

        if (toSeconds(end_time) <= toSeconds(start_time)) {
            return helpers.error("schedule.timeRange");
        }
    }

    return value;
};

const rangeMessages = {
    "schedule.dateRange":
        "End date cannot be before start date.",

    "schedule.timeRange":
        "End time must be after start time for the same date.",
};

/* =========================================================
   1. CREATE CLIENT SHOOT SCHEDULE
========================================================= */

const createShootScheduleSchema = Joi.object({
    client_id: clientId,

    employee_id: employeeId,

    start_date: dateField
        .label("Start date")
        .required()
        .messages({
            "any.required": "Start date is required.",
        }),

    end_date: dateField
        .label("End date")
        .required()
        .messages({
            "any.required": "End date is required.",
        }),

    start_time: timeField
        .label("Start time")
        .required()
        .messages({
            "any.required": "Start time is required.",
        }),

    end_time: timeField
        .label("End time")
        .required()
        .messages({
            "any.required": "End time is required.",
        }),

    notes,

    status: status.default("pending"),
})
    .custom(validateScheduleRange)
    .messages(rangeMessages);

/* =========================================================
   2. UPDATE CLIENT SHOOT SCHEDULE
========================================================= */

const updateShootScheduleSchema = Joi.object({
    client_id: clientId.optional(),

    employee_id: employeeId.optional(),

    start_date: dateField
        .label("Start date")
        .optional(),

    end_date: dateField
        .label("End date")
        .optional(),

    start_time: timeField
        .label("Start time")
        .optional(),

    end_time: timeField
        .label("End time")
        .optional(),

    notes,

    status: status.optional(),

    cancellation_reason: Joi.when("status", {
        is: "cancelled",

        then: cancellationReason.required(),

        otherwise: Joi.forbidden(),
    }),
})
    .min(1)
    .custom(validateScheduleRange)
    .messages({
        ...rangeMessages,

        "object.min":
            "At least one field is required to update the shoot schedule.",
    });

/* =========================================================
   3. GET SHOOT SCHEDULE BY ID
========================================================= */

const getShootScheduleByIdSchema = Joi.object({
    uuid: Joi.string()
        .guid({ version: ["uuidv4"] })
        .required()
        .messages({
            "string.base": "Shoot schedule UUID must be a string.",
            "string.guid": "Invalid shoot schedule UUID.",
            "any.required": "Shoot schedule UUID is required.",
        }),
});

/* =========================================================
   4. DELETE SHOOT SCHEDULE
========================================================= */

const deleteShootScheduleSchema = Joi.object({
    uuid: Joi.string()
        .guid({ version: ["uuidv4"] })
        .required()
        .messages({
            "string.base": "Shoot schedule UUID must be a string.",
            "string.guid": "Invalid shoot schedule UUID.",
            "any.required": "Shoot schedule UUID is required.",
        }),
});

/* =========================================================
   5. GET / LIST SHOOT SCHEDULES
========================================================= */

const getShootScheduleListSchema = Joi.object({
    client_id: clientId.optional(),

    employee_id: employeeId.optional(),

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
    .custom(validateScheduleRange)
    .messages(rangeMessages);

/* =========================================================
   6. CONFIRM SHOOT SCHEDULE
========================================================= */

const confirmShootScheduleSchema = Joi.object({})
    .default({});

/* =========================================================
   7. DELAY SHOOT SCHEDULE
========================================================= */

const delayShootScheduleSchema = Joi.object({
    start_date: dateField
        .label("Start date")
        .required(),

    end_date: dateField
        .label("End date")
        .required(),

    start_time: timeField
        .label("Start time")
        .required(),

    end_time: timeField
        .label("End time")
        .required(),

    notes,
})
    .custom(validateScheduleRange)
    .messages(rangeMessages);

/* =========================================================
   8. COMPLETE SHOOT SCHEDULE
========================================================= */

const completeShootScheduleSchema = Joi.object({})
    .default({});

/* =========================================================
   9. CANCEL SHOOT SCHEDULE
========================================================= */

const cancelShootScheduleSchema = Joi.object({
    cancellation_reason: cancellationReason.required(),
});

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    createShootScheduleSchema,

    updateShootScheduleSchema,

    getShootScheduleByIdSchema,

    deleteShootScheduleSchema,

    getShootScheduleListSchema,

    confirmShootScheduleSchema,

    delayShootScheduleSchema,

    completeShootScheduleSchema,

    cancelShootScheduleSchema,
};