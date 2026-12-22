"use strict";

const clientFacebookReviewRepository = require(
    "../../repositories/client/clientMonthlyFacebookReview.repository"
);

const ApiError = require("../../utils/ApiError");

/* =========================================================
   CONSTANTS
========================================================= */

const TIME_ZONE = "Asia/Kolkata";

const ALLOWED_ROLES = [
    "CLIENT",
];

const MIN_REVIEW_LENGTH = 5;
const MAX_REVIEW_LENGTH = 5000;
const MAX_URL_LENGTH = 1000;

const MIN_RATING = 1;
const MAX_RATING = 10;

const ALLOWED_HEARD_ABOUT_US = [
    "Social media",
    "Streaming service ad",
    "Google search",
    "Friends",
];

const ALLOWED_EMOJIS = [
    "angry",
    "sad",
    "unhappy",
    "sleepy",
    "neutral",
    "happy",
    "excited",
    "love",
    "fire",
    "rocket",
];

/* =========================================================
   GET CURRENT DATE IN INDIA TIMEZONE
========================================================= */

const getIndiaDateParts = () => {
    const parts = new Intl.DateTimeFormat(
        "en-CA",
        {
            timeZone: TIME_ZONE,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }
    ).formatToParts(new Date());

    const dateParts = {};

    parts.forEach((part) => {
        if (part.type !== "literal") {
            dateParts[part.type] = part.value;
        }
    });

    return {
        year: Number(dateParts.year),
        month: Number(dateParts.month),
        day: Number(dateParts.day),
    };
};

/* =========================================================
   GET CURRENT MONTH PERIOD
========================================================= */

const getCurrentReviewPeriod = () => {
    const {
        year,
        month,
    } = getIndiaDateParts();

    const monthNumber = String(month).padStart(2, "0");

    return {
        reviewMonth: `${year}-${monthNumber}-01`,
        periodKey: `${year}-${monthNumber}`,
    };
};

/* =========================================================
   FORMAT MONTH LABEL
========================================================= */

const getMonthLabel = (periodKey) => {
    const [year, month] = periodKey.split("-");

    const date = new Date(
        Date.UTC(
            Number(year),
            Number(month) - 1,
            1
        )
    );

    return new Intl.DateTimeFormat(
        "en-US",
        {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
        }
    ).format(date);
};

/* =========================================================
   VALIDATE CLIENT
========================================================= */

const validateClient = ({
    userId,
    role,
    clientId,
}) => {
    if (!userId) {
        throw new ApiError(
            401,
            "User authentication is required."
        );
    }

    if (!ALLOWED_ROLES.includes(role)) {
        throw new ApiError(
            403,
            "Facebook reviews are only available for clients."
        );
    }

    if (!clientId) {
        throw new ApiError(
            400,
            "Client profile is required."
        );
    }
};

/* =========================================================
   VALIDATE OPTIONAL URL
========================================================= */

const validateOptionalUrl = (
    value,
    fieldName
) => {
    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {
        return null;
    }

    if (typeof value !== "string") {
        throw new ApiError(
            400,
            `${fieldName} must be a valid URL.`
        );
    }

    const trimmedValue = value.trim();

    if (
        trimmedValue.length === 0 ||
        trimmedValue.length > MAX_URL_LENGTH
    ) {
        throw new ApiError(
            400,
            `${fieldName} must not exceed ${MAX_URL_LENGTH} characters.`
        );
    }

    try {
        const parsedUrl = new URL(trimmedValue);

        if (
            !["http:", "https:"].includes(parsedUrl.protocol)
        ) {
            throw new Error("Invalid protocol");
        }
    } catch (error) {
        throw new ApiError(
            400,
            `${fieldName} must be a valid HTTP or HTTPS URL.`
        );
    }

    return trimmedValue;
};

/* =========================================================
   VALIDATE REVIEW DATA
========================================================= */

const validateReviewData = ({
    rating,
    reviewText,
    heardAboutUs,
    emoji,
    facebookReviewUrl,
    screenshotUrl,
}) => {

    /* =====================================================
       VALIDATE RATING
    ===================================================== */

    if (
        !Number.isInteger(rating) ||
        rating < MIN_RATING ||
        rating > MAX_RATING
    ) {
        throw new ApiError(
            400,
            `Rating must be an integer between ${MIN_RATING} and ${MAX_RATING}.`
        );
    }

    /* =====================================================
       VALIDATE REVIEW TEXT
    ===================================================== */

    if (
        typeof reviewText !== "string" ||
        reviewText.trim().length < MIN_REVIEW_LENGTH
    ) {
        throw new ApiError(
            400,
            `Review text must contain at least ${MIN_REVIEW_LENGTH} characters.`
        );
    }

    if (
        reviewText.trim().length > MAX_REVIEW_LENGTH
    ) {
        throw new ApiError(
            400,
            `Review text cannot exceed ${MAX_REVIEW_LENGTH} characters.`
        );
    }

    /* =====================================================
       VALIDATE HEARD ABOUT US
    ===================================================== */

    if (
        typeof heardAboutUs !== "string" ||
        !ALLOWED_HEARD_ABOUT_US.includes(heardAboutUs)
    ) {
        throw new ApiError(
            400,
            "Please select a valid option for how you heard about us."
        );
    }

    /* =====================================================
       VALIDATE EMOJI
    ===================================================== */

    if (
        typeof emoji !== "string" ||
        !ALLOWED_EMOJIS.includes(emoji)
    ) {
        throw new ApiError(
            400,
            "Please select a valid emoji."
        );
    }

    /* =====================================================
       RETURN VALIDATED DATA
    ===================================================== */

    return {
        rating,

        reviewText: reviewText.trim(),

        heardAboutUs,

        emoji,

        facebookReviewUrl: validateOptionalUrl(
            facebookReviewUrl,
            "Facebook review URL"
        ),

        screenshotUrl: validateOptionalUrl(
            screenshotUrl,
            "Screenshot URL"
        ),
    };
};

