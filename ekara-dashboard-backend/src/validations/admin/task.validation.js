"use strict";

const Joi = require("joi");

/* ========================= Create Task Validation ========================= */

const createTaskSchema = Joi.object({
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
        .allow("")
        .allow(null)
        .messages({
            "string.base":
                "Task description must be a valid text.",
        }),

    /* ========================= Client ========================= */

    client_id: Joi.number()
        .integer()
        .positive()
        .required()
        .messages({
            "number.base":
                "Client is required.",
            "number.integer":
                "Client ID must be a valid integer.",
            "number.positive":
                "Client ID must be a valid positive number.",
            "any.required":
                "Client is required.",
        }),

    /* ========================= Multiple Employee Assignment ========================= */

    employee_ids: Joi.array()
        .items(
            Joi.number()
                .integer()
                .positive()
        )
        .min(1)
        .unique()
        .required()
        .messages({
            "array.base":
                "Employees must be provided as a valid array.",
            "array.min":
                "At least one employee must be assigned.",
            "array.unique":
                "The same employee cannot be assigned more than once.",
            "any.required":
                "At least one employee must be assigned.",
            "number.base":
                "Employee ID must be a valid number.",
            "number.integer":
                "Employee ID must be a valid integer.",
            "number.positive":
                "Employee ID must be a valid positive number.",
        }),

    /* ========================= Priority ========================= */

    priority: Joi.string()
        .valid(
            "LOW",
            "MEDIUM",
            "HIGH",
            "URGENT"
        )
        .default("MEDIUM")
        .messages({
            "any.only":
                "Priority must be LOW, MEDIUM, HIGH, or URGENT.",
        }),

    /* ========================= Schedule ========================= */

    start_date: Joi.date()
        .iso()
        .allow(null, "")
        .messages({
            "date.base":
                "Start date must be a valid date.",
            "date.format":
                "Start date must be in YYYY-MM-DD format.",
        }),

    due_date: Joi.date()
        .iso()
        .allow(null, "")
        .messages({
            "date.base":
                "Due date must be a valid date.",
            "date.format":
                "Due date must be in YYYY-MM-DD format.",
        }),

    /* ========================= Estimated Hours ========================= */

    estimated_hours: Joi.number()
        .precision(2)
        .min(0)
        .max(999999.99)
        .allow(null, "")
        .messages({
            "number.base":
                "Estimated hours must be a valid number.",
            "number.min":
                "Estimated hours cannot be negative.",
            "number.max":
                "Estimated hours must not exceed 999999.99.",
        }),

})

    /* ========================= Date Validation ========================= */

    .custom((value, helpers) => {
        if (
            value.start_date &&
            value.due_date
        ) {
            const startDate =
                new Date(value.start_date);

            const dueDate =
                new Date(value.due_date);

            if (startDate > dueDate) {
                return helpers.error(
                    "any.invalid"
                );
            }
        }

        return value;
    })

    .messages({
        "any.invalid":
            "Due date must be greater than or equal to start date.",
    });

/* ========================= Update Task Validation ========================= */

const updateTaskSchema = Joi.object({
    /* ========================= Basic Information ========================= */

    title: Joi.string()
        .trim()
        .min(2)
        .max(255)
        .messages({
            "string.min":
                "Task title must be at least 2 characters.",
            "string.max":
                "Task title must not exceed 255 characters.",
        }),

    description: Joi.string()
        .trim()
        .allow("")
        .allow(null)
        .messages({
            "string.base":
                "Task description must be a valid text.",
        }),

    /* ========================= Client ========================= */

    client_id: Joi.number()
        .integer()
        .positive()
        .messages({
            "number.base":
                "Client ID must be a valid number.",
            "number.integer":
                "Client ID must be a valid integer.",
            "number.positive":
                "Client ID must be a valid positive number.",
        }),

    /* ========================= Multiple Employee Assignment ========================= */

    employee_ids: Joi.array()
        .items(
            Joi.number()
                .integer()
                .positive()
        )
        .min(1)
        .unique()
        .optional()
        .messages({
            "array.base":
                "Employees must be provided as a valid array.",
            "array.min":
                "At least one employee must be assigned.",
            "array.unique":
                "The same employee cannot be assigned more than once.",
            "number.base":
                "Employee ID must be a valid number.",
            "number.integer":
                "Employee ID must be a valid integer.",
            "number.positive":
                "Employee ID must be a valid positive number.",
        }),

    /* ========================= Priority ========================= */

    priority: Joi.string()
        .valid(
            "LOW",
            "MEDIUM",
            "HIGH",
            "URGENT"
        )
        .messages({
            "any.only":
                "Priority must be LOW, MEDIUM, HIGH, or URGENT.",
        }),

    /* ========================= Schedule ========================= */

    start_date: Joi.date()
        .iso()
        .allow(null, "")
        .messages({
            "date.base":
                "Start date must be a valid date.",
            "date.format":
                "Start date must be in YYYY-MM-DD format.",
        }),

    due_date: Joi.date()
        .iso()
        .allow(null, "")
        .messages({
            "date.base":
                "Due date must be a valid date.",
            "date.format":
                "Due date must be in YYYY-MM-DD format.",
        }),

    /* ========================= Estimated Hours ========================= */

    estimated_hours: Joi.number()
        .precision(2)
        .min(0)
        .max(999999.99)
        .allow(null, "")
        .messages({
            "number.base":
                "Estimated hours must be a valid number.",
            "number.min":
                "Estimated hours cannot be negative.",
            "number.max":
                "Estimated hours must not exceed 999999.99.",
        }),
})

    /* ========================= Date Validation ========================= */

    .custom((value, helpers) => {
        if (
            value.start_date &&
            value.due_date
        ) {
            const startDate =
                new Date(value.start_date);

            const dueDate =
                new Date(value.due_date);

            if (startDate > dueDate) {
                return helpers.error(
                    "any.invalid"
                );
            }
        }

        return value;
    })

    .messages({
        "any.invalid":
            "Due date must be greater than or equal to start date.",
    });

