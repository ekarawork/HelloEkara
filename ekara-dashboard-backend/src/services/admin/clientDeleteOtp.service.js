
"use strict";

const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const ApiError = require("../../utils/ApiError");

const {
    authRepository,
    adminClientRepository,
} = require("../../repositories/index");

const {
    OTP_LENGTH,
    OTP_EXPIRES_MINUTES,
    OTP_MAX_ATTEMPTS,
    OTP_RESEND_COOLDOWN_SECONDS,
    OTP_MAX_RESENDS,
} = require("../../constants/auth");

const {
    sequelize,
    user: User,
} = require("../../database/models");

const { sendMail } = require("../../helpers/mail.helper");

// =====================================================
// CONSTANTS
// =====================================================

const OTP_PURPOSE = "CLIENT_DELETE";

// =====================================================
// HELPERS
// =====================================================

const generateOtp = () => {
    const min = Math.pow(10, OTP_LENGTH - 1);
    const max = Math.pow(10, OTP_LENGTH);

    return crypto.randomInt(min, max).toString();
};

const generateChallengeToken = () => {
    return crypto.randomBytes(32).toString("hex");
};

const hashChallengeToken = (token) => {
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

const maskEmail = (email) => {
    if (!email || !email.includes("@")) {
        return email;
    }

    const [name, domain] = email.split("@");

    const visibleCharacters = name.length > 2
        ? 2
        : 1;

    const maskedName =
        name.substring(0, visibleCharacters) +
        "*".repeat(Math.max(name.length - visibleCharacters, 2));

    return `${maskedName}@${domain}`;
};

const escapeHtml = (value = "") => {
    return String(value).replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[character];
    });
};

// =====================================================
// SEND CLIENT DELETE OTP EMAIL
// =====================================================

