
"use strict";

const Joi = require("joi");

/* =========================================================
   COMMON ENUMS
========================================================= */

const ATTENDANCE_STATUS_VALUES = [
    "WORKING",
    "COMPLETED",
    "LEAVE",
    "HALF_DAY_LEAVE",
    "PARTIAL_LEAVE",
    "WEEKLY_OFF",
    "ABSENT",
];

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

// Attendance date
const attendanceDate = Joi.string()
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

// Attendance UUID
const attendanceUuid = Joi.string()
    .guid({
        version: [
            "uuidv4",
            "uuidv5",
        ],
    })
    .required()
    .messages({
        "string.guid":
            "Invalid attendance UUID.",
        "any.required":
            "Attendance UUID is required.",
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

/* =========================================================
   1. EMPLOYEE - CHECK IN
========================================================= */

const checkInEmployeeSchema = Joi.object({})
    .unknown(false);

/* =========================================================
   2. EMPLOYEE - CHECK OUT
========================================================= */

const checkOutEmployeeSchema = Joi.object({})
    .unknown(false);

/* =========================================================
   3. EMPLOYEE - GET TODAY ATTENDANCE
========================================================= */

const getTodayEmployeeAttendanceSchema = Joi.object({})
    .unknown(false);

/* =========================================================
   4. EMPLOYEE - GET ATTENDANCE DETAILS BY UUID
========================================================= */

const getEmployeeAttendanceByUuidSchema = Joi.object({
    uuid: attendanceUuid,
})
    .unknown(false);

/* =========================================================
   5. EMPLOYEE - ATTENDANCE HISTORY / FILTERS
========================================================= */

const getEmployeeAttendanceHistorySchema = Joi.object({
start_date: attendanceDate.required(),
end_date: attendanceDate.required(),
    status: Joi.string()
        .valid(...ATTENDANCE_STATUS_VALUES)
        .optional()
        .messages({
            "any.only":
                "Invalid attendance status filter.",
        }),

    limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(30)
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

    offset: Joi.number()
        .integer()
        .min(0)
        .default(0)
        .messages({
            "number.base":
                "Offset must be a number.",
            "number.integer":
                "Offset must be an integer.",
            "number.min":
                "Offset cannot be negative.",
        }),

})
    .custom(validateDateRange)
    .unknown(false)
    .messages({
        "date.range":
            "End date must be greater than or equal to start date.",
    });

    /* =========================================================
   6. EMPLOYEE - EXPORT ATTENDANCE
========================================================= */

const exportEmployeeAttendanceSchema = Joi.object({
    start_date: attendanceDate.required(),

    end_date: attendanceDate.required(),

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
    checkInEmployeeSchema,
    checkOutEmployeeSchema,
    getTodayEmployeeAttendanceSchema,
    getEmployeeAttendanceByUuidSchema,
    getEmployeeAttendanceHistorySchema,
    exportEmployeeAttendanceSchema,
};
