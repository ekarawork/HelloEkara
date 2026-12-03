
const Joi = require("joi");

// =====================================================
// LOGIN
// =====================================================

const loginSchema = Joi.object({
    email: Joi.string()
        .email()
        .trim()
        .lowercase()
        .required()
        .messages({
            "string.empty": "Email is required.",
            "string.email": "Please enter a valid email.",
            "any.required": "Email is required.",
        }),

    password: Joi.string()
        .min(8)
        .max(128)
        .required()
        .messages({
            "string.empty": "Password is required.",
            "string.min": "Password must be at least 8 characters.",
            "string.max": "Password must not exceed 128 characters.",
            "any.required": "Password is required.",
        }),

    remember_me: Joi.boolean().default(false),
});

// =====================================================
// REFRESH TOKEN
// =====================================================

const refreshTokenSchema = Joi.object({
    refreshToken: Joi.string()
        .required()
        .messages({
            "any.required": "Refresh token is required.",
        }),
});

// =====================================================
// RESEND FIRST LOGIN OTP
// =====================================================

const resendFirstLoginOtpSchema = Joi.object({
    setup_token: Joi.string()
        .length(64)
        .hex()
        .required()
        .messages({
            "string.length": "Invalid setup token.",
            "string.hex": "Invalid setup token.",
            "any.required": "Setup token is required.",
        }),
});

// =====================================================
// COMPLETE FIRST LOGIN
// =====================================================

const completeFirstLoginSchema = Joi.object({
    setup_token: Joi.string()
        .length(64)
        .hex()
        .required()
        .messages({
            "string.length": "Invalid setup token.",
            "string.hex": "Invalid setup token.",
            "any.required": "Setup token is required.",
        }),

    otp: Joi.string()
        .length(6)
        .pattern(/^[0-9]+$/)
        .required()
        .messages({
            "string.length": "OTP must contain exactly 6 digits.",
            "string.pattern.base": "OTP must contain only numbers.",
            "any.required": "OTP is required.",
        }),

    new_password: Joi.string()
        .min(8)
        .max(128)
        .required()
        .messages({
            "string.min": "Password must be at least 8 characters long.",
            "string.max": "Password cannot exceed 128 characters.",
            "any.required": "New password is required.",
        }),
});

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    loginSchema,
    refreshTokenSchema,
    resendFirstLoginOtpSchema,
    completeFirstLoginSchema,
};