const sendClientDeleteOtpEmail = async (
    email,
    otp,
    firstName
) => {
    const safeFirstName = escapeHtml(firstName || "Client");

    await sendMail({
        to: email,
        subject: "Client Deletion Verification - Hello Ekara",

        text: `Hello ${firstName || "Client"},

An administrator has requested to delete your Hello Ekara client account.

Your email verification OTP is: ${otp}

This OTP will expire in ${OTP_EXPIRES_MINUTES} minutes.

If you did not expect this action, please contact the Hello Ekara team.

Hello Ekara Team`,

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">

                <h2 style="color: #222;">
                    Client Deletion Verification
                </h2>

                <p>Hello ${safeFirstName},</p>

                <p>
                    An administrator has requested to delete
                    your Hello Ekara client account.
                </p>

                <p>
                    Please share the following OTP with the
                    administrator to confirm this action.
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
                    If you did not expect this action,
                    please contact the Hello Ekara team.
                </p>

                <p>
                    Regards,<br />
                    Hello Ekara Team
                </p>

            </div>
        `,
    });
};

// =====================================================
// VALIDATE CLIENT AND USER
// =====================================================

const getActiveClientAndUser = async (uuid) => {
    const client = await adminClientRepository.findByUuid(uuid);

    if (!client) {
        throw new ApiError(404, "Client not found.");
    }

    const clientUser = await User.findByPk(client.user_id);

    if (!clientUser) {
        throw new ApiError(404, "Client user account not found.");
    }

    if (clientUser.role !== "CLIENT") {
        throw new ApiError(400, "Invalid client account.");
    }

    if (clientUser.status !== "ACTIVE") {
        throw new ApiError(403, "Client account is not active.");
    }

    return {
        client,
        clientUser,
    };
};

// =====================================================
// START CLIENT DELETE OTP
// =====================================================

const startClientDeleteOtp = async (uuid) => {
    const { clientUser } = await getActiveClientAndUser(uuid);

    // Invalidate previous pending CLIENT_DELETE OTPs only.
    await authRepository.deleteEmailOtps(
        clientUser.id,
        {},
        OTP_PURPOSE
    );

    const otp = generateOtp();
    const challengeToken = generateChallengeToken();

    const now = new Date();

    const otpHash = await bcrypt.hash(otp, 12);

    await authRepository.createEmailOtp({
        user_id: clientUser.id,
        purpose: OTP_PURPOSE,
        otp_hash: otpHash,
        challenge_token_hash: hashChallengeToken(challengeToken),
        expires_at: getOtpExpiry(),
        attempts: 0,
        resend_count: 0,
        last_sent_at: now,
    });

    try {
        await sendClientDeleteOtpEmail(
            clientUser.email,
            otp,
            clientUser.first_name
        );
    } catch (error) {
        await authRepository.deleteEmailOtps(
            clientUser.id,
            {},
            OTP_PURPOSE
        );

        throw new ApiError(
            500,
            "Unable to send client verification email. Please try again."
        );
    }

    return {
        challenge_token: challengeToken,
        email: maskEmail(clientUser.email),
        expires_in_minutes: OTP_EXPIRES_MINUTES,
        resend_cooldown_seconds: OTP_RESEND_COOLDOWN_SECONDS,
        message: "Deletion verification OTP has been sent to the client's registered email address.",
    };
};

// =====================================================
// RESEND CLIENT DELETE OTP
// =====================================================

const resendClientDeleteOtp = async (challengeToken) => {
    if (!challengeToken) {
        throw new ApiError(400, "Challenge token is required.");
    }

    const challengeHash = hashChallengeToken(challengeToken);

    const otpRecord =
        await authRepository.findEmailOtpByChallengeHash(
            challengeHash,
            {},
            OTP_PURPOSE
        );

    if (!otpRecord) {
        throw new ApiError(
            401,
            "Invalid or expired deletion verification session."
        );
    }

    const now = new Date();

    if (new Date(otpRecord.expires_at) <= now) {
        throw new ApiError(
            400,
            "OTP has expired. Please request a new deletion verification."
        );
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
            "Maximum OTP resend limit reached. Please start the deletion process again."
        );
    }

    const clientUser = await User.findByPk(otpRecord.user_id);

    if (
        !clientUser ||
        clientUser.role !== "CLIENT" ||
        clientUser.status !== "ACTIVE"
    ) {
        throw new ApiError(
            403,
            "Client deletion verification is not available."
        );
    }

    const otp = generateOtp();

    otpRecord.otp_hash = await bcrypt.hash(otp, 12);
    otpRecord.expires_at = getOtpExpiry();
    otpRecord.last_sent_at = now;
    otpRecord.resend_count += 1;

    await otpRecord.save();

    try {
        await sendClientDeleteOtpEmail(
            clientUser.email,
            otp,
            clientUser.first_name
        );
    } catch (error) {
        throw new ApiError(
            500,
            "Unable to resend client verification email. Please try again."
        );
    }

    return {
        message: "A new deletion verification OTP has been sent to the client's registered email address.",
    };
};

// =====================================================
// VERIFY OTP AND SOFT DELETE CLIENT
// =====================================================

const verifyClientDeleteOtp = async (
    uuid,
    challengeToken,
    otp
) => {
    if (!uuid || !challengeToken || !otp) {
        throw new ApiError(
            400,
            "Client UUID, challenge token and OTP are required."
        );
    }

    if (
        String(otp).length !== OTP_LENGTH ||
        !/^\d+$/.test(String(otp))
    ) {
        throw new ApiError(
            400,
            `Please enter a valid ${OTP_LENGTH}-digit OTP.`
        );
    }

    const challengeHash = hashChallengeToken(challengeToken);

    const transaction = await sequelize.transaction();

    try {
        // Find and lock the pending deletion OTP.
        const otpRecord =
            await authRepository.findEmailOtpByChallengeHash(
                challengeHash,
                {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                },
                OTP_PURPOSE
            );

        if (!otpRecord) {
            throw new ApiError(
                401,
                "Invalid or expired deletion verification session."
            );
        }

        const now = new Date();

        if (new Date(otpRecord.expires_at) <= now) {
            throw new ApiError(
                400,
                "OTP has expired. Please request a new OTP."
            );
        }

        if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
            throw new ApiError(
                429,
                "Maximum OTP verification attempts exceeded."
            );
        }

        // Find target client within the same transaction.
        const client = await adminClientRepository.findByUuid(
            uuid,
            {
                transaction,
                lock: transaction.LOCK.UPDATE,
            }
        );

        if (!client) {
            throw new ApiError(404, "Client not found.");
        }

        // Ensure this OTP belongs to this exact client's user account.
        if (Number(client.user_id) !== Number(otpRecord.user_id)) {
            throw new ApiError(
                403,
                "This OTP is not valid for the selected client."
            );
        }

        const clientUser = await User.findByPk(
            otpRecord.user_id,
            { transaction }
        );

        if (
            !clientUser ||
            clientUser.role !== "CLIENT" ||
            clientUser.status !== "ACTIVE"
        ) {
            throw new ApiError(
                403,
                "Client deletion is not available."
            );
        }

        const isValidOtp = await bcrypt.compare(
            String(otp),
            otpRecord.otp_hash
        );

        if (!isValidOtp) {
            await authRepository.incrementOtpAttempts(
                otpRecord,
                { transaction }
            );

            await transaction.commit();

            throw new ApiError(400, "Invalid OTP.");
        }

        // Mark OTP as consumed and soft-delete client atomically.
        await authRepository.markOtpVerified(
            otpRecord,
            { transaction }
        );

        await adminClientRepository.deleteClient(
            client,
            transaction
        );

        await transaction.commit();

        return {
            message: "Client deleted successfully.",
        };

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        throw error;
    }
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    startClientDeleteOtp,
    resendClientDeleteOtp,
    verifyClientDeleteOtp,
};
