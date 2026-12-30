
"use strict";

const Joi = require("joi");

/* =========================================================
   COMMON ENUMS
========================================================= */

const LEAVE_TYPE_VALUES = [
    "CASUAL",
    "SICK",
    "EARNED",
    "UNPAID",
    "EMERGENCY",
    "OTHER",
];

const DURATION_TYPE_VALUES = [
    "FULL_DAY",
    "HALF_DAY",
    "HOURLY",
];

const LEAVE_STATUS_VALUES = [
    "PENDING",
    "APPROVED",
    "REJECTED",
    "CANCELLED",
];

const HALF_DAY_SESSION_VALUES = [
    "FIRST_HALF",
    "SECOND_HALF",
];

const HOURLY_DURATION_VALUES = [1, 2];

/* =========================================================
   COMMON VALIDATION HELPERS
========================================================= */

// Validate date in YYYY-MM-DD format
const validateDate = (value, helpers) => {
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
};

// Date
const leaveDate = Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .custom(validateDate)
    .messages({
        "string.pattern.base":
            "Date must be in YYYY-MM-DD format.",
        "date.invalid":
            "Please provide a valid calendar date.",
        "string.empty":
            "Date is required.",
    });

// Leave type
const leaveType = Joi.string()
    .valid(...LEAVE_TYPE_VALUES)
    .messages({
        "any.only":
            "Invalid leave type.",
    });

// Duration type
const durationType = Joi.string()
    .valid(...DURATION_TYPE_VALUES)
    .messages({
        "any.only":
            "Duration must be FULL_DAY, HALF_DAY or HOURLY.",
    });

// Half-day session
const halfDaySession = Joi.string()
    .valid(...HALF_DAY_SESSION_VALUES)
    .messages({
        "any.only":
            "Half-day session must be FIRST_HALF or SECOND_HALF.",
    });

// Hourly duration
const hours = Joi.number()
    .integer()
    .valid(...HOURLY_DURATION_VALUES)
    .messages({
        "number.base":
            "Hours must be a number.",
        "number.integer":
            "Hours must be an integer.",
        "any.only":
            "Hourly leave must be either 1 hour or 2 hours.",
    });