/* ========================= Task Priority Validation ========================= */

const taskPrioritySchema = Joi.object({
    priority: Joi.string()
        .valid(
            "LOW",
            "MEDIUM",
            "HIGH",
            "URGENT"
        )
        .required()
        .messages({
            "any.only":
                "Priority must be LOW, MEDIUM, HIGH, or URGENT.",
            "any.required":
                "Task priority is required.",
        }),
});


/* ========================= Task Assignment Validation ========================= */
const taskAssignmentSchema = Joi.object({
    employee_id: Joi.number()
        .integer()
        .positive()
        .required()
        .messages({
            "number.base":
                "Employee ID must be a valid number.",
            "number.integer":
                "Employee ID must be a valid integer.",
            "number.positive":
                "Employee ID must be a valid positive number.",
            "any.required":
                "Employee is required.",
        }),
});

/* ========================= Task Overdue Reason Review Validation ========================= */

const taskOverdueReasonReviewSchema = Joi.object({
    /* ========================= Review Status ========================= */

    review_status: Joi.string()
        .valid(
            "VALID",
            "INVALID"
        )
        .required()
        .messages({
            "string.base":
                "Review status must be a valid string.",
            "any.only":
                "Review status must be VALID or INVALID.",
            "any.required":
                "Review status is required.",
        }),

    /* ========================= Admin Remark ========================= */

    admin_remark: Joi.string()
        .trim()
        .max(5000)
        .allow("", null)
        .optional()
        .messages({
            "string.base":
                "Admin remark must be a valid text.",
            "string.max":
                "Admin remark cannot exceed 5000 characters.",
        }),
})

    /* ========================= Conditional Remark Validation ========================= */

    .custom((value, helpers) => {
        if (
            value.review_status === "INVALID" &&
            !value.admin_remark?.trim()
        ) {
            return helpers.error(
                "any.invalid"
            );
        }

        return value;
    })

    .messages({
        "any.invalid":
            "Admin remark is required when rejecting an overdue reason.",
    });


/* ========================= Monthly Tasks Validation ========================= */

const createMonthlyTasksSchema = Joi.object({
    // Selected month: YYYY-MM
    month: Joi.string()
        .pattern(/^\d{4}-(0[1-9]|1[0-2])$/)
        .required()
        .messages({
            "string.pattern.base":
                "Month must be in YYYY-MM format.",
            "any.required":
                "Month is required.",
        }),

    // Common client for all tasks
    client_id: Joi.number()
        .integer()
        .positive()
        .required()
        .messages({
            "number.base": "Client is required.",
            "number.integer": "Client ID must be a valid integer.",
            "number.positive": "Client ID must be positive.",
            "any.required": "Client is required.",
        }),

    // Common employees for all tasks
    employee_ids: Joi.array()
        .items(
            Joi.number()
                .integer()
                .positive()
        )
        .min(1)
        .unique()
        .required()
        .messages({
            "array.base": "Employees must be a valid array.",
            "array.min": "At least one employee must be assigned.",
            "array.unique":
                "The same employee cannot be assigned more than once.",
            "any.required": "At least one employee is required.",
        }),

    // Multiple task entries
    tasks: Joi.array()
        .items(
            Joi.object({
                title: Joi.string()
                    .trim()
                    .min(2)
                    .max(255)
                    .required()
                    .messages({
                        "string.empty": "Task title is required.",
                        "string.min":
                            "Task title must be at least 2 characters.",
                        "string.max":
                            "Task title cannot exceed 255 characters.",
                        "any.required": "Task title is required.",
                    }),

                description: Joi.string()
                    .trim()
                    .allow("", null)
                    .optional(),

                priority: Joi.string()
                    .valid("LOW", "MEDIUM", "HIGH", "URGENT")
                    .default("MEDIUM"),

                start_date: Joi.date()
                    .iso()
                    .allow(null, "")
                    .optional(),

                due_date: Joi.date()
                    .iso()
                    .allow(null, "")
                    .optional(),

                estimated_hours: Joi.number()
                    .precision(2)
                    .min(0)
                    .max(999999.99)
                    .allow(null, "")
                    .optional(),
            }).custom((value, helpers) => {
                if (
                    value.start_date &&
                    value.due_date &&
                    new Date(value.start_date) >
                        new Date(value.due_date)
                ) {
                    return helpers.error("any.invalid");
                }

                return value;
            }).messages({
                "any.invalid":
                    "Due date must be greater than or equal to start date.",
            })
        )
        .min(1)
        .max(100)
        .required()
        .messages({
            "array.base": "Tasks must be provided as an array.",
            "array.min": "At least one task is required.",
            "array.max": "You cannot create more than 100 tasks at once.",
            "any.required": "Monthly tasks are required.",
        }),
});


/* ========================= Exports ========================= */

module.exports = {
    createTaskSchema,
    createMonthlyTasksSchema,
    updateTaskSchema,
    taskPrioritySchema,
    taskAssignmentSchema,
    taskOverdueReasonReviewSchema,
};
