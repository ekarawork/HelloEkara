"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    adminAttendanceService,
} = require("../../services/index");

/* ========================= Get Attendance List ========================= */

const getAttendances = asyncHandler(async (req, res) => {
    const result =
        await adminAttendanceService.getAttendanceList({
            page: Number(req.query.page) || 1,

            limit: Number(req.query.limit) || 10,

            search: req.query.search || "",

            attendance_date:
                req.query.attendance_date || undefined,

            start_date:
                req.query.start_date || undefined,

            end_date:
                req.query.end_date || undefined,

            employee_uuid:
                req.query.employee_uuid || undefined,

            status:
                req.query.status || undefined,

            department:
                req.query.department || undefined,

            sortBy:
                req.query.sortBy || "attendance_date",

            sortOrder:
                req.query.sortOrder || "DESC",
        });

    return ResponseHelper.success(
        res,
        "Attendance records fetched successfully.",
        result
    );
});

/* ========================= Get Attendance Statistics ========================= */

const getAttendanceStats = asyncHandler(async (req, res) => {
    const result =
        await adminAttendanceService.getAttendanceStats({
            attendance_date:
                req.query.attendance_date || undefined,

            start_date:
                req.query.start_date || undefined,

            end_date:
                req.query.end_date || undefined,
        });

    return ResponseHelper.success(
        res,
        "Attendance statistics fetched successfully.",
        result
    );
});

/* ========================= Get Attendance Calendar ========================= */

const getAttendanceCalendar = asyncHandler(
    async (req, res) => {
        const result =
            await adminAttendanceService.getAttendanceCalendar({
                start_date:
                    req.query.start_date,

                end_date:
                    req.query.end_date,

                employee_uuid:
                    req.query.employee_uuid || undefined,

                department:
                    req.query.department || undefined,
            });

        return ResponseHelper.success(
            res,
            "Attendance calendar fetched successfully.",
            result
        );
    }
);

/* ========================= Get Attendance Details ========================= */

const getAttendanceDetails = asyncHandler(
    async (req, res) => {
        const attendance =
            await adminAttendanceService.getAttendanceDetails(
                req.params.uuid
            );

        return ResponseHelper.success(
            res,
            "Attendance details fetched successfully.",
            attendance
        );
    }
);

/* ========================= Get Employee Attendance History ========================= */

const getEmployeeAttendanceHistory = asyncHandler(
    async (req, res) => {
        const result =
            await adminAttendanceService.getEmployeeAttendanceHistory(
                req.params.employee_uuid,
                {
                    page:
                        Number(req.query.page) || 1,

                    limit:
                        Number(req.query.limit) || 10,

                    start_date:
                        req.query.start_date || undefined,

                    end_date:
                        req.query.end_date || undefined,

                    status:
                        req.query.status || undefined,
                }
            );

        return ResponseHelper.success(
            res,
            "Employee attendance history fetched successfully.",
            result
        );
    }
);

/* ========================= Export Attendance Data ========================= */

const exportAttendance = asyncHandler(async (req, res) => {
    const result =
        await adminAttendanceService.exportAttendance({
            employee_uuid:
                req.query.employee_uuid || undefined,

            start_date:
                req.query.start_date,

            end_date:
                req.query.end_date,

            status:
                req.query.status || "ALL",

            search:
                req.query.search || "",

            department:
                req.query.department || undefined,
        });

    return ResponseHelper.success(
        res,
        "Attendance export data fetched successfully.",
        result
    );
});

/* ========================= Get Employees For Attendance Filter ========================= */

const getAttendanceEmployees = asyncHandler(
    async (req, res) => {
        const result =
            await adminAttendanceService.getAttendanceEmployees({
                search:
                    req.query.search || "",

                department:
                    req.query.department || undefined,
            });

        return ResponseHelper.success(
            res,
            "Attendance employees fetched successfully.",
            result
        );
    }
);

/* ========================= Exports ========================= */

module.exports = {
    getAttendances,
    getAttendanceStats,
    getAttendanceCalendar,
    getAttendanceDetails,
    getEmployeeAttendanceHistory,
    getAttendanceEmployees,
    exportAttendance,
};