
"use strict";

const Joi = require("joi");

/* ========================= Common Validations ========================= */

const teamNameSchema = Joi.string()
    .trim()
    .min(2)
    .max(150)
    .messages({
        "string.empty":
            "Team name is required.",
        "string.min":
            "Team name must be at least 2 characters.",
        "string.max":
            "Team name must not exceed 150 characters.",
    });

const teamDescriptionSchema = Joi.string()
    .trim()
    .max(5000)
    .allow("", null)
    .messages({
        "string.max":
            "Team description must not exceed 5000 characters.",
    });

const teamStatusSchema = Joi.string()
    .valid("ACTIVE", "INACTIVE")
    .messages({
        "any.only":
            "Team status must be ACTIVE or INACTIVE.",
    });

const employeeIdsSchema = Joi.array()
    .items(
        Joi.number()
            .integer()
            .positive()
            .required()
            .messages({
                "number.base":
                    "Employee ID must be a number.",
                "number.integer":
                    "Employee ID must be an integer.",
                "number.positive":
                    "Employee ID must be greater than zero.",
            })
    )
    .unique()
    .messages({
        "array.base":
            "Employee IDs must be an array.",
        "array.unique":
            "Duplicate employee IDs are not allowed.",
    });

/* ========================= Create Team Validation ========================= */

const createTeamSchema = Joi.object({
    /* ========================= Basic Information ========================= */

    name: teamNameSchema
        .required()
        .messages({
            "any.required":
                "Team name is required.",
        }),

    description: teamDescriptionSchema
        .optional(),

    /* ========================= Team Members ========================= */

    employee_ids: employeeIdsSchema
        .default([]),

    /* ========================= Status ========================= */

    status: teamStatusSchema
        .default("ACTIVE"),
});

/* ========================= Update Team Validation ========================= */

const updateTeamSchema = Joi.object({
    /* ========================= Basic Information ========================= */

    name: teamNameSchema
        .optional(),

    description: teamDescriptionSchema
        .optional(),

    /* ========================= Team Members ========================= */

    employee_ids: employeeIdsSchema
        .optional(),

    /* ========================= Status ========================= */

    status: teamStatusSchema
        .optional(),
})
    .min(1)
    .messages({
        "object.min":
            "At least one field is required to update the team.",
    });

/* ========================= Team Status Validation ========================= */

const teamStatusUpdateSchema = Joi.object({
    status: teamStatusSchema
        .required()
        .messages({
            "any.required":
                "Team status is required.",
        }),
});

/* ========================= Add Team Members Validation ========================= */

const addTeamMembersSchema = Joi.object({
    employee_ids: employeeIdsSchema
        .min(1)
        .required()
        .messages({
            "array.min":
                "Please select at least one employee.",
            "any.required":
                "Employee IDs are required.",
        }),
});

/* ========================= Remove Team Member Validation ========================= */

const removeTeamMemberSchema = Joi.object({
    employee_id: Joi.number()
        .integer()
        .positive()
        .required()
        .messages({
            "number.base":
                "Employee ID must be a number.",
            "number.integer":
                "Employee ID must be an integer.",
            "number.positive":
                "Employee ID must be greater than zero.",
            "any.required":
                "Employee ID is required.",
        }),
});

/* ========================= Replace Team Members Validation ========================= */

const replaceTeamMembersSchema = Joi.object({
    employee_ids: employeeIdsSchema
        .required()
        .messages({
            "any.required":
                "Employee IDs are required.",
        }),
});

/* ========================= Team List Query Validation ========================= */

const getTeamsQuerySchema = Joi.object({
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
                "Page must be at least 1.",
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
                "Limit must not exceed 100.",
        }),

    search: Joi.string()
        .trim()
        .allow("")
        .max(150)
        .messages({
            "string.max":
                "Search must not exceed 150 characters.",
        }),

    status: teamStatusSchema
        .optional(),
});

/* ========================= Exports ========================= */

module.exports = {
    // Team
    createTeamSchema,
    updateTeamSchema,
    teamStatusUpdateSchema,

    // Team Members
    addTeamMembersSchema,
    removeTeamMemberSchema,
    replaceTeamMembersSchema,

    // Team List
    getTeamsQuerySchema,
};
