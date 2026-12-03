
const express = require("express");
const router = express.Router();

const { authController } = require("../../../../controllers/index");
const authMiddleware = require("../../../../middleware/authenticate");

// =====================================================
// LOGIN
// =====================================================

router.post(
    "/login",
    authController.login
);

// =====================================================
// FIRST LOGIN OTP
// =====================================================

router.post(
    "/first-login/resend-otp",
    authController.resendFirstLoginOtp
);

router.post(
    "/first-login/complete",
    authController.completeFirstLogin
);

// =====================================================
// REFRESH TOKEN
// =====================================================

router.post(
    "/refresh-token",
    authController.refreshToken
);

// =====================================================
// LOGOUT
// =====================================================

router.post(
    "/logout",
    authController.logout
);

router.post(
    "/logout-all",
    authMiddleware,
    authController.logoutAll
);

module.exports = router;