/* =========================================================
   GET MONTHLY FACEBOOK REVIEW STATUS
========================================================= */

const getMonthlyFacebookReviewStatus = async ({
    userId,
    role,
    clientId,
}) => {

    /* =====================================================
       VALIDATE CLIENT
    ===================================================== */

    validateClient({
        userId,
        role,
        clientId,
    });

    /* =====================================================
       GET CURRENT MONTH
    ===================================================== */

    const period = getCurrentReviewPeriod();

    /* =====================================================
       CHECK EXISTING REVIEW
    ===================================================== */

    const existingReview =
        await clientFacebookReviewRepository.getMonthlyFacebookReview(
            clientId,
            period.reviewMonth
        );

    /* =====================================================
       ALREADY SUBMITTED
    ===================================================== */

    if (existingReview) {
        return {
            show: false,
            alreadySubmitted: true,
            reviewMonth: period.reviewMonth,
            periodKey: period.periodKey,
            monthLabel: getMonthLabel(period.periodKey),
            review: existingReview,
        };
    }

    /* =====================================================
       REVIEW NOT SUBMITTED
    ===================================================== */

    return {
        show: true,
        alreadySubmitted: false,
        reviewMonth: period.reviewMonth,
        periodKey: period.periodKey,
        monthLabel: getMonthLabel(period.periodKey),

        title: "Monthly Facebook Review",

        message:
            `Please share your Facebook review for ${getMonthLabel(period.periodKey)}.`,

        review: null,
    };
};

/* =========================================================
   SUBMIT MONTHLY FACEBOOK REVIEW
========================================================= */

const submitMonthlyFacebookReview = async ({
    userId,
    role,
    clientId,
    rating,
    reviewText,
    heardAboutUs,
    emoji,
    facebookReviewUrl,
    screenshotUrl,
}) => {

    /* =====================================================
       VALIDATE CLIENT
    ===================================================== */

    validateClient({
        userId,
        role,
        clientId,
    });

    /* =====================================================
       VALIDATE REVIEW INPUT
    ===================================================== */

    const validatedData = validateReviewData({
        rating,
        reviewText,
        heardAboutUs,
        emoji,
        facebookReviewUrl,
        screenshotUrl,
    });

    /* =====================================================
       GET CURRENT REVIEW MONTH

       Client cannot submit for another month.
    ===================================================== */

    const period = getCurrentReviewPeriod();

    /* =====================================================
       CHECK EXISTING REVIEW
    ===================================================== */

    const existingReview =
        await clientFacebookReviewRepository.getMonthlyFacebookReview(
            clientId,
            period.reviewMonth
        );

    if (existingReview) {
        return {
            success: true,
            alreadySubmitted: true,

            message:
                "Your Facebook review for this month has already been submitted.",

            review: existingReview,
        };
    }

    /* =====================================================
       CREATE REVIEW
    ===================================================== */

    try {
        const review =
            await clientFacebookReviewRepository.createMonthlyFacebookReview({
                clientId,

                reviewMonth: period.reviewMonth,

                rating: validatedData.rating,

                reviewText: validatedData.reviewText,

                heardAboutUs: validatedData.heardAboutUs,

                emoji: validatedData.emoji,

                facebookReviewUrl:
                    validatedData.facebookReviewUrl,

                screenshotUrl:
                    validatedData.screenshotUrl,
            });

        return {
            success: true,
            alreadySubmitted: false,

            message:
                "Your monthly Facebook review has been submitted successfully.",

            review,
        };

    } catch (error) {

        /* =================================================
           HANDLE CONCURRENT SUBMISSIONS

           Unique constraint:
           client_id + review_month
        ================================================= */

        if (
            error.name === "SequelizeUniqueConstraintError"
        ) {
            const savedReview =
                await clientFacebookReviewRepository.getMonthlyFacebookReview(
                    clientId,
                    period.reviewMonth
                );

            return {
                success: true,
                alreadySubmitted: true,

                message:
                    "Your Facebook review for this month has already been submitted.",

                review: savedReview,
            };
        }

        throw error;
    }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getMonthlyFacebookReviewStatus,
    submitMonthlyFacebookReview,
};