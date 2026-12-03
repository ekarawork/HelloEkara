
"use strict";

const {
    dataEntryDashboardRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* ========================= Date Helpers ========================= */

// Format date as YYYY-MM-DD using server's local date
const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");
    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Get today's date range
const getTodayDateRange = () => {
    const today = new Date();
    const date = formatDate(today);

    return {
        startDate: date,
        endDate: date,
    };
};

// Get current month's date range
const getCurrentMonthDateRange = () => {
    const today = new Date();

    const monthStart = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    const monthEnd = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        0
    );

    return {
        startDate: formatDate(monthStart),
        endDate: formatDate(monthEnd),
    };
};

/* ========================= Dashboard ========================= */

// Get Data Entry dashboard data
const getDashboard = async (userId) => {
    try {
        /* ========================= Validate Employee ========================= */

        const employee =
            await dataEntryDashboardRepository.getDashboardEmployee(
                userId
            );

        if (!employee) {
            throw new ApiError(
                404,
                "Data Entry employee not found."
            );
        }

        if (employee.status !== "ACTIVE") {
            throw new ApiError(
                403,
                "Your account is not active."
            );
        }

        /* ========================= Date Ranges ========================= */

        const {
            startDate: todayStart,
            endDate: todayEnd,
        } = getTodayDateRange();

        const {
            startDate: monthStart,
            endDate: monthEnd,
        } = getCurrentMonthDateRange();

        /* ========================= Dashboard Statistics ========================= */

        const [
            totalClients,
            todayEntries,
            monthlyEntries,
            totalEntries,
            recentEntries,
        ] = await Promise.all([
            dataEntryDashboardRepository.getTotalClients(
                userId
            ),

            dataEntryDashboardRepository.getTodayEntries(
                userId,
                todayStart,
                todayEnd
            ),

            dataEntryDashboardRepository.getMonthlyEntries(
                userId,
                monthStart,
                monthEnd
            ),

            dataEntryDashboardRepository.getTotalEntries(
                userId
            ),

            dataEntryDashboardRepository.getRecentEntries(
                userId,
                5
            ),
        ]);

        /* ========================= Employee Data ========================= */

        const employeeData = {
            id: employee.id,
            uuid: employee.uuid,
            first_name: employee.first_name,
            last_name: employee.last_name,
            email: employee.email,
            role: employee.role,
            status: employee.status,
        };

        /* ========================= Recent Entries ========================= */

        const recentEntriesData = recentEntries.map(
            (entry) => {
                const data = entry.toJSON
                    ? entry.toJSON()
                    : entry;

                return {
                    ...data,
                    daily_spend: Number(
                        data.daily_spend || 0
                    ),
                    impressions: Number(
                        data.impressions || 0
                    ),
                    clicks: Number(
                        data.clicks || 0
                    ),
                    leads: Number(
                        data.leads || 0
                    ),
                };
            }
        );

        /* ========================= Dashboard Response ========================= */

        return {
            employee: employeeData,

            summary: {
                clients_worked_on: Number(
                    totalClients || 0
                ),
                today_entries: Number(
                    todayEntries || 0
                ),
                monthly_entries: Number(
                    monthlyEntries || 0
                ),
                total_entries: Number(
                    totalEntries || 0
                ),
            },

            recent_entries: recentEntriesData,

            date_range: {
                today: todayStart,
                month_start: monthStart,
                month_end: monthEnd,
            },
        };
    } catch (error) {
        logger.error(error);
        throw error;
    }
};

/* ========================= Exports ========================= */

module.exports = {
    getDashboard,
};
