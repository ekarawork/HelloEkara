
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    adminEmployeeTaskService,
} = require("../../services/index");

/* ========================= Get Employee Tasks ========================= */

const getEmployeeTasks = asyncHandler(async (req, res) => {
    const tasks =
        await adminEmployeeTaskService.getEmployeeTasks({
            page:
                Number(req.query.page) || 1,

            limit:
                Number(req.query.limit) || 10,

            search:
                req.query.search || "",

            employee_id:
                req.query.employee_id,

            status:
                req.query.status,

            priority:
                req.query.priority,

            category:
                req.query.category,

            start_date:
                req.query.start_date,

            end_date:
                req.query.end_date,

            due_start_date:
                req.query.due_start_date,

            due_end_date:
                req.query.due_end_date,
        });

    return ResponseHelper.success(
        res,
        "Employee tasks fetched successfully.",
        tasks
    );
});

/* ========================= Get Employee Task Details ========================= */

const getEmployeeTask = asyncHandler(async (req, res) => {
    const task =
        await adminEmployeeTaskService.getEmployeeTask(
            req.params.uuid
        );

    return ResponseHelper.success(
        res,
        "Employee task fetched successfully.",
        task
    );
});

/* ========================= Get Overdue Reason Tasks ========================= */

const getOverdueReasonTasks = asyncHandler(async (req, res) => {
    const tasks =
        await adminEmployeeTaskService.getOverdueReasonTasks({
            page: Number(req.query.page) || 1,
            limit: Number(req.query.limit) || 10,
            search: req.query.search || "",
            employee_id: req.query.employee_id,
            review_status: req.query.review_status,
        });

    return ResponseHelper.success(
        res,
        "Overdue reason tasks fetched successfully.",
        tasks
    );
});

/* ========================= Get Overdue Reason Task Details ========================= */

const getOverdueReasonTask = asyncHandler(async (req, res) => {
    const task =
        await adminEmployeeTaskService.getOverdueReasonTask(
            req.params.uuid
        );

    return ResponseHelper.success(
        res,
        "Overdue reason task details fetched successfully.",
        task
    );
});

/* ========================= Review Overdue Reason ========================= */

const reviewOverdueReason = asyncHandler(async (req, res) => {
    const task =
        await adminEmployeeTaskService.reviewOverdueReason(
            req.params.uuid,
            req.body?.review_status,
            req.body?.admin_remark,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Overdue reason reviewed successfully.",
        task
    );
});

/* ========================= Exports ========================= */

module.exports = {
    getEmployeeTasks,
    getEmployeeTask,

    getOverdueReasonTasks,
    getOverdueReasonTask,
    reviewOverdueReason,
};
