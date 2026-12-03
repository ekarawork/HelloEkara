
"use strict";

const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const ApiError = require("../../utils/ApiError");

const {
    authRepository,
    adminEmployeeRepository,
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

const OTP_PURPOSE = "EMPLOYEE_DELETE";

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
// SEND EMPLOYEE DELETE OTP EMAIL
// =====================================================

const sendEmployeeDeleteOtpEmail = async (
    email,
    otp,
    firstName
) => {
    const safeFirstName = escapeHtml(firstName || "Employee");

    await sendMail({
        to: email,
        subject: "Employee Deletion Verification - Hello Ekara",

        text: `Hello ${firstName || "Employee"},

An administrator has requested to delete your Hello Ekara employee account.

Your email verification OTP is: ${otp}

This OTP will expire in ${OTP_EXPIRES_MINUTES} minutes.

If you did not expect this action, please contact the Hello Ekara team.

Hello Ekara Team`,

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">

                <h2 style="color: #222;">
                    Employee Deletion Verification
                </h2>

                <p>Hello ${safeFirstName},</p>

                <p>
                    An administrator has requested to delete
                    your Hello Ekara employee account.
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
// VALIDATE EMPLOYEE AND USER
// =====================================================

const getActiveEmployeeAndUser = async (uuid) => {
    const employee = await adminEmployeeRepository.findByUuid(uuid);

    if (!employee) {
        throw new ApiError(404, "Employee not found.");
    }

    if (!employee.user_id) {
        throw new ApiError(
            404,
            "Employee login account not found."
        );
    }

    const employeeUser = await User.findByPk(employee.user_id);

    if (!employeeUser) {
        throw new ApiError(
            404,
            "Employee login account not found."
        );
    }

    if (employeeUser.role !== "EMPLOYEE") {
        throw new ApiError(
            400,
            "Invalid employee account."
        );
    }

    if (employeeUser.status !== "ACTIVE") {
        throw new ApiError(
            403,
            "Employee account is not active."
        );
    }

    return {
        employee,
        employeeUser,
    };
};

// =====================================================
// START EMPLOYEE DELETE OTP
// =====================================================

const startEmployeeDeleteOtp = async (uuid) => {
    const { employeeUser } =
        await getActiveEmployeeAndUser(uuid);

    // Invalidate previous pending EMPLOYEE_DELETE OTPs only.
    await authRepository.deleteEmailOtps(
        employeeUser.id,
        {},
        OTP_PURPOSE
    );

    const otp = generateOtp();
    const challengeToken = generateChallengeToken();

    const now = new Date();

    const otpHash = await bcrypt.hash(otp, 12);

    await authRepository.createEmailOtp({
        user_id: employeeUser.id,
        purpose: OTP_PURPOSE,
        otp_hash: otpHash,
        challenge_token_hash: hashChallengeToken(challengeToken),
        expires_at: getOtpExpiry(),
        attempts: 0,
        resend_count: 0,
        last_sent_at: now,
    });

    try {
        await sendEmployeeDeleteOtpEmail(
            employeeUser.email,
            otp,
            employeeUser.first_name
        );
    } catch (error) {
        await authRepository.deleteEmailOtps(
            employeeUser.id,
            {},
            OTP_PURPOSE
        );

        throw new ApiError(
            500,
            "Unable to send employee verification email. Please try again."
        );
    }

    return {
        challenge_token: challengeToken,
        email: maskEmail(employeeUser.email),
        expires_in_minutes: OTP_EXPIRES_MINUTES,
        resend_cooldown_seconds: OTP_RESEND_COOLDOWN_SECONDS,
        message: "Deletion verification OTP has been sent to the employee's registered email address.",
    };
};

// =====================================================
// RESEND EMPLOYEE DELETE OTP
// =====================================================

const resendEmployeeDeleteOtp = async (challengeToken) => {
    if (!challengeToken) {
        throw new ApiError(
            400,
            "Challenge token is required."
        );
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

    const employeeUser = await User.findByPk(otpRecord.user_id);

    if (
        !employeeUser ||
        employeeUser.role !== "EMPLOYEE" ||
        employeeUser.status !== "ACTIVE"
    ) {
        throw new ApiError(
            403,
            "Employee deletion verification is not available."
        );
    }

    const otp = generateOtp();

    otpRecord.otp_hash = await bcrypt.hash(otp, 12);
    otpRecord.expires_at = getOtpExpiry();
    otpRecord.last_sent_at = now;
    otpRecord.resend_count += 1;

    await otpRecord.save();

    try {
        await sendEmployeeDeleteOtpEmail(
            employeeUser.email,
            otp,
            employeeUser.first_name
        );
    } catch (error) {
        throw new ApiError(
            500,
            "Unable to resend employee verification email. Please try again."
        );
    }

    return {
        message: "A new deletion verification OTP has been sent to the employee's registered email address.",
    };
};

// =====================================================
// VERIFY OTP AND SOFT DELETE EMPLOYEE
// =====================================================

const verifyEmployeeDeleteOtp = async (
    uuid,
    challengeToken,
    otp
) => {
    if (!uuid || !challengeToken || !otp) {
        throw new ApiError(
            400,
            "Employee UUID, challenge token and OTP are required."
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

        // Find target employee within the same transaction.
        const employee = await adminEmployeeRepository.findByUuid(
            uuid,
            {
                transaction,
                lock: transaction.LOCK.UPDATE,
            }
        );

        if (!employee) {
            throw new ApiError(
                404,
                "Employee not found."
            );
        }

        // Ensure this OTP belongs to this exact employee's user account.
        if (Number(employee.user_id) !== Number(otpRecord.user_id)) {
            throw new ApiError(
                403,
                "This OTP is not valid for the selected employee."
            );
        }

        const employeeUser = await User.findByPk(
            otpRecord.user_id,
            { transaction }
        );

        if (
            !employeeUser ||
            employeeUser.role !== "EMPLOYEE" ||
            employeeUser.status !== "ACTIVE"
        ) {
            throw new ApiError(
                403,
                "Employee deletion is not available."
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

            throw new ApiError(
                400,
                "Invalid OTP."
            );
        }

        // Mark OTP as consumed.
        await authRepository.markOtpVerified(
            otpRecord,
            { transaction }
        );

        // Soft-delete employee and deactivate linked login account.
        await adminEmployeeRepository.deleteEmployee(
            employee,
            transaction
        );

        await transaction.commit();

        return {
            message: "Employee deleted successfully.",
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
    startEmployeeDeleteOtp,
    resendEmployeeDeleteOtp,
    verifyEmployeeDeleteOtp,
};
