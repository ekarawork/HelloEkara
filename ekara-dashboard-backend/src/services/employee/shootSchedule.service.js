"use strict";

const {
    employeeShootScheduleRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   CONSTANTS
========================================================= */

const ALLOWED_STATUSES = [
    "pending",
    "confirmed",
    "delayed",
    "completed",
    "cancelled",
];

/* =========================================================
   AUTHENTICATION
========================================================= */

const validateEmployee = (employeeId) => {
    if (!employeeId) {
        throw new ApiError(
            401,
            "Employee authentication is required."
        );
    }
};

/* =========================================================
   DATE VALIDATION
========================================================= */

const isValidDate = (date) => {
    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    const parsedDate = new Date(
        `${date}T00:00:00.000Z`
    );

    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
    );
};

const validateDateRange = (
    startDate,
    endDate
) => {
    if (startDate && !isValidDate(startDate)) {
        throw new ApiError(
            400,
            "Start date must be a valid date in YYYY-MM-DD format."
        );
    }

    if (endDate && !isValidDate(endDate)) {
        throw new ApiError(
            400,
            "End date must be a valid date in YYYY-MM-DD format."
        );
    }

    if (
        startDate &&
        endDate &&
        startDate > endDate
    ) {
        throw new ApiError(
            400,
            "Start date cannot be greater than end date."
        );
    }
};

/* =========================================================
   STATUS VALIDATION
========================================================= */

const validateStatus = (status) => {
    if (
        status &&
        !ALLOWED_STATUSES.includes(status)
    ) {
        throw new ApiError(
            400,
            "Invalid shoot schedule status."
        );
    }
};

/* =========================================================
   UUID VALIDATION
========================================================= */

const validateUuid = (uuid) => {
    if (
        typeof uuid !== "string" ||
        !uuid.trim()
    ) {
        throw new ApiError(
            400,
            "Valid shoot schedule UUID is required."
        );
    }
};

/* =========================================================
   PAGINATION VALIDATION
========================================================= */

const validatePagination = (
    page,
    limit
) => {
    if (
        !Number.isInteger(Number(page)) ||
        Number(page) < 1
    ) {
        throw new ApiError(
            400,
            "Page must be a positive integer."
        );
    }

    if (
        !Number.isInteger(Number(limit)) ||
        Number(limit) < 1 ||
        Number(limit) > 100
    ) {
        throw new ApiError(
            400,
            "Limit must be between 1 and 100."
        );
    }
};

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE DASHBOARD
========================================================= */

const getEmployeeShootScheduleDashboard = async (
    employeeId,
    {
        clientId,
        startDate,
        endDate,
        status,
        search,
        page = 1,
        limit = 100,
    } = {}
) => {
    validateEmployee(employeeId);

    validateDateRange(
        startDate,
        endDate
    );

    validateStatus(status);

    validatePagination(
        page,
        limit
    );

    if (
        search !== undefined &&
        search !== null &&
        typeof search !== "string"
    ) {
        throw new ApiError(
            400,
            "Search must be a valid string."
        );
    }

    /* ========================= Get Schedules ========================= */

    const result =
        await employeeShootScheduleRepository
            .getEmployeeShootSchedules({
                employee_id: employeeId,

                client_id: clientId,

                start_date: startDate,
                end_date: endDate,

                status,

                search: search?.trim() || undefined,

                page: Number(page),
                limit: Number(limit),
            });

    return {
        rows: result.rows,
        count: result.count,
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
    };
};

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE DETAILS
========================================================= */

const getEmployeeShootSchedule = async (
    employeeId,
    uuid
) => {
    validateEmployee(employeeId);
    validateUuid(uuid);

    const schedule =
        await employeeShootScheduleRepository
            .getEmployeeShootScheduleDetails(
                uuid,
                employeeId
            );

    if (!schedule) {
        throw new ApiError(
            404,
            "Shoot schedule not found."
        );
    }

    return {
        row: schedule,
    };
};

/* =========================================================
   GET EMPLOYEE UPCOMING SHOOTS
========================================================= */

const getEmployeeUpcomingShootSchedules = async (
    employeeId,
    currentDate
) => {
    validateEmployee(employeeId);

    if (!isValidDate(currentDate)) {
        throw new ApiError(
            400,
            "Current date must be a valid date in YYYY-MM-DD format."
        );
    }

    const schedules =
        await employeeShootScheduleRepository
            .getUpcomingEmployeeShootSchedules(
                employeeId,
                currentDate
            );

    return {
        rows: schedules,
    };
};

/* =========================================================
   GET EMPLOYEE OVERDUE SHOOTS
========================================================= */

const getEmployeeOverdueShootSchedules = async (
    employeeId,
    currentDate
) => {
    validateEmployee(employeeId);

    if (!isValidDate(currentDate)) {
        throw new ApiError(
            400,
            "Current date must be a valid date in YYYY-MM-DD format."
        );
    }

    const schedules =
        await employeeShootScheduleRepository
            .getOverdueEmployeeShootSchedules(
                employeeId,
                currentDate
            );

    return {
        rows: schedules,
    };
};

/* =========================================================
   GET EMPLOYEE SHOOT SCHEDULE STATISTICS
========================================================= */

const getEmployeeShootScheduleStats = async (
    employeeId,
    {
        clientId,
        startDate,
        endDate,
    } = {}
) => {
    validateEmployee(employeeId);

    validateDateRange(
        startDate,
        endDate
    );

    const stats =
        await employeeShootScheduleRepository
            .getEmployeeShootScheduleStats({
                employee_id: employeeId,

                client_id: clientId,

                start_date: startDate,
                end_date: endDate,
            });

    return {
        stats,
    };
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getEmployeeShootScheduleDashboard,

    getEmployeeShootSchedule,

    getEmployeeUpcomingShootSchedules,

    getEmployeeOverdueShootSchedules,

    getEmployeeShootScheduleStats,
};