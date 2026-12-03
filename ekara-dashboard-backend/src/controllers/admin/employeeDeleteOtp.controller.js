
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    employeeDeleteOtpService,
} = require("../../services/index");

// =====================================================
// START EMPLOYEE DELETE OTP
// =====================================================

const startEmployeeDeleteOtp = asyncHandler(async (req, res) => {
    const result =
        await employeeDeleteOtpService.startEmployeeDeleteOtp(
            req.params.uuid
        );

    return ResponseHelper.success(
        res,
        result.message,
        {
            challenge_token: result.challenge_token,
            email: result.email,
            expires_in_minutes: result.expires_in_minutes,
            resend_cooldown_seconds: result.resend_cooldown_seconds,
        }
    );
});

// =====================================================
// RESEND EMPLOYEE DELETE OTP
// =====================================================

const resendEmployeeDeleteOtp = asyncHandler(async (req, res) => {
    const { challenge_token } = req.body;

    if (!challenge_token) {
        return ResponseHelper.error(
            res,
            "Challenge token is required.",
            null,
            422
        );
    }

    const result =
        await employeeDeleteOtpService.resendEmployeeDeleteOtp(
            challenge_token
        );

    return ResponseHelper.success(
        res,
        result.message
    );
});

// =====================================================
// VERIFY OTP AND DELETE EMPLOYEE
// =====================================================

const verifyEmployeeDeleteOtp = asyncHandler(async (req, res) => {
    const {
        challenge_token,
        otp,
    } = req.body;

    if (!challenge_token || !otp) {
        return ResponseHelper.error(
            res,
            "Challenge token and OTP are required.",
            null,
            422
        );
    }

    const result =
        await employeeDeleteOtpService.verifyEmployeeDeleteOtp(
            req.params.uuid,
            challenge_token,
            otp
        );

    return ResponseHelper.success(
        res,
        result.message
    );
});

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    startEmployeeDeleteOtp,
    resendEmployeeDeleteOtp,
    verifyEmployeeDeleteOtp,
};
