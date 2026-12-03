
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    clientDeleteOtpService,
} = require("../../services/index");

// =====================================================
// START CLIENT DELETE OTP
// =====================================================

const startClientDeleteOtp = asyncHandler(async (req, res) => {
    const result =
        await clientDeleteOtpService.startClientDeleteOtp(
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
// RESEND CLIENT DELETE OTP
// =====================================================

const resendClientDeleteOtp = asyncHandler(async (req, res) => {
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
        await clientDeleteOtpService.resendClientDeleteOtp(
            challenge_token
        );

    return ResponseHelper.success(
        res,
        result.message
    );
});

// =====================================================
// VERIFY OTP AND DELETE CLIENT
// =====================================================

const verifyClientDeleteOtp = asyncHandler(async (req, res) => {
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
        await clientDeleteOtpService.verifyClientDeleteOtp(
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
    startClientDeleteOtp,
    resendClientDeleteOtp,
    verifyClientDeleteOtp,
};
