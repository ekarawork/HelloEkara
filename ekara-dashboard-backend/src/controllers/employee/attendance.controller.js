
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    employeeAttendanceService,
} = require("../../services/index");

const {
    checkInEmployeeSchema,
    checkOutEmployeeSchema,
    getEmployeeAttendanceHistorySchema,
    exportEmployeeAttendanceSchema,
} = require("../../validations/employee/attendance.validation");

/* =========================================================
   EMPLOYEE - CHECK IN
========================================================= */
const checkInEmployee = asyncHandler(async (req, res) => {
    const { error } =
        checkInEmployeeSchema.validate(
            req.body || {},
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const attendance =
        await employeeAttendanceService.checkInEmployee(
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Checked in successfully.",
        attendance,
        201
    );
});

/* =========================================================
   EMPLOYEE - CHECK OUT
========================================================= */
const checkOutEmployee = asyncHandler(async (req, res) => {
    const { error } =
        checkOutEmployeeSchema.validate(
            req.body || {},
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const attendance =
        await employeeAttendanceService.checkOutEmployee(
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Checked out successfully.",
        attendance
    );
});

/* =========================================================
   EMPLOYEE - GET TODAY'S ATTENDANCE
========================================================= */
const getTodayEmployeeAttendance = asyncHandler(
    async (req, res) => {
        const attendance =
            await employeeAttendanceService
                .getTodayEmployeeAttendance(
                    req.user.id
                );

        return ResponseHelper.success(
            res,
            "Today's attendance fetched successfully.",
            attendance
        );
    }
);

/* =========================================================
   EMPLOYEE - GET ATTENDANCE HISTORY
========================================================= */
const getEmployeeAttendanceHistory = asyncHandler(
    async (req, res) => {
        const { error, value } =
            getEmployeeAttendanceHistorySchema.validate(
                req.query,
                {
                    abortEarly: true,
                    convert: true,
                }
            );

        if (error) {
            return ResponseHelper.error(
                res,
                error.details[0].message,
                null,
                422
            );
        }

        const attendanceHistory =
            await employeeAttendanceService
                .getEmployeeAttendanceHistory(
                    value,
                    req.user.id
                );

        return ResponseHelper.success(
            res,
            "Employee attendance history fetched successfully.",
            {
                rows: attendanceHistory.rows,
                count: attendanceHistory.count,
            }
        );
    }
);

/* =========================================================
   EMPLOYEE - EXPORT ATTENDANCE
========================================================= */

const exportEmployeeAttendance = asyncHandler(
    async (req, res) => {
        const { error, value } =
            exportEmployeeAttendanceSchema.validate(
                req.query,
                {
                    abortEarly: true,
                    convert: true,
                }
            );

        if (error) {
            return ResponseHelper.error(
                res,
                error.details[0].message,
                null,
                422
            );
        }

        const attendanceExport =
            await employeeAttendanceService
                .getEmployeeAttendanceExport(
                    value,
                    req.user.id
                );

        return ResponseHelper.success(
            res,
            "Employee attendance export data fetched successfully.",
            attendanceExport
        );
    }
);

module.exports = {
    checkInEmployee,
    checkOutEmployee,
    getTodayEmployeeAttendance,
    getEmployeeAttendanceHistory,
    exportEmployeeAttendance,
};
