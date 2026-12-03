
"use strict";

const Joi = require("joi");

/* ========================= Common Constants ========================= */

const TASK_PRIORITIES = [
    "LOW",
    "MEDIUM",
    "HIGH",
    "URGENT",
];

const TASK_STATUSES = [
    "PENDING",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
];

/* ========================= Create Employee Task Validation ========================= */

const createEmployeeTaskSchema = Joi.object({

    /* ========================= Basic Information ========================= */

    title: Joi.string()
        .trim()
        .min(2)
        .max(255)
        .required()
        .messages({
            "string.empty":
                "Task title is required.",
            "string.min":
                "Task title must be at least 2 characters.",
            "string.max":
                "Task title must not exceed 255 characters.",
            "any.required":
                "Task title is required.",
        }),

    description: Joi.string()
        .trim()
        .allow("", null)
        .optional()
        .messages({
            "string.base":
                "Task description must be valid text.",
        }),

    category: Joi.string()
        .trim()
        .max(100)
        .allow("", null)
        .optional()
        .messages({
            "string.max":
                "Task category must not exceed 100 characters.",
        }),

    /* ========================= Priority ========================= */

    priority: Joi.string()
        .valid(...TASK_PRIORITIES)
        .default("MEDIUM")
        .messages({
            "any.only":
                "Priority must be LOW, MEDIUM, HIGH, or URGENT.",
        }),

    /* ========================= Status ========================= */

    status: Joi.string()
        .valid(
            "PENDING",
            "IN_PROGRESS",
            "COMPLETED"
        )
        .default("PENDING")
        .messages({
            "any.only":
                "Status must be PENDING, IN_PROGRESS, or COMPLETED.",
        }),

    /* ========================= Task Schedule ========================= */

    task_date: Joi.date()
        .iso()
        .required()
        .messages({
            "date.base":
                "Task date must be a valid date.",
            "date.format":
                "Task date must be in YYYY-MM-DD format.",
            "any.required":
                "Task date is required.",
        }),

    due_date: Joi.date()
        .iso()
        .allow(null, "")
        .optional()
        .messages({
            "date.base":
                "Due date must be a valid date.",
            "date.format":
                "Due date must be in YYYY-MM-DD format.",
        }),

    reminder_at: Joi.date()
        .iso()
        .allow(null, "")
        .optional()
        .messages({
            "date.base":
                "Reminder must be a valid date and time.",
            "date.format":
                "Reminder must be a valid ISO date.",
        }),

    /* ========================= Notes ========================= */

    notes: Joi.string()
        .trim()
        .allow("", null)
        .optional()
        .messages({
            "string.base":
                "Notes must be valid text.",
        }),

})

    /* ========================= Date Validation ========================= */

    .custom((value, helpers) => {

        if (
            value.task_date &&
            value.due_date
        ) {
            const taskDate =
                new Date(value.task_date);

            const dueDate =
                new Date(value.due_date);

            if (taskDate > dueDate) {
                return helpers.error("any.invalid");
            }
        }

        return value;
    })

    .messages({
        "any.invalid":
            "Due date must be greater than or equal to task date.",
    });

/* ========================= Update Employee Task Validation ========================= */