// Time
const leaveTime = Joi.string()
    .pattern(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
    .messages({
        "string.pattern.base":
            "Time must be in HH:mm or HH:mm:ss format.",
    });

// Leave reason
const reason = Joi.string()
    .trim()
    .min(1)
    .max(5000)
    .required()
    .messages({
        "string.base":
            "Leave reason must be a string.",
        "string.empty":
            "Leave reason is required.",
        "string.min":
            "Leave reason is required.",
        "string.max":
            "Leave reason cannot exceed 5000 characters.",
        "any.required":
            "Leave reason is required.",
    });

// Admin remarks
const adminRemarks = Joi.string()
    .trim()
    .min(1)
    .max(5000)
    .required()
    .messages({
        "string.base":
            "Admin remarks must be a string.",
        "string.empty":
            "Admin remarks are required.",
        "string.min":
            "Admin remarks are required.",
        "string.max":
            "Admin remarks cannot exceed 5000 characters.",
        "any.required":
            "Admin remarks are required.",
    });

// UUID
const leaveUuid = Joi.string()
    .guid({
        version: [
            "uuidv4",
            "uuidv5",
        ],
    })
    .required()
    .messages({
        "string.guid":
            "Invalid leave request UUID.",
        "any.required":
            "Leave request UUID is required.",
    });

// Common date range validation
const validateDateRange = (value, helpers) => {
    if (
        value.start_date &&
        value.end_date &&
        value.start_date > value.end_date
    ) {
        return helpers.error("date.range");
    }

    return value;
};

// Validate duration-specific fields
const validateDurationPayload = (value, helpers) => {
    const {
        duration_type,
        start_date,
        end_date,
        half_day_session,
        start_time,
        hours,
    } = value;

    if (!duration_type) {
        return value;
    }

    if (duration_type === "FULL_DAY") {
        if (
            half_day_session !== undefined ||
            start_time !== undefined ||
            hours !== undefined
        ) {
            return helpers.error("duration.fullDay");
        }
    }

    if (duration_type === "HALF_DAY") {
        if (
            start_date &&
            end_date &&
            start_date !== end_date
        ) {
            return helpers.error("duration.sameDate");
        }

        if (!half_day_session) {
            return helpers.error("duration.halfDaySession");
        }

        if (
            start_time !== undefined ||
            hours !== undefined
        ) {
            return helpers.error("duration.halfDayFields");
        }
    }

    if (duration_type === "HOURLY") {
        if (
            start_date &&
            end_date &&
            start_date !== end_date
        ) {
            return helpers.error("duration.sameDate");
        }

        if (!start_time || !hours) {
            return helpers.error("duration.hourlyFields");
        }

        if (half_day_session !== undefined) {
            return helpers.error("duration.hourlySession");
        }
    }

    return value;
};

/* =========================================================
   1. CREATE EMPLOYEE LEAVE
========================================================= */

const createEmployeeLeaveSchema = Joi.object({
    leave_type: leaveType
        .required()
        .messages({
            "any.required":
                "Leave type is required.",
        }),

    duration_type: durationType
        .required()
        .messages({
            "any.required":
                "Leave duration type is required.",
        }),

    start_date: leaveDate
        .required()
        .messages({
            "any.required":
                "Start date is required.",
        }),

    end_date: leaveDate
        .required()
        .messages({
            "any.required":
                "End date is required.",
        }),

    half_day_session: halfDaySession
        .optional(),

    start_time: leaveTime
        .optional(),

    hours: hours
        .optional(),

    reason,

    // Attachment path is supplied by upload middleware.
    // Do not accept arbitrary attachment paths from clients.
})
    .custom(validateDateRange)
    .custom(validateDurationPayload)
    .unknown(false)
    .messages({
        "date.range":
            "End date must be greater than or equal to start date.",

        "duration.fullDay":
            "Full-day leave does not accept half-day or hourly fields.",

        "duration.sameDate":
            "Half-day and hourly leave must have the same start and end date.",

        "duration.halfDaySession":
            "Select FIRST_HALF or SECOND_HALF for half-day leave.",

        "duration.halfDayFields":
            "Half-day leave does not accept hourly fields.",

        "duration.hourlyFields":
            "Start time and hours are required for hourly leave.",

        "duration.hourlySession":
            "Hourly leave does not accept a half-day session.",
    });

/* =========================================================
   2. GET EMPLOYEE LEAVE BY UUID
========================================================= */

const getEmployeeLeaveByUuidSchema = Joi.object({
    uuid: leaveUuid,
})
    .unknown(false);

/* =========================================================
   3. CANCEL EMPLOYEE LEAVE
========================================================= */

const cancelEmployeeLeaveSchema = Joi.object({
    uuid: leaveUuid,
})
    .unknown(false);

/* =========================================================
   4. EMPLOYEE LEAVE LIST / FILTERS
========================================================= */
const getEmployeeLeavesSchema = Joi.object({
    leave_type: leaveType.optional(),

    duration_type: durationType.optional(),

    status: Joi.string()
        .valid(...LEAVE_STATUS_VALUES)
        .optional()
        .messages({
            "any.only":
                "Invalid leave status filter.",
        }),

    start_date: leaveDate.optional(),

    end_date: leaveDate.optional(),

    // Pagination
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
                "Page must be greater than 0.",
        }),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(10)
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
   5. ADMIN - GET ALL EMPLOYEE LEAVES
========================================================= */

const getAllEmployeeLeavesSchema = Joi.object({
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

    leave_type: leaveType.optional(),

    duration_type: durationType.optional(),

    status: Joi.string()
        .valid(...LEAVE_STATUS_VALUES)
        .optional()
        .messages({
            "any.only":
                "Invalid leave status filter.",
        }),

    start_date: leaveDate.optional(),

    end_date: leaveDate.optional(),

})
    .custom(validateDateRange)
    .unknown(false)
    .messages({
        "date.range":
            "End date must be greater than or equal to start date.",
    });

/* =========================================================
   6. ADMIN - GET LEAVE DETAILS
========================================================= */

const getAdminEmployeeLeaveSchema = Joi.object({
    uuid: leaveUuid,
})
    .unknown(false);

/* =========================================================
   7. ADMIN - APPROVE EMPLOYEE LEAVE
========================================================= */

const approveEmployeeLeaveSchema = Joi.object({
    admin_remarks: Joi.string()
        .trim()
        .max(5000)
        .allow("", null)
        .optional()
        .messages({
            "string.base":
                "Admin remarks must be a string.",
            "string.max":
                "Admin remarks cannot exceed 5000 characters.",
        }),
})
    .unknown(false);

/* =========================================================
   8. ADMIN - REJECT EMPLOYEE LEAVE
========================================================= */

const rejectEmployeeLeaveSchema = Joi.object({
    admin_remarks: adminRemarks,
})
    .unknown(false);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    createEmployeeLeaveSchema,
    getEmployeeLeaveByUuidSchema,
    cancelEmployeeLeaveSchema,
    getEmployeeLeavesSchema,
    getAllEmployeeLeavesSchema,
    getAdminEmployeeLeaveSchema,
    approveEmployeeLeaveSchema,
    rejectEmployeeLeaveSchema,
};
