
const {
    user,
    user_email_otps: UserEmailOtp,
} = require("../../database/models");

const {
    MAX_LOGIN_ATTEMPTS,
} = require("../../constants/auth");

// find user by email
const findUserByEmail = async (email) => {
    return await user.findOne({
        where: {
            email,
        },
    });
};

// update last login
const updateLastLogin = async (id) => {
    return await user.update(
        {
            last_login: new Date(),
        },
        {
            where: {
                id,
            },
        }
    );
};

const incrementFailedAttempts = async (user) => {
    return await user.update({
        failed_login_attempts:
            user.failed_login_attempts + 1,
    });
};

const resetFailedAttempts = async (user) => {
    return await user.update({
        failed_login_attempts: 0,
        locked_until: null,
    });
};

const lockAccount = async (user, lockedUntil) => {
    return await user.update({
        failed_login_attempts: MAX_LOGIN_ATTEMPTS,
        locked_until: lockedUntil,
    });
};

const unlockAccountIfExpired = async (user) => {
    if (
        user.locked_until &&
        new Date(user.locked_until) <= new Date()
    ) {
        await user.update({
            failed_login_attempts: 0,
            locked_until: null,
        });

        user.failed_login_attempts = 0;
        user.locked_until = null;
    }

    return user;
};


// ========================= EMAIL OTP =========================

// Create OTP record
const createEmailOtp = async (payload, options = {}) => {
    return await UserEmailOtp.create(
        {
            ...payload,
            purpose: payload.purpose || "FIRST_LOGIN",
        },
        options
    );
};

// Find latest unverified OTP for user and purpose
const findLatestEmailOtp = async (
    userId,
    options = {},
    purpose = "FIRST_LOGIN"
) => {
    return await UserEmailOtp.findOne({
        ...options,
        where: {
            user_id: userId,
            purpose,
            verified_at: null,
        },
        order: [["createdAt", "DESC"]],
    });
};

// Find OTP using secure challenge token and purpose
const findEmailOtpByChallengeHash = async (
    challengeHash,
    options = {},
    purpose = "FIRST_LOGIN"
) => {
    return await UserEmailOtp.findOne({
        ...options,
        where: {
            challenge_token_hash: challengeHash,
            purpose,
            verified_at: null,
        },
    });
};

// Increment OTP attempts
const incrementOtpAttempts = async (otpRecord, options = {}) => {
    return await otpRecord.increment("attempts", options);
};

// Mark OTP as verified
const markOtpVerified = async (otpRecord, options = {}) => {
    return await otpRecord.update(
        {
            verified_at: new Date(),
        },
        options
    );
};

// Delete OTP records for a specific user and purpose
const deleteEmailOtps = async (
    userId,
    options = {},
    purpose = "FIRST_LOGIN"
) => {
    return await UserEmailOtp.destroy({
        ...options,
        where: {
            user_id: userId,
            purpose,
        },
    });
};


module.exports = {
    findUserByEmail,
    updateLastLogin,
    incrementFailedAttempts,
    resetFailedAttempts,
    lockAccount,
    unlockAccountIfExpired,

    createEmailOtp,
    findLatestEmailOtp,
    findEmailOtpByChallengeHash,
    incrementOtpAttempts,
    markOtpVerified,
    deleteEmailOtps,
};
