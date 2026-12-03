
"use strict";

const welcomeRepository = require("../../repositories/common/welcome.repository");

const ApiError = require("../../utils/ApiError");

/* =========================================================
   CONSTANTS
========================================================= */

const TIME_ZONE = "Asia/Kolkata";

const ALLOWED_ROLES = [
    "CLIENT",
    "EMPLOYEE",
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
   GET COMPLETED MONTH PERIOD

   Example:
   Current month: November 2026
   Completed month: October 2026
========================================================= */

const getCompletedMonthPeriod = () => {
    const {
        year,
        month,
    } = getIndiaDateParts();

    // Current month is 1-based.
    // Previous month is calculated using UTC.
    const completedMonth = new Date(
        Date.UTC(year, month - 2, 1)
    );

    const previousMonth = new Date(
        Date.UTC(
            completedMonth.getUTCFullYear(),
            completedMonth.getUTCMonth() - 1,
            1
        )
    );

    const periodYear =
        completedMonth.getUTCFullYear();

    const periodMonth =
        String(
            completedMonth.getUTCMonth() + 1
        ).padStart(2, "0");

    const previousYear =
        previousMonth.getUTCFullYear();

    const previousMonthNumber =
        String(
            previousMonth.getUTCMonth() + 1
        ).padStart(2, "0");

    const startDate =
        `${periodYear}-${periodMonth}-01`;

    const endDate = new Date(
        Date.UTC(
            periodYear,
            completedMonth.getUTCMonth() + 1,
            0
        )
    )
        .toISOString()
        .split("T")[0];

    const previousStartDate =
        `${previousYear}-${previousMonthNumber}-01`;

    const previousEndDate = new Date(
        Date.UTC(
            previousYear,
            previousMonth.getUTCMonth() + 1,
            0
        )
    )
        .toISOString()
        .split("T")[0];

    return {
        periodKey:
            `${periodYear}-${periodMonth}`,

        startDate,
        endDate,

        previousPeriodKey:
            `${previousYear}-${previousMonthNumber}`,

        previousStartDate,
        previousEndDate,
    };
};

/* =========================================================
   GET PERCENTAGE CHANGE

   Returns null when previous value is zero.
   This avoids showing misleading growth percentages.
========================================================= */

const getPercentageChange = (
    currentValue,
    previousValue
) => {
    const current = Number(currentValue || 0);
    const previous = Number(previousValue || 0);

    if (previous <= 0) {
        return null;
    }

    return Number(
        (
            ((current - previous) / previous) *
            100
        ).toFixed(2)
    );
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
   VALIDATE USER
========================================================= */

const validateWelcomeUser = ({
    userId,
    role,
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
            "Welcome messages are not available for this user role."
        );
    }
};

/* =========================================================
   GET CLIENT MONTHLY COMPARISON
========================================================= */

const getClientMonthlyComparison = async (
    clientId,
    period
) => {
    if (!clientId) {
        throw new ApiError(
            400,
            "Client profile is required."
        );
    }

    const [
        currentMonth,
        previousMonth,
    ] = await Promise.all([
        welcomeRepository.getClientMonthlyPerformance(
            clientId,
            {
                startDate: period.startDate,
                endDate: `${period.endDate}T23:59:59.999`,
            }
        ),

        welcomeRepository.getClientMonthlyPerformance(
            clientId,
            {
                startDate: period.previousStartDate,
                endDate: `${period.previousEndDate}T23:59:59.999`,
            }
        ),
    ]);

    const current = {
        leads: Number(currentMonth.totalLeads || 0),
        adSpend: Number(currentMonth.totalSpend || 0),
        impressions: Number(currentMonth.totalImpressions || 0),
        clicks: Number(currentMonth.totalClicks || 0),
        conversionRate: Number(
            currentMonth.conversionRate || 0
        ),
    };

    const previous = {
        leads: Number(previousMonth.totalLeads || 0),
        adSpend: Number(previousMonth.totalSpend || 0),
        impressions: Number(previousMonth.totalImpressions || 0),
        clicks: Number(previousMonth.totalClicks || 0),
        conversionRate: Number(
            previousMonth.conversionRate || 0
        ),
    };

    return {
        current,
        previous,

        comparison: {
            leadsChange: getPercentageChange(
                current.leads,
                previous.leads
            ),

            conversionRateChange: getPercentageChange(
                current.conversionRate,
                previous.conversionRate
            ),
        },
    };
};

/* =========================================================
   GET EMPLOYEE MONTHLY COMPARISON
========================================================= */

const getEmployeeMonthlyComparison = async (
    employeeId,
    period
) => {
    if (!employeeId) {
        throw new ApiError(
            400,
            "Employee profile is required."
        );
    }

    const [
        currentMonth,
        previousMonth,
    ] = await Promise.all([
        welcomeRepository.getEmployeeMonthlyPerformance(
            employeeId,
            {
                startDate: period.startDate,
                endDate: `${period.endDate}T23:59:59.999`,
            }
        ),

        welcomeRepository.getEmployeeMonthlyPerformance(
            employeeId,
            {
                startDate: period.previousStartDate,
                endDate: `${period.previousEndDate}T23:59:59.999`,
            }
        ),
    ]);

    const currentCompletedTasks = Number(
        currentMonth.completedTasks || 0
    );

    const previousCompletedTasks = Number(
        previousMonth.completedTasks || 0
    );

    return {
        current: {
            completedTasks: currentCompletedTasks,
        },

        previous: {
            completedTasks: previousCompletedTasks,
        },

        comparison: {
            completedTasksChange: getPercentageChange(
                currentCompletedTasks,
                previousCompletedTasks
            ),
        },
    };
};

/* =========================================================
   GET WELCOME DATA
========================================================= */

const getWelcomeData = async ({
    userId,
    role,
    clientId,
    employeeId,
}) => {
    /* =====================================================
       VALIDATE USER
    ===================================================== */

    validateWelcomeUser({
        userId,
        role,
    });

    /* =====================================================
       CHECK FIRST LOGIN WELCOME
    ===================================================== */

    const firstLoginHistory =
        await welcomeRepository.getWelcomeHistory(
            userId,
            "FIRST_LOGIN",
            "FIRST_LOGIN"
        );

    if (!firstLoginHistory) {
        return {
            show: true,
            welcomeType: "FIRST_LOGIN",
            role,
            periodKey: "FIRST_LOGIN",
            title: "Welcome to Ekara!",
            message:
                "Your journey starts here. We're excited to have you with us.",
            ctaLabel: "Let's Get Started",
            performance: null,
        };
    }

    /* =====================================================
       GET LAST COMPLETED MONTH
    ===================================================== */

    const period = getCompletedMonthPeriod();

    /* =====================================================
       CHECK MONTHLY WELCOME HISTORY
    ===================================================== */

    const monthlyHistory =
        await welcomeRepository.getWelcomeHistory(
            userId,
            "MONTHLY",
            period.periodKey
        );

    if (monthlyHistory) {
       return {
    show: false,
    welcomeType: null,
    role,
    periodKey: null,
    performance: null,
};
    }

    /* =====================================================
       CLIENT MONTHLY WELCOME
    ===================================================== */

    if (role === "CLIENT") {
        const performance =
            await getClientMonthlyComparison(
                clientId,
                period
            );

return {
    show: true,
    welcomeType: "MONTHLY",
    role,
    periodKey: period.periodKey,
    monthLabel: getMonthLabel(period.periodKey),
    title: "Welcome Back!",
    message:
        `Here is your performance overview for ${getMonthLabel(period.periodKey)}.`,
    ctaLabel: "View Performance",
    performanceType: "CLIENT",
    performance,
};
    }

    /* =====================================================
       EMPLOYEE MONTHLY WELCOME
    ===================================================== */

    if (role === "EMPLOYEE") {
        const performance =
            await getEmployeeMonthlyComparison(
                employeeId,
                period
            );

return {
    show: true,
    welcomeType: "MONTHLY",
    role,
    periodKey: period.periodKey,
    monthLabel: getMonthLabel(period.periodKey),
    title: "Welcome Back!",
    message:
        `Here is your task performance overview for ${getMonthLabel(period.periodKey)}.`,
    ctaLabel: "View Performance",
    performanceType: "EMPLOYEE",
    performance,
};
    }

return {
    show: false,
    welcomeType: null,
    role,
    periodKey: null,
    performance: null,
};
};

/* =========================================================
   MARK WELCOME AS SHOWN
========================================================= */

const markWelcomeAsShown = async ({
    userId,
    role,
    welcomeType,
    periodKey,
}) => {
    /* =====================================================
       VALIDATE USER
    ===================================================== */

    validateWelcomeUser({
        userId,
        role,
    });

    /* =====================================================
       VALIDATE WELCOME TYPE
    ===================================================== */

    if (
        !["FIRST_LOGIN", "MONTHLY"].includes(
            welcomeType
        )
    ) {
        throw new ApiError(
            400,
            "Invalid welcome type."
        );
    }

    /* =====================================================
       VALIDATE PERIOD KEY
    ===================================================== */

    if (
        welcomeType === "FIRST_LOGIN" &&
        periodKey !== "FIRST_LOGIN"
    ) {
        throw new ApiError(
            400,
            "Invalid first login welcome period."
        );
    }

    if (welcomeType === "MONTHLY") {
        const periodPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

        if (
            typeof periodKey !== "string" ||
            !periodPattern.test(periodKey)
        ) {
            throw new ApiError(
                400,
                "Invalid monthly welcome period."
            );
        }

        // Do not allow marking a future or current month.
        const completedPeriod =
            getCompletedMonthPeriod();

        if (periodKey !== completedPeriod.periodKey) {
            throw new ApiError(
                400,
                "This monthly welcome period is not currently eligible."
            );
        }

        // First welcome must already be recorded.
        const firstLoginHistory =
            await welcomeRepository.getWelcomeHistory(
                userId,
                "FIRST_LOGIN",
                "FIRST_LOGIN"
            );

        if (!firstLoginHistory) {
            throw new ApiError(
                400,
                "First login welcome must be completed before monthly welcome."
            );
        }
    }

    /* =====================================================
       CHECK EXISTING HISTORY
    ===================================================== */

    const existingHistory =
        await welcomeRepository.getWelcomeHistory(
            userId,
            welcomeType,
            periodKey
        );

    if (existingHistory) {
        return {
            success: true,
            alreadyShown: true,
        };
    }

    /* =====================================================
       CREATE HISTORY
    ===================================================== */

    try {
        await welcomeRepository.createWelcomeHistory({
            userId,
            welcomeType,
            periodKey,
        });
    } catch (error) {
        // Handle concurrent requests safely.
        if (
            error.name === "SequelizeUniqueConstraintError"
        ) {
            return {
                success: true,
                alreadyShown: true,
            };
        }

        throw error;
    }

    return {
        success: true,
        alreadyShown: false,
    };
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getWelcomeData,
    markWelcomeAsShown,
};
