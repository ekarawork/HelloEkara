
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const ApiError = require("../../utils/ApiError");

const {
    authRepository,
    sessionRepository,
    loginLogRepository,
} = require("../../repositories/index");

const {
    generateAccessToken,
    generateRefreshToken,
} = require("../../utils/jwt");

const { getDeviceInfo } = require("../../utils/device");


const {
    OTP_LENGTH,
    OTP_EXPIRES_MINUTES,
    OTP_MAX_ATTEMPTS,
    OTP_RESEND_COOLDOWN_SECONDS,
    OTP_MAX_RESENDS,
    REFRESH_TOKEN_EXPIRES_DAYS,
    REMEMBER_ME_EXPIRES_DAYS,
} = require("../../constants/auth");

const {
    user: User,
    user_email_otps: UserEmailOtp,
} = require("../../database/models");

const { sendMail } = require("../../helpers/mail.helper");

const { hashPassword } = require("../../utils/password");

// =====================================================
// HELPERS
// =====================================================

const generateOtp = () => {
    const min = Math.pow(10, OTP_LENGTH - 1);
    const max = Math.pow(10, OTP_LENGTH);

    return crypto.randomInt(min, max).toString();
};

const generateSetupToken = () => {
    return crypto.randomBytes(32).toString("hex");
};

const hashSetupToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

const getOtpExpiry = () => {
    return new Date(
        Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000
    );
};

const sendFirstLoginOtpEmail = async (email, otp, firstName) => {
    await sendMail({
        to: email,
        subject: "Verify your email - Hello Ekara",
        text: `Hello ${firstName || "User"},

Your email verification OTP is ${otp}.

This OTP will expire in ${OTP_EXPIRES_MINUTES} minutes.

If you did not request this verification, please ignore this email.

Hello Ekara Team`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
                <h2 style="color: #222;">Welcome to Hello Ekara!</h2>

                <p>Hello ${firstName || "User"},</p>

                <p>
                    Please verify your email address and set your new password
                    using the OTP below.
                </p>

                <div style="margin: 24px 0; padding: 18px; background: #f5f5f5; text-align: center; border-radius: 8px;">
                    <h1 style="letter-spacing: 8px; margin: 0;">
                        ${otp}
                    </h1>
                </div>

                <p>
                    This OTP expires in
                    <strong>${OTP_EXPIRES_MINUTES} minutes</strong>.
                </p>

                <p>
                    If you did not request this verification, please ignore
                    this email.
                </p>

                <p>Regards,<br />Hello Ekara Team</p>
            </div>
        `,
    });
};

// =====================================================
// START FIRST LOGIN
// =====================================================

const startFirstLogin = async (req, user, remember_me = false) => {
    if (!["EMPLOYEE", "CLIENT"].includes(user.role)) {
        throw new ApiError(403, "First login verification is not required.");
    }

    if (!user.is_first_login) {
        throw new ApiError(400, "First login setup is already completed.");
    }

    // Invalidate any previous pending OTP challenges.
    await authRepository.deleteEmailOtps(
    user.id,
    {},
    "FIRST_LOGIN"
);

    const otp = generateOtp();
    const setupToken = generateSetupToken();

    const otpHash = await bcrypt.hash(otp, 12);

    const now = new Date();

    await authRepository.createEmailOtp({
        user_id: user.id,
        purpose: "FIRST_LOGIN",
        otp_hash: otpHash,
        challenge_token_hash: hashSetupToken(setupToken),
        expires_at: getOtpExpiry(),
        attempts: 0,
        resend_count: 0,
        last_sent_at: now,
    });

    try {
        await sendFirstLoginOtpEmail(
            user.email,
            otp,
            user.first_name
        );
    } catch (error) {
        await authRepository.deleteEmailOtps(user.id);

        throw new ApiError(
            500,
            "Unable to send verification email. Please try again."
        );
    }

    return {
        requires_first_login_setup: true,
        setup_token: setupToken,
        email: user.email,
        remember_me,
        message: "OTP has been sent to your registered email address.",
    };
};

// =====================================================
// RESEND FIRST LOGIN OTP
// =====================================================

const resendFirstLoginOtp = async (setupToken) => {
    if (!setupToken) {
        throw new ApiError(400, "Setup token is required.");
    }

    const challengeHash = hashSetupToken(setupToken);

    const otpRecord = await UserEmailOtp.findOne({
        where: {
            challenge_token_hash: challengeHash,
            purpose: "FIRST_LOGIN",
            verified_at: null,
        },
        order: [["createdAt", "DESC"]],
    });

    if (!otpRecord) {
        throw new ApiError(401, "Invalid or expired setup session.");
    }

    const now = new Date();

    if (new Date(otpRecord.expires_at) <= now) {
        throw new ApiError(400, "OTP has expired. Please start login again.");
    }

    if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
        throw new ApiError(
            429,
            "Maximum OTP verification attempts exceeded."
        );
    }

    const secondsSinceLastSent =
        (now.getTime() - new Date(otpRecord.last_sent_at).getTime()) / 1000;

    if (secondsSinceLastSent < OTP_RESEND_COOLDOWN_SECONDS) {
        const remainingSeconds = Math.ceil(
            OTP_RESEND_COOLDOWN_SECONDS - secondsSinceLastSent
        );

        throw new ApiError(
            429,
            `Please wait ${remainingSeconds} seconds before requesting another OTP.`
        );
    }

    if (otpRecord.resend_count >= OTP_MAX_RESENDS) {
        throw new ApiError(
            429,
            "Maximum OTP resend limit reached. Please login again."
        );
    }

    const user = await User.findByPk(otpRecord.user_id);

    if (!user || !user.is_first_login || user.status !== "ACTIVE") {
        throw new ApiError(403, "First login verification is not available.");
    }

    const otp = generateOtp();

    otpRecord.otp_hash = await bcrypt.hash(otp, 12);
    otpRecord.expires_at = getOtpExpiry();
    otpRecord.last_sent_at = now;
    otpRecord.resend_count += 1;

    await otpRecord.save();

    try {
        await sendFirstLoginOtpEmail(
            user.email,
            otp,
            user.first_name
        );
    } catch (error) {
        throw new ApiError(
            500,
            "Unable to resend verification email. Please try again."
        );
    }

    return {
        message: "A new OTP has been sent to your registered email address.",
    };
};

// =====================================================
// COMPLETE FIRST LOGIN
// =====================================================

const completeFirstLogin = async (req, payload) => {
    const {
        setup_token,
        otp,
        new_password,
        remember_me = false,
    } = payload;

    if (!setup_token || !otp || !new_password) {
        throw new ApiError(400, "Setup token, OTP and new password are required.");
    }

    if (String(otp).length !== OTP_LENGTH || !/^\d+$/.test(String(otp))) {
        throw new ApiError(400, "Please enter a valid 6-digit OTP.");
    }

    if (new_password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters long.");
    }

    const challengeHash = hashSetupToken(setup_token);

    const otpRecord = await UserEmailOtp.findOne({
        where: {
            challenge_token_hash: challengeHash,
            purpose: "FIRST_LOGIN",
            verified_at: null,
        },
        order: [["createdAt", "DESC"]],
    });

    if (!otpRecord) {
        throw new ApiError(401, "Invalid or expired setup session.");
    }

    const now = new Date();

    if (new Date(otpRecord.expires_at) <= now) {
        throw new ApiError(400, "OTP has expired. Please login again.");
    }

    if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
        throw new ApiError(
            429,
            "Maximum OTP verification attempts exceeded."
        );
    }

    const user = await User.findByPk(otpRecord.user_id);

    if (!user) {
        throw new ApiError(404, "User not found.");
    }

    if (!["EMPLOYEE", "CLIENT"].includes(user.role) || !user.is_first_login) {
        throw new ApiError(400, "First login setup is not available.");
    }

    if (user.status !== "ACTIVE") {
        throw new ApiError(403, "Your account is not active.");
    }

    const validOtp = await bcrypt.compare(
        String(otp),
        otpRecord.otp_hash
    );

    if (!validOtp) {
        await authRepository.incrementOtpAttempts(otpRecord);

        throw new ApiError(400, "Invalid OTP.");
    }

    // =================================================
    // PASSWORD UPDATE
    // =================================================

    const hashedPassword = await hashPassword(new_password);

    await user.update({
        password: hashedPassword,
        is_first_login: false,
        password_changed_at: now,
        failed_login_attempts: 0,
        locked_until: null,
    });

    // Invalidate OTP and setup token after successful verification.
    await authRepository.deleteEmailOtps(
        user.id,
        {},
        "FIRST_LOGIN"
    );

    // =================================================
    // CREATE NORMAL LOGIN SESSION
    // =================================================

    const device = getDeviceInfo(req);

    const jwtPayload = {
        id: user.id,
        uuid: user.uuid,
        role: user.role,
    };

    const accessToken = generateAccessToken(jwtPayload);
    const refreshToken = generateRefreshToken(jwtPayload);

    const expiresAt = new Date();

    expiresAt.setDate(
        expiresAt.getDate() +
            (remember_me
                ? REMEMBER_ME_EXPIRES_DAYS
                : REFRESH_TOKEN_EXPIRES_DAYS)
    );

    await sessionRepository.createSession({
        user_id: user.id,
        refresh_token: refreshToken,
        device_name: device.deviceName,
        browser: device.browser,
        platform: device.platform,
        ip_address: device.ipAddress,
        user_agent: device.userAgent,
        remember_me,
        expires_at: expiresAt,
    });

    await authRepository.updateLastLogin(user.id);

    await loginLogRepository.createLog({
        user_id: user.id,
        email: user.email,
        ip_address: device.ipAddress,
        browser: device.browser,
        platform: device.platform,
        user_agent: device.userAgent,
        status: "LOGIN SUCCESS",
        message: "First login completed successfully.",
    });

    return {
        user: {
            id: user.id,
            uuid: user.uuid,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            role: user.role,
        },
        accessToken,
        refreshToken,
    };
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    startFirstLogin,
    resendFirstLoginOtp,
    completeFirstLogin,
};
