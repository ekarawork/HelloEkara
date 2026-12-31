
const Joi = require("joi");

// =====================================================
// CREATE SHARED NOTE
// =====================================================

const createSharedNoteSchema = Joi.object({

    title: Joi.string()
        .trim()
        .min(1)
        .max(255)
        .required()
        .messages({
            "string.empty": "Note title is required.",
            "string.min": "Note title is required.",
            "string.max": "Note title cannot exceed 255 characters.",
            "any.required": "Note title is required.",
        }),

    description: Joi.string()
        .trim()
        .min(1)
        .required()
        .messages({
            "string.empty": "Note description is required.",
            "string.min": "Note description is required.",
            "any.required": "Note description is required.",
        }),

    priority: Joi.string()
        .valid("HIGH", "MEDIUM", "LOW")
        .default("MEDIUM")
        .messages({
            "any.only": "Priority must be HIGH, MEDIUM, or LOW.",
            "string.base": "Priority must be a valid string.",
        }),

});


// =====================================================
// SHARED NOTE UUID
// =====================================================

const sharedNoteUuidSchema = Joi.object({

    uuid: Joi.string()
        .guid({
            version: ["uuidv4"],
        })
        .required()
        .messages({
            "string.guid": "Please provide a valid note UUID.",
            "any.required": "Note UUID is required.",
        }),

});


// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    createSharedNoteSchema,
    sharedNoteUuidSchema,
};
