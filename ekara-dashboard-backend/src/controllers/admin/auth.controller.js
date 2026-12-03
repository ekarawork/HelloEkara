
const ResponseHelper = require("../../helpers/response.helper");
const asyncHandler = require("../../middleware/asyncHandler");

const { authService } = require("../../services/index");
const firstLoginService = require("../../services/admin/firstLogin.service");

const {
    loginSchema,
    refreshTokenSchema,
    resendFirstLoginOtpSchema,
    completeFirstLoginSchema,
} = require("../../validations/admin/auth.validation");

// =====================================================
// LOGIN
// =====================================================

const login = asyncHandler(async (req, res) => {
    const { error, value } = loginSchema.validate(req.body, {
        abortEarly: true,
    });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const result = await authService.login(req, value);

    const message = result.requires_first_login_setup
        ? "Verification OTP sent to your registered email."
        : "Login successful.";

    return ResponseHelper.success(res, message, result, 200);
});

// =====================================================
// RESEND FIRST LOGIN OTP
// =====================================================

const resendFirstLoginOtp = asyncHandler(async (req, res) => {
    const { error, value } = resendFirstLoginOtpSchema.validate(req.body, {
        abortEarly: true,
    });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const result = await firstLoginService.resendFirstLoginOtp(
        value.setup_token
    );

    return ResponseHelper.success(
        res,
        result.message,
        result,
        200
    );
});

// =====================================================
// COMPLETE FIRST LOGIN
// =====================================================

const completeFirstLogin = asyncHandler(async (req, res) => {
    const { error, value } = completeFirstLoginSchema.validate(req.body, {
        abortEarly: true,
    });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const result = await firstLoginService.completeFirstLogin(req, value);

    return ResponseHelper.success(
        res,
        "First login completed successfully.",
        result,
        200
    );
});

// =====================================================
// REFRESH TOKEN
// =====================================================

const refreshToken = asyncHandler(async (req, res) => {
    const { error, value } = refreshTokenSchema.validate(req.body, {
        abortEarly: true,
    });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const result = await authService.refreshToken(value.refreshToken);

    return ResponseHelper.success(
        res,
        "Token refreshed successfully.",
        result
    );
});

// =====================================================
// LOGOUT
// =====================================================

const logout = asyncHandler(async (req, res) => {
    const { error, value } = refreshTokenSchema.validate(req.body, {
        abortEarly: true,
    });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    await authService.logout(value.refreshToken);

    return ResponseHelper.success(res, "Logout successful.");
});

// =====================================================
// LOGOUT ALL
// =====================================================

const logoutAll = asyncHandler(async (req, res) => {
    await authService.logoutAll(req.user.id);

    return ResponseHelper.success(
        res,
        "Logged out from all devices."
    );
});

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    login,
    resendFirstLoginOtp,
    completeFirstLogin,
    refreshToken,
    logout,
    logoutAll,
};
