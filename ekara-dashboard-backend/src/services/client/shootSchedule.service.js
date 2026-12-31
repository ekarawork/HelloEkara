"use strict";

const {
    adminClientRepository,
    adminShootScheduleRepository,
} = require("../../repositories/index");

const {clientShootScheduleRepository} = require(
    "../../repositories"
);

const ApiError = require("../../utils/ApiError");
const {
    sendShootScheduleConfirmedEmailToAdmin,
} = require("../admin/adminShootScheduleEmail.service");

const {
    notifyShootScheduleConfirmed,
} = require("../admin/adminShootScheduleNotification.service");
/* =========================================================
   VALIDATE LOGGED-IN CLIENT
========================================================= */

const getAuthenticatedClient = async (userId) => {
    if (!userId) {
        throw new ApiError(
            401,
            "Authentication required."
        );
    }

    const client = await adminClientRepository.findByUserId(
        userId
    );

    if (!client) {
        throw new ApiError(
            404,
            "Client not found."
        );
    }

    if (client.status !== "ACTIVE") {
        throw new ApiError(
            403,
            "Your client account is inactive."
        );
    }

    return client;
};

/* =========================================================
   VALIDATE DATE
========================================================= */

const isValidDate = (value) => {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
};

/* =========================================================
   VALIDATE QUERY FILTERS
========================================================= */

const validateQuery = (query = {}) => {
    const {
        start_date,
        end_date,
        status,
    } = query;

    const allowedStatuses = [
        "pending",
        "confirmed",
        "delayed",
        "completed",
        "cancelled",
    ];

    if (status && !allowedStatuses.includes(status)) {
        throw new ApiError(
            400,
            "Invalid shoot schedule status."
        );
    }

    if (start_date && !isValidDate(start_date)) {
        throw new ApiError(
            400,
            "Invalid start date. Use YYYY-MM-DD."
        );
    }

    if (end_date && !isValidDate(end_date)) {
        throw new ApiError(
            400,
            "Invalid end date. Use YYYY-MM-DD."
        );
    }

    if (
        start_date &&
        end_date &&
        end_date < start_date
    ) {
        throw new ApiError(
            400,
            "End date cannot be before start date."
        );
    }

    if (
        query.search !== undefined &&
        typeof query.search !== "string"
    ) {
        throw new ApiError(
            400,
            "Invalid search value."
        );
    }
};

/* =========================================================
   GET CLIENT SHOOT SCHEDULES
========================================================= */

const getShootSchedules = async (
    userId,
    query = {}
) => {
    const client = await getAuthenticatedClient(userId);

    validateQuery(query);

    return await clientShootScheduleRepository
        .getClientShootSchedules({
            client_id: client.id,

            start_date: query.start_date,

            end_date: query.end_date,

            status: query.status,

            search: query.search,

            page: query.page || 1,

            limit: query.limit || 100,
        });
};

/* =========================================================
   GET SINGLE SHOOT SCHEDULE
========================================================= */

const getShootSchedule = async (
    userId,
    uuid
) => {
    const client = await getAuthenticatedClient(userId);

    if (!uuid) {
        throw new ApiError(
            400,
            "Shoot schedule UUID is required."
        );
    }

    const shootSchedule =
        await clientShootScheduleRepository
            .getClientShootScheduleDetails(
                uuid,
                client.id
            );

    if (!shootSchedule) {
        throw new ApiError(
            404,
            "Shoot schedule not found."
        );
    }

    return shootSchedule;
};

/* =========================================================
   GET SHOOT SCHEDULE STATISTICS
========================================================= */

const getShootScheduleStats = async (
    userId,
    query = {}
) => {
    const client = await getAuthenticatedClient(userId);

    validateQuery(query);

    return await clientShootScheduleRepository
        .getClientShootScheduleStats({
            client_id: client.id,

            start_date: query.start_date,

            end_date: query.end_date,
        });
};

/* =========================================================
   GET CURRENT DATE - INDIA
========================================================= */

const getCurrentDate = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
};

/* =========================================================
   GET UPCOMING SHOOT SCHEDULES
========================================================= */

const getUpcomingShootSchedules = async (
    userId
) => {
    const client = await getAuthenticatedClient(userId);

    const currentDate = getCurrentDate();

    return await clientShootScheduleRepository
        .getUpcomingClientShootSchedules(
            client.id,
            currentDate
        );
};

/* =========================================================
   GET OVERDUE SHOOT SCHEDULES
========================================================= */

const getOverdueShootSchedules = async (
    userId
) => {
    const client = await getAuthenticatedClient(userId);

    const currentDate = getCurrentDate();

    return await clientShootScheduleRepository
        .getOverdueClientShootSchedules(
            client.id,
            currentDate
        );
};

/* =========================================================
   APPROVE SHOOT SCHEDULE
========================================================= */

const approveShootSchedule = async (
    userId,
    uuid
) => {
    const client = await getAuthenticatedClient(userId);

    if (!uuid) {
        throw new ApiError(
            400,
            "Shoot schedule UUID is required."
        );
    }

    const shootSchedule =
        await clientShootScheduleRepository
            .getClientShootScheduleDetails(
                uuid,
                client.id
            );

    if (!shootSchedule) {
        throw new ApiError(
            404,
            "Shoot schedule not found."
        );
    }

    if (shootSchedule.status !== "pending") {
        throw new ApiError(
            400,
            "Only pending shoot schedules can be approved."
        );
    }

    const affectedCount =
        await clientShootScheduleRepository
            .approveClientShootSchedule(
                uuid,
                client.id
            );

    if (!affectedCount) {
        throw new ApiError(
            409,
            "Shoot schedule status has already changed. Please refresh."
        );
    }

    const updatedShootSchedule =
        await clientShootScheduleRepository
            .getClientShootScheduleDetails(
                uuid,
                client.id
            );

/* ================= ADMIN NOTIFICATION ================= */

try {
    await notifyShootScheduleConfirmed(
        updatedShootSchedule.id
    );
} catch (error) {
    console.error(
        "Shoot schedule confirmation notification failed:",
        error
    );
}

/* ================= ADMIN EMAIL ================= */

try {
    const adminSchedule =
        await adminShootScheduleRepository
            .getClientShootScheduleDetails(
                updatedShootSchedule.id
            );

    if (adminSchedule) {
        await sendShootScheduleConfirmedEmailToAdmin(
            adminSchedule
        );
    }
} catch (error) {
    console.error(
        "Shoot schedule confirmation email failed:",
        error
    );
}

return updatedShootSchedule;

    return updatedShootSchedule;
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    // List
    getShootSchedules,

    // Details
    getShootSchedule,

    // Approval
    approveShootSchedule,

    // Statistics
    getShootScheduleStats,

    // Upcoming and overdue
    getUpcomingShootSchedules,
    getOverdueShootSchedules,
};