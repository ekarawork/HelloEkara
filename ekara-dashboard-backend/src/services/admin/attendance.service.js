
"use strict";

const {
    adminAttendanceRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   HELPERS
========================================================= */

// Convert Sequelize instance into plain object
const toPlainObject = (data) => {
    if (!data) return null;

    return typeof data.toJSON === "function"
        ? data.toJSON()
        : { ...data };
};

// Safe pagination
const getPagination = (query = {}) => {
    const page = Math.max(
        1,
        Number.parseInt(query.page, 10) || 1
    );

    const limit = Math.min(
        100,
        Math.max(
            1,
            Number.parseInt(query.limit, 10) || 10
        )
    );

    return {
        page,
        limit,
        offset: (page - 1) * limit,
    };
};

// Validate date format
const isValidDate = (date) => {
    if (!date) return false;

    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
    );
};

// Validate date range
const validateDateRange = (
    start_date,
    end_date
) => {
    if (!isValidDate(start_date)) {
        throw new ApiError(
            400,
            "Valid start_date is required (YYYY-MM-DD)."
        );
    }

    if (!isValidDate(end_date)) {
        throw new ApiError(
            400,
            "Valid end_date is required (YYYY-MM-DD)."
        );
    }

    if (start_date > end_date) {
        throw new ApiError(
            400,
            "start_date cannot be greater than end_date."
        );
    }
};


/* =========================================================
   ATTENDANCE + APPROVED LEAVE HELPERS
========================================================= */

// Convert date into YYYY-MM-DD safely.
const formatDate = (date) => {
    if (!date) return null;

    if (typeof date === "string") {
        return date.slice(0, 10);
    }

    return new Date(date).toISOString().slice(0, 10);
};

// Check whether an approved leave covers a particular date.
const getLeaveForDate = (leaves = [], attendanceDate) => {
    return leaves.find((leave) => {
        const startDate = formatDate(leave.start_date);
        const endDate = formatDate(leave.end_date);

        return (
            attendanceDate >= startDate &&
            attendanceDate <= endDate
        );
    }) || null;
};

// Convert attendance + approved leave into final status.
const getAttendanceStatus = ({
    attendance,
    leave,
}) => {
    // Actual attendance always gets priority.
    if (attendance) {
        return attendance.status;
    }

    if (!leave) {
        return "ABSENT";
    }

    switch (leave.duration_type) {
        case "FULL_DAY":
            return "LEAVE";

        case "HALF_DAY":
            return "HALF_DAY_LEAVE";

        case "HOURLY":
            return "PARTIAL_LEAVE";

        default:
            return "ABSENT";
    }
};

// Prepare a single employee attendance row.
const buildAttendanceRow = ({
    employee,
    attendance,
    attendance_date,
    leaves = [],
}) => {
    const plainEmployee = toPlainObject(employee);
    const plainAttendance = toPlainObject(attendance);

    const leave = getLeaveForDate(
        leaves,
        attendance_date
    );

    const finalStatus = getAttendanceStatus({
        attendance: plainAttendance,
        leave,
    });

    return {
        id: plainAttendance?.id || plainEmployee.id,

        uuid: plainAttendance?.uuid || null,

        employee_uuid: plainEmployee.uuid,

        employee_id: plainEmployee.id,

        attendance_date,

        status: finalStatus,

        first_check_in_at:
            plainAttendance?.first_check_in_at || null,

        last_check_out_at:
            plainAttendance?.last_check_out_at || null,

        total_working_seconds: Number(
            plainAttendance?.total_working_seconds || 0
        ),

        sessions: plainAttendance?.sessions || [],

        leave: leave ? toPlainObject(leave) : null,

        employee: plainEmployee,
    };
};

/* =========================================================
   GET ATTENDANCE LIST
========================================================= */
const getAttendanceList = async (query = {}) => {
    try {
        const {
            attendance_date,
            search = "",
            department,
            designation,
            status = "ALL",
        } = query;

        if (!isValidDate(attendance_date)) {
            throw new ApiError(
                400,
                "Valid attendance_date is required (YYYY-MM-DD)."
            );
        }

        const { page, limit, offset } =
            getPagination(query);

        const allowedStatuses = [
            "ALL",
            "WORKING",
            "COMPLETED",
            "ABSENT",
            "LEAVE",
            "HALF_DAY_LEAVE",
            "PARTIAL_LEAVE",
        ];

        if (!allowedStatuses.includes(status)) {
            throw new ApiError(
                400,
                "Invalid attendance status."
            );
        }

        /* ========================= GET EMPLOYEES ========================= */

        const employees =
            await adminAttendanceRepository.getAllEmployees({
                search,
                department,
                designation,
            });

        const employeeList = (employees || []).map(
            (item) => toPlainObject(item)
        );

        const employeeIds = employeeList.map(
            (item) => item.id
        );

        /* ========================= GET ATTENDANCE ========================= */

        const attendanceRecords =
            await adminAttendanceRepository.getAttendanceByDate({
                attendance_date,
            });

        const attendanceMap = new Map();

        for (const record of attendanceRecords || []) {
            attendanceMap.set(
                record.employee_id,
                toPlainObject(record)
            );
        }

        /* ========================= GET APPROVED LEAVES ========================= */

        const approvedLeaves = employeeIds.length
            ? await adminAttendanceRepository.getApprovedLeavesForAttendance({
                start_date: attendance_date,
                end_date: attendance_date,
                employee_ids: employeeIds,
            })
            : [];

        const leaveMap = new Map();

        for (const leaveRecord of approvedLeaves || []) {
            const leave = toPlainObject(leaveRecord);

            if (!leaveMap.has(leave.employee_id)) {
                leaveMap.set(leave.employee_id, []);
            }

            leaveMap.get(leave.employee_id).push(leave);
        }

        /* ========================= MERGE ATTENDANCE + LEAVES ========================= */

        let rows = employeeList.map((employee) => {
            const attendance =
                attendanceMap.get(employee.id) || null;

            const leaves =
                leaveMap.get(employee.id) || [];

            return buildAttendanceRow({
                employee,
                attendance,
                attendance_date,
                leaves,
            });
        });

        /* ========================= STATUS FILTER ========================= */

        if (status !== "ALL") {
            rows = rows.filter(
                (record) => record.status === status
            );
        }

        /* ========================= PAGINATION ========================= */

        const total = rows.length;

        const paginatedRows = rows.slice(
            offset,
            offset + limit
        );

        return {
            rows: paginatedRows,

            count: total,

            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };

    } catch (error) {
        logger.error(
            `Admin getAttendanceList error: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   GET ATTENDANCE DETAILS
========================================================= */


/* =========================================================
   GET ATTENDANCE DETAILS
========================================================= */

const getAttendanceDetails = async (uuid) => {
    try {
        if (!uuid || typeof uuid !== "string") {
            throw new ApiError(
                400,
                "Valid attendance UUID is required."
            );
        }

        const attendance =
            await adminAttendanceRepository.getAttendanceDetails({
                uuid: uuid,
            });

        if (!attendance) {
            throw new ApiError(
                404,
                "Attendance record not found."
            );
        }

        return toPlainObject(attendance);

    } catch (error) {
        logger.error(
            `Admin getAttendanceDetails error: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   GET EMPLOYEE ATTENDANCE DETAILS
========================================================= */

// Get one employee's attendance on a particular date.


const getEmployeeAttendanceDetails = async (
    employeeUuid,
    attendance_date
) => {
    try {
        if (!employeeUuid) {
            throw new ApiError(
                400,
                "Employee UUID is required."
            );
        }

        if (!isValidDate(attendance_date)) {
            throw new ApiError(
                400,
                "Valid attendance_date is required (YYYY-MM-DD)."
            );
        }

        /* ========================= GET EMPLOYEE ========================= */

        const employee =
            await adminAttendanceRepository.getEmployeeByUuid(
                employeeUuid
            );

        if (!employee) {
            throw new ApiError(
                404,
                "Employee not found."
            );
        }

        /* ========================= GET ATTENDANCE ========================= */

        const attendance =
            await adminAttendanceRepository.getEmployeeAttendanceDetails({
                employee_id: employee.id,
                attendance_date,
            });

        /* ========================= GET APPROVED LEAVE ========================= */

        const approvedLeaves =
            await adminAttendanceRepository.getApprovedLeavesForAttendance({
                employee_id: employee.id,
                start_date: attendance_date,
                end_date: attendance_date,
            });

        /* ========================= MERGE DATA ========================= */

        const mergedRecord = buildAttendanceRow({
            employee,
            attendance,
            attendance_date,
            leaves: approvedLeaves || [],
        });

        return {
            employee: mergedRecord.employee,

            attendance: toPlainObject(attendance),

            attendance_date: mergedRecord.attendance_date,

            status: mergedRecord.status,

            leave: mergedRecord.leave,

            total_working_seconds:
                mergedRecord.total_working_seconds,

            first_check_in_at:
                mergedRecord.first_check_in_at,

            last_check_out_at:
                mergedRecord.last_check_out_at,

            sessions: mergedRecord.sessions,
        };

    } catch (error) {
        logger.error(
            `Admin getEmployeeAttendanceDetails error: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   GET ATTENDANCE HISTORY
========================================================= */


const getAttendanceHistory = async (query = {}) => {
    try {
        const {
            employee_uuid,
            start_date,
            end_date,
            status = "ALL",
            search = "",
            department,
        } = query;

        /* ========================= VALIDATE DATE RANGE ========================= */

        validateDateRange(start_date, end_date);

        const { page, limit, offset } =
            getPagination(query);

        const allowedStatuses = [
            "ALL",
            "WORKING",
            "COMPLETED",
            "ABSENT",
            "LEAVE",
            "HALF_DAY_LEAVE",
            "PARTIAL_LEAVE",
        ];

        if (!allowedStatuses.includes(status)) {
            throw new ApiError(
                400,
                "Invalid attendance status."
            );
        }

        /* ========================= GET EMPLOYEES ========================= */

        let employees = [];

        if (employee_uuid) {
            const employee =
                await adminAttendanceRepository.getEmployeeByUuid(
                    employee_uuid
                );

            if (!employee) {
                throw new ApiError(
                    404,
                    "Employee not found."
                );
            }

            employees = [toPlainObject(employee)];

        } else {
            const employeeRecords =
                await adminAttendanceRepository.getAllEmployees({
                    search,
                    department,
                });

            employees = (employeeRecords || []).map(
                (employee) => toPlainObject(employee)
            );
        }

        const employeeIds = employees.map(
            (employee) => employee.id
        );

        if (!employeeIds.length) {
            return {
                rows: [],
                count: 0,
                pagination: {
                    page,
                    limit,
                    total: 0,
                    totalPages: 0,
                },
            };
        }

        /* ========================= GET ACTUAL ATTENDANCE ========================= */

        const attendanceRecords =
            await adminAttendanceRepository.getAttendanceCalendar({
                start_date,
                end_date,
                employee_id: employee_uuid
                    ? employeeIds[0]
                    : undefined,
                department,
            });

        const attendanceMap = new Map();

        for (const record of attendanceRecords || []) {
            const attendance = toPlainObject(record);

            const key = `${attendance.employee_id}_${formatDate(
                attendance.attendance_date
            )}`;

            attendanceMap.set(key, attendance);
        }

        /* ========================= GET APPROVED LEAVES ========================= */

        const approvedLeaves =
            await adminAttendanceRepository.getApprovedLeavesForAttendance({
                start_date,
                end_date,
                employee_ids: employeeIds,
            });

        const leaveMap = new Map();

        for (const leaveRecord of approvedLeaves || []) {
            const leave = toPlainObject(leaveRecord);

            if (!leaveMap.has(leave.employee_id)) {
                leaveMap.set(leave.employee_id, []);
            }

            leaveMap.get(leave.employee_id).push(leave);
        }

        /* ========================= GENERATE DATE RANGE ========================= */

        const dates = [];

        let currentDate = new Date(
            `${start_date}T00:00:00.000Z`
        );

        const lastDate = new Date(
            `${end_date}T00:00:00.000Z`
        );

        while (currentDate <= lastDate) {
            dates.push(
                currentDate.toISOString().slice(0, 10)
            );

            currentDate.setUTCDate(
                currentDate.getUTCDate() + 1
            );
        }

        /* ========================= MERGE ATTENDANCE + LEAVES ========================= */

        let rows = [];

        for (const employee of employees) {
            const employeeLeaves =
                leaveMap.get(employee.id) || [];

            for (const attendanceDate of dates) {
                const key =
                    `${employee.id}_${attendanceDate}`;

                const attendance =
                    attendanceMap.get(key) || null;

                rows.push(
                    buildAttendanceRow({
                        employee,
                        attendance,
                        attendance_date: attendanceDate,
                        leaves: employeeLeaves,
                    })
                );
            }
        }

        /* ========================= STATUS FILTER ========================= */

        if (status !== "ALL") {
            rows = rows.filter(
                (record) => record.status === status
            );
        }

        /* ========================= SORT ========================= */

        rows.sort((a, b) => {
            const dateComparison =
                b.attendance_date.localeCompare(
                    a.attendance_date
                );

            if (dateComparison !== 0) {
                return dateComparison;
            }

            return String(a.employee?.first_name || "")
                .localeCompare(
                    String(b.employee?.first_name || "")
                );
        });

        /* ========================= PAGINATION ========================= */

        const total = rows.length;

        const paginatedRows = rows.slice(
            offset,
            offset + limit
        );

        return {
            rows: paginatedRows,

            count: total,

            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };

    } catch (error) {
        logger.error(
            `Admin getAttendanceHistory error: ${error.message}`
        );

        throw error;
    }
};

/* =========================================================
   EXPORT ATTENDANCE DATA
========================================================= */

const exportAttendance = async (query = {}) => {
    try {
        const {
            employee_uuid,
            start_date,
            end_date,
            status = "ALL",
            search = "",
            department,
        } = query;

        /* ========================= VALIDATE DATE RANGE ========================= */

        validateDateRange(start_date, end_date);

        const allowedStatuses = [
            "ALL",
            "WORKING",
            "COMPLETED",
            "ABSENT",
            "LEAVE",
            "HALF_DAY_LEAVE",
            "PARTIAL_LEAVE",
        ];

        if (!allowedStatuses.includes(status)) {
            throw new ApiError(
                400,
                "Invalid attendance status."
            );
        }

        /* ========================= GET EMPLOYEES ========================= */

        let employees = [];

        if (employee_uuid) {
            const employee =
                await adminAttendanceRepository.getEmployeeByUuid(
                    employee_uuid
                );

            if (!employee) {
                throw new ApiError(
                    404,
                    "Employee not found."
                );
            }

            employees = [toPlainObject(employee)];

        } else {
            const employeeRecords =
                await adminAttendanceRepository.getAllEmployees({
                    search,
                    department,
                });

            employees = (employeeRecords || []).map(
                (employee) => toPlainObject(employee)
            );
        }

        const employeeIds = employees.map(
            (employee) => employee.id
        );

        if (!employeeIds.length) {
            return {
                start_date,
                end_date,
                count: 0,
                rows: [],
            };
        }

        /* ========================= GET ATTENDANCE ========================= */

        const attendanceRecords =
            await adminAttendanceRepository.getAttendanceForExport({
                start_date,
                end_date,
                employee_ids: employeeIds,
                department,
            });

        const attendanceMap = new Map();

        for (const record of attendanceRecords || []) {
            const attendance = toPlainObject(record);

            const key = `${attendance.employee_id}_${formatDate(
                attendance.attendance_date
            )}`;

            attendanceMap.set(key, attendance);
        }

        /* ========================= GET APPROVED LEAVES ========================= */

        const approvedLeaves =
            await adminAttendanceRepository.getApprovedLeavesForAttendance({
                start_date,
                end_date,
                employee_ids: employeeIds,
            });

        const leaveMap = new Map();

        for (const leaveRecord of approvedLeaves || []) {
            const leave = toPlainObject(leaveRecord);

            if (!leaveMap.has(leave.employee_id)) {
                leaveMap.set(leave.employee_id, []);
            }

            leaveMap.get(leave.employee_id).push(leave);
        }

        /* ========================= GENERATE DATE RANGE ========================= */

        const dates = [];

        let currentDate = new Date(
            `${start_date}T00:00:00.000Z`
        );

        const lastDate = new Date(
            `${end_date}T00:00:00.000Z`
        );

        while (currentDate <= lastDate) {
            dates.push(
                currentDate.toISOString().slice(0, 10)
            );

            currentDate.setUTCDate(
                currentDate.getUTCDate() + 1
            );
        }

        /* ========================= MERGE ATTENDANCE + LEAVES ========================= */

        let rows = [];

        for (const employee of employees) {
            const employeeLeaves =
                leaveMap.get(employee.id) || [];

            for (const attendanceDate of dates) {
                const key =
                    `${employee.id}_${attendanceDate}`;

                const attendance =
                    attendanceMap.get(key) || null;

                rows.push(
                    buildAttendanceRow({
                        employee,
                        attendance,
                        attendance_date: attendanceDate,
                        leaves: employeeLeaves,
                    })
                );
            }
        }

        /* ========================= STATUS FILTER ========================= */

        if (status !== "ALL") {
            rows = rows.filter(
                (record) => record.status === status
            );
        }

        /* ========================= SORT ========================= */

        rows.sort((a, b) => {
            const dateComparison =
                a.attendance_date.localeCompare(
                    b.attendance_date
                );

            if (dateComparison !== 0) {
                return dateComparison;
            }

            return String(a.employee?.first_name || "")
                .localeCompare(
                    String(b.employee?.first_name || "")
                );
        });

        /* ========================= RESPONSE ========================= */

        return {
            start_date,
            end_date,
            count: rows.length,
            rows,
        };

    } catch (error) {
        logger.error(
            `Admin exportAttendance error: ${error.message}`
        );

        throw error;
    }
};

/* =========================================================
   GET ATTENDANCE CALENDAR
========================================================= */


const getAttendanceCalendar = async (query = {}) => {
    try {
        const {
            employee_uuid,
            start_date,
            end_date,
            department,
        } = query;

        /* ========================= VALIDATE DATE RANGE ========================= */

        validateDateRange(start_date, end_date);

        /* ========================= GET EMPLOYEES ========================= */

        let employees = [];

        if (employee_uuid) {
            const employee =
                await adminAttendanceRepository.getEmployeeByUuid(
                    employee_uuid
                );

            if (!employee) {
                throw new ApiError(
                    404,
                    "Employee not found."
                );
            }

            employees = [toPlainObject(employee)];

        } else {
            const employeeRecords =
                await adminAttendanceRepository.getAllEmployees({
                    department,
                });

            employees = (employeeRecords || []).map(
                (employee) => toPlainObject(employee)
            );
        }

        const employeeIds = employees.map(
            (employee) => employee.id
        );

        if (!employeeIds.length) {
            return [];
        }

        /* ========================= GET ATTENDANCE ========================= */

        const attendanceRecords =
            await adminAttendanceRepository.getAttendanceCalendar({
                start_date,
                end_date,
                employee_id: employee_uuid
                    ? employeeIds[0]
                    : undefined,
                department,
            });

        const attendanceMap = new Map();

        for (const record of attendanceRecords || []) {
            const attendance = toPlainObject(record);

            const key =
                `${attendance.employee_id}_${formatDate(
                    attendance.attendance_date
                )}`;

            attendanceMap.set(key, attendance);
        }

        /* ========================= GET APPROVED LEAVES ========================= */

        const approvedLeaves =
            await adminAttendanceRepository.getApprovedLeavesForAttendance({
                start_date,
                end_date,
                employee_ids: employeeIds,
            });

        const leaveMap = new Map();

        for (const leaveRecord of approvedLeaves || []) {
            const leave = toPlainObject(leaveRecord);

            if (!leaveMap.has(leave.employee_id)) {
                leaveMap.set(leave.employee_id, []);
            }

            leaveMap.get(leave.employee_id).push(leave);
        }

        /* ========================= GENERATE DATE RANGE ========================= */

        const dates = [];

        let currentDate = new Date(
            `${start_date}T00:00:00.000Z`
        );

        const lastDate = new Date(
            `${end_date}T00:00:00.000Z`
        );

        while (currentDate <= lastDate) {
            dates.push(
                currentDate.toISOString().slice(0, 10)
            );

            currentDate.setUTCDate(
                currentDate.getUTCDate() + 1
            );
        }

        /* ========================= MERGE ATTENDANCE + LEAVES ========================= */

        const rows = [];

        for (const employee of employees) {
            const employeeLeaves =
                leaveMap.get(employee.id) || [];

            for (const attendanceDate of dates) {
                const key =
                    `${employee.id}_${attendanceDate}`;

                const attendance =
                    attendanceMap.get(key) || null;

                rows.push(
                    buildAttendanceRow({
                        employee,
                        attendance,
                        attendance_date: attendanceDate,
                        leaves: employeeLeaves,
                    })
                );
            }
        }

        /* ========================= SORT ========================= */

        rows.sort((a, b) => {
            const dateComparison =
                a.attendance_date.localeCompare(
                    b.attendance_date
                );

            if (dateComparison !== 0) {
                return dateComparison;
            }

            return String(a.employee?.first_name || "")
                .localeCompare(
                    String(b.employee?.first_name || "")
                );
        });

        return rows;

    } catch (error) {
        logger.error(
            `Admin getAttendanceCalendar error: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   GET ATTENDANCE STATS
========================================================= */


const getAttendanceStats = async (query = {}) => {
    try {
        const {
            attendance_date,
            start_date,
            end_date,
        } = query;

        /* ========================= DATE VALIDATION ========================= */

        if (attendance_date) {
            if (!isValidDate(attendance_date)) {
                throw new ApiError(
                    400,
                    "Invalid attendance_date."
                );
            }
        } else if (start_date || end_date) {
            validateDateRange(
                start_date,
                end_date
            );
        }

        /* ========================= SINGLE DATE STATS ========================= */

        if (attendance_date) {
            const employees =
                await adminAttendanceRepository.getAllEmployees({});

            const employeeList = (employees || []).map(
                (employee) => toPlainObject(employee)
            );

            const employeeIds = employeeList.map(
                (employee) => employee.id
            );

            const attendanceRecords =
                await adminAttendanceRepository.getAttendanceByDate({
                    attendance_date,
                });

            const attendanceMap = new Map();

            for (const record of attendanceRecords || []) {
                const attendance = toPlainObject(record);

                attendanceMap.set(
                    attendance.employee_id,
                    attendance
                );
            }

            const approvedLeaves = employeeIds.length
                ? await adminAttendanceRepository.getApprovedLeavesForAttendance({
                    start_date: attendance_date,
                    end_date: attendance_date,
                    employee_ids: employeeIds,
                })
                : [];

            const leaveMap = new Map();

            for (const leaveRecord of approvedLeaves || []) {
                const leave = toPlainObject(leaveRecord);

                if (!leaveMap.has(leave.employee_id)) {
                    leaveMap.set(leave.employee_id, []);
                }

                leaveMap.get(leave.employee_id).push(leave);
            }

            /* ========================= CALCULATE FINAL STATISTICS ========================= */

            const rows = employeeList.map((employee) => {
                return buildAttendanceRow({
                    employee,
                    attendance:
                        attendanceMap.get(employee.id) || null,
                    attendance_date,
                    leaves: leaveMap.get(employee.id) || [],
                });
            });

            const totalEmployees = rows.length;

            const totalWorking = rows.filter(
                (row) => row.status === "WORKING"
            ).length;

            const totalCompleted = rows.filter(
                (row) => row.status === "COMPLETED"
            ).length;

            const totalPresent =
                totalWorking + totalCompleted;

            const totalAbsent = rows.filter(
                (row) => row.status === "ABSENT"
            ).length;

            const totalLeave = rows.filter(
                (row) => row.status === "LEAVE"
            ).length;

            const totalHalfDayLeave = rows.filter(
                (row) => row.status === "HALF_DAY_LEAVE"
            ).length;

            const totalPartialLeave = rows.filter(
                (row) => row.status === "PARTIAL_LEAVE"
            ).length;

            const totalWorkingSeconds = rows.reduce(
                (total, row) => {
                    return total + (
                        row.total_working_seconds || 0
                    );
                },
                0
            );

            return {
                totalEmployees,
                totalPresent,
                totalAbsent,
                totalWorking,
                totalCompleted,
                totalLeave,
                totalHalfDayLeave,
                totalPartialLeave,
                totalWorkingSeconds,
            };
        }

        /* ========================= DATE RANGE STATS ========================= */

        const stats =
            await adminAttendanceRepository.getAttendanceStats({
                start_date,
                end_date,
            });

        return {
            totalEmployees: Number(
                stats.totalEmployees || 0
            ),

            totalPresent: Number(
                stats.totalPresent || 0
            ),

            totalAbsent: null,

            totalWorking: Number(
                stats.totalWorking || 0
            ),

            totalCompleted: Number(
                stats.totalCompleted || 0
            ),

            totalLeave: null,

            totalHalfDayLeave: null,

            totalPartialLeave: null,

            totalWorkingSeconds: Number(
                stats.totalWorkingSeconds || 0
            ),
        };

    } catch (error) {
        logger.error(
            `Admin getAttendanceStats error: ${error.message}`
        );

        throw error;
    }
};


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getAttendanceList,
    getAttendanceDetails,
    getEmployeeAttendanceDetails,
    getAttendanceHistory,
    exportAttendance,
    getAttendanceCalendar,
    getAttendanceStats,
};
