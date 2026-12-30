
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    employeeLeaveService,
} = require("../../services/index");

const {
    createEmployeeLeaveSchema,
    getEmployeeLeaveByUuidSchema,
    cancelEmployeeLeaveSchema,
    getEmployeeLeavesSchema,
    getAllEmployeeLeavesSchema,
    getAdminEmployeeLeaveSchema,
    approveEmployeeLeaveSchema,
    rejectEmployeeLeaveSchema,
} = require("../../validations/employee/employeeLeave.validation");

/* =========================================================
   VALIDATE UUID PARAMETER
========================================================= */

const validateUuid = (uuid, schema) => {
    return schema.validate(
        { uuid },
        {
            abortEarly: true,
            convert: true,
        }
    );
};

/* =========================================================
   EMPLOYEE - CREATE LEAVE REQUEST
========================================================= */

const createEmployeeLeave = asyncHandler(async (req, res) => {
    const { error, value } =
        createEmployeeLeaveSchema.validate(
            req.body,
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

    // Single attachment uploaded through middleware
    // Do not accept attachment path directly from request body.
    const attachment = req.file
        ? req.file.path
        : null;

    const employeeLeave =
        await employeeLeaveService.createEmployeeLeave(
            {
                ...value,
                attachment,
            },
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Leave request submitted successfully. Awaiting admin approval.",
        employeeLeave,
        201
    );
});

/* =========================================================
   EMPLOYEE - GET MY LEAVES
========================================================= */
const getEmployeeLeaves = asyncHandler(async (req, res) => {
    const { error, value } =
        getEmployeeLeavesSchema.validate(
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

    const employeeLeaves =
        await employeeLeaveService.getEmployeeLeaves(
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Employee leave requests fetched successfully.",
        {
            rows: employeeLeaves.rows,
            pagination: employeeLeaves.pagination,
        }
    );
});


/* =========================================================
   EMPLOYEE - GET MY LEAVE DETAILS
========================================================= */

const getEmployeeLeave = asyncHandler(async (req, res) => {
    const { error, value } = validateUuid(
        req.params.uuid,
        getEmployeeLeaveByUuidSchema
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const employeeLeave =
        await employeeLeaveService.getEmployeeLeave(
            value.uuid,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Employee leave request fetched successfully.",
        employeeLeave
    );
});

/* =========================================================
   EMPLOYEE - CANCEL LEAVE REQUEST
========================================================= */

const cancelEmployeeLeave = asyncHandler(async (req, res) => {
    const { error, value } = validateUuid(
        req.params.uuid,
        cancelEmployeeLeaveSchema
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const employeeLeave =
        await employeeLeaveService.cancelEmployeeLeave(
            value.uuid,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Leave request cancelled successfully.",
        employeeLeave
    );
});

/* =========================================================
   ADMIN - GET ALL EMPLOYEE LEAVES
========================================================= */

const getAllEmployeeLeaves = asyncHandler(async (req, res) => {
    const { error, value } =
        getAllEmployeeLeavesSchema.validate(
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

    const employeeLeaves =
        await employeeLeaveService.getAllEmployeeLeaves(
            value
        );

    return ResponseHelper.success(
        res,
        "All employee leave requests fetched successfully.",
        {
            rows: employeeLeaves,
        }
    );
});

/* =========================================================
   ADMIN - GET EMPLOYEE LEAVE STATISTICS
========================================================= */

const getEmployeeLeaveStats = asyncHandler(async (req, res) => {
    const stats =
        await employeeLeaveService.getEmployeeLeaveStats();

    return ResponseHelper.success(
        res,
        "Employee leave statistics fetched successfully.",
        stats
    );
});

/* =========================================================
   ADMIN - GET EMPLOYEE LEAVE DETAILS
========================================================= */

const getAdminEmployeeLeave = asyncHandler(async (req, res) => {
    const { error, value } = validateUuid(
        req.params.uuid,
        getAdminEmployeeLeaveSchema
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const employeeLeave =
        await employeeLeaveService.getAdminEmployeeLeave(
            value.uuid
        );

    return ResponseHelper.success(
        res,
        "Employee leave details fetched successfully.",
        employeeLeave
    );
});

/* =========================================================
   ADMIN - APPROVE EMPLOYEE LEAVE
========================================================= */

const approveEmployeeLeave = asyncHandler(async (req, res) => {
    const { error, value } =
        approveEmployeeLeaveSchema.validate(
            req.body,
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

    const employeeLeave =
        await employeeLeaveService.approveEmployeeLeave(
            req.params.uuid,
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Employee leave request approved successfully.",
        employeeLeave
    );
});

/* =========================================================
   ADMIN - REJECT EMPLOYEE LEAVE
========================================================= */

const rejectEmployeeLeave = asyncHandler(async (req, res) => {
    const { error, value } =
        rejectEmployeeLeaveSchema.validate(
            req.body,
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

    const employeeLeave =
        await employeeLeaveService.rejectEmployeeLeave(
            req.params.uuid,
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Employee leave request rejected successfully.",
        employeeLeave
    );
});

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    // Employee
    createEmployeeLeave,
    getEmployeeLeaves,
    getEmployeeLeave,
    cancelEmployeeLeave,

    // Admin
    getAllEmployeeLeaves,
    getEmployeeLeaveStats,
    getAdminEmployeeLeave,
    approveEmployeeLeave,
    rejectEmployeeLeave,
};