const updateEmployeeTaskSchema = Joi.object({

    title: Joi.string()
        .trim()
        .min(2)
        .max(255)
        .optional()
        .messages({
            "string.min":
                "Task title must be at least 2 characters.",
            "string.max":
                "Task title must not exceed 255 characters.",
        }),

    description: Joi.string()
        .trim()
        .allow("", null)
        .optional()
        .messages({
            "string.base":
                "Task description must be valid text.",
        }),

    category: Joi.string()
        .trim()
        .max(100)
        .allow("", null)
        .optional()
        .messages({
            "string.max":
                "Task category must not exceed 100 characters.",
        }),

    priority: Joi.string()
        .valid(...TASK_PRIORITIES)
        .optional()
        .messages({
            "any.only":
                "Priority must be LOW, MEDIUM, HIGH, or URGENT.",
        }),

    task_date: Joi.date()
        .iso()
        .optional()
        .messages({
            "date.base":
                "Task date must be a valid date.",
            "date.format":
                "Task date must be in YYYY-MM-DD format.",
        }),

    due_date: Joi.date()
        .iso()
        .allow(null, "")
        .optional()
        .messages({
            "date.base":
                "Due date must be a valid date.",
            "date.format":
                "Due date must be in YYYY-MM-DD format.",
        }),

    reminder_at: Joi.date()
        .iso()
        .allow(null, "")
        .optional()
        .messages({
            "date.base":
                "Reminder must be a valid date and time.",
            "date.format":
                "Reminder must be a valid ISO date.",
        }),

    notes: Joi.string()
        .trim()
        .allow("", null)
        .optional()
        .messages({
            "string.base":
                "Notes must be valid text.",
        }),

})

    .min(1)
    .messages({
        "object.min":
            "At least one field is required to update the task.",
    })

    /* ========================= Date Validation ========================= */

    .custom((value, helpers) => {

        if (
            value.task_date &&
            value.due_date
        ) {
            const taskDate =
                new Date(value.task_date);

            const dueDate =
                new Date(value.due_date);

            if (taskDate > dueDate) {
                return helpers.error("any.invalid");
            }
        }

        return value;
    })

    .messages({
        "any.invalid":
            "Due date must be greater than or equal to task date.",
    });

/* ========================= Employee Task Status Validation ========================= */

const employeeTaskStatusSchema = Joi.object({

    status: Joi.string()
        .valid(...TASK_STATUSES)
        .required()
        .messages({
            "any.only":
                "Status must be PENDING, IN_PROGRESS, COMPLETED, or CANCELLED.",
            "any.required":
                "Task status is required.",
        }),

});

/* ========================= Complete Employee Task Validation ========================= */

const completeEmployeeTaskSchema = Joi.object({

    notes: Joi.string()
        .trim()
        .allow("", null)
        .optional()
        .messages({
            "string.base":
                "Completion notes must be valid text.",
        }),

});

/* ========================= Monthly Progress Validation ========================= */

const monthlyTaskProgressSchema = Joi.object({

    month: Joi.number()
        .integer()
        .min(1)
        .max(12)
        .required()
        .messages({
            "number.base":
                "Month must be a valid number.",
            "number.integer":
                "Month must be a whole number.",
            "number.min":
                "Month must be between 1 and 12.",
            "number.max":
                "Month must be between 1 and 12.",
            "any.required":
                "Month is required.",
        }),

    year: Joi.number()
        .integer()
        .min(2000)
        .max(2100)
        .required()
        .messages({
            "number.base":
                "Year must be a valid number.",
            "number.integer":
                "Year must be a whole number.",
            "number.min":
                "Year must not be earlier than 2000.",
            "number.max":
                "Year must not exceed 2100.",
            "any.required":
                "Year is required.",
        }),

});

/* ========================= Task List Query Validation ========================= */

const employeeTaskListSchema = Joi.object({

    page: Joi.number()
        .integer()
        .min(1)
        .default(1)
        .messages({
            "number.base":
                "Page must be a valid number.",
            "number.integer":
                "Page must be a whole number.",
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
                "Limit must be a valid number.",
            "number.integer":
                "Limit must be a whole number.",
            "number.min":
                "Limit must be at least 1.",
            "number.max":
                "Limit cannot exceed 100.",
        }),

    search: Joi.string()
        .trim()
        .allow("")
        .optional(),

    status: Joi.string()
        .valid(...TASK_STATUSES, "OVERDUE")
        .optional()
        .messages({
            "any.only":
                "Invalid task status.",
        }),

    priority: Joi.string()
        .valid(...TASK_PRIORITIES)
        .optional()
        .messages({
            "any.only":
                "Invalid task priority.",
        }),

    task_date: Joi.date()
        .iso()
        .optional()
        .messages({
            "date.base":
                "Task date must be a valid date.",
        }),

    due_date: Joi.date()
        .iso()
        .optional()
        .messages({
            "date.base":
                "Due date must be a valid date.",
        }),

});

/* ========================= Exports ========================= */

module.exports = {
    createEmployeeTaskSchema,
    updateEmployeeTaskSchema,
    employeeTaskStatusSchema,
    completeEmployeeTaskSchema,
    monthlyTaskProgressSchema,
    employeeTaskListSchema,
};
