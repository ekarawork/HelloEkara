
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    employeeMyTaskService,
} = require("../../services/index");

const {
    createEmployeeTaskSchema,
    updateEmployeeTaskSchema,
    employeeTaskStatusSchema,
    completeEmployeeTaskSchema,
    monthlyTaskProgressSchema,
    employeeTaskListSchema,
} = require("../../validations/employee/employeeTask.validation");

/* ========================= Create Employee Task ========================= */

const createEmployeeTask = asyncHandler(async (req, res) => {
    const { error, value } =
        createEmployeeTaskSchema.validate(req.body, {
            abortEarly: true,
            convert: true,
        });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const task =
        await employeeMyTaskService.createEmployeeTask(
            value,
            req.user.employee_id,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Task created successfully.",
        task,
        201
    );
});

/* ========================= Get Employee Tasks ========================= */

const getEmployeeTasks = asyncHandler(async (req, res) => {
    const { error, value } =
        employeeTaskListSchema.validate(req.query, {
            abortEarly: true,
            convert: true,
        });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const tasks =
        await employeeMyTaskService.getEmployeeTasks(
            value,
            req.user.employee_id,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Tasks fetched successfully.",
        tasks
    );
});

/* ========================= Get Employee Task Details ========================= */

const getEmployeeTask = asyncHandler(async (req, res) => {
    const task =
        await employeeMyTaskService.getEmployeeTask(
            req.params.uuid,
            req.user.employee_id,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Task fetched successfully.",
        task
    );
});

/* ========================= Update Employee Task ========================= */

const updateEmployeeTask = asyncHandler(async (req, res) => {
    const { error, value } =
        updateEmployeeTaskSchema.validate(req.body, {
            abortEarly: true,
            convert: true,
        });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const task =
        await employeeMyTaskService.updateEmployeeTask(
            req.params.uuid,
            value,
            req.user.employee_id,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Task updated successfully.",
        task
    );
});

/* ========================= Update Employee Task Status ========================= */

const updateEmployeeTaskStatus = asyncHandler(
    async (req, res) => {
        const { error, value } =
            employeeTaskStatusSchema.validate(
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

        const task =
            await employeeMyTaskService.updateEmployeeTaskStatus(
                req.params.uuid,
                value.status,
                req.user.employee_id,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Task status updated successfully.",
            task
        );
    }
);

/* ========================= Complete Employee Task ========================= */

const completeEmployeeTask = asyncHandler(
    async (req, res) => {
        const { error, value } =
            completeEmployeeTaskSchema.validate(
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

        const task =
    await employeeMyTaskService.completeEmployeeTask(
        req.params.uuid,
        req.user.employee_id,
        req.user.id
    );

        return ResponseHelper.success(
            res,
            "Task completed successfully.",
            task
        );
    }
);

/* ========================= Submit Overdue Reason ========================= */

const submitOverdueReason = asyncHandler(
    async (req, res) => {
        const task =
            await employeeMyTaskService.submitOverdueReason(
                req.params.uuid,
                req.body?.reason,
                req.user.employee_id,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Overdue reason submitted successfully. Waiting for admin review.",
            task
        );
    }
);
/* ========================= Get Overdue Employee Tasks ========================= */

const getOverdueEmployeeTasks = asyncHandler(
    async (req, res) => {
        const tasks =
            await employeeMyTaskService.getOverdueEmployeeTasks(
                req.user.employee_id,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Overdue tasks fetched successfully.",
            tasks
        );
    }
);

/* ========================= Soft Delete Employee Task ========================= */

const deleteEmployeeTask = asyncHandler(async (req, res) => {
    await employeeMyTaskService.deleteEmployeeTask(
        req.params.uuid,
        req.user.employee_id,
        req.user.id
    );

    return ResponseHelper.success(
        res,
        "Task deleted successfully."
    );
});

/* ========================= Restore Employee Task ========================= */

const restoreEmployeeTask = asyncHandler(async (req, res) => {
    const task =
        await employeeMyTaskService.restoreEmployeeTask(
            req.params.uuid,
            req.user.employee_id,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Task restored successfully.",
        task
    );
});

/* ========================= Force Delete Employee Task ========================= */

const forceDeleteEmployeeTask = asyncHandler(
    async (req, res) => {
        const result =
            await employeeMyTaskService.forceDeleteEmployeeTask(
                req.params.uuid,
                req.user.employee_id,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Task permanently deleted.",
            result
        );
    }
);

/* ========================= Get Employee Trash Tasks ========================= */

/* ========================= Get Employee Trash Tasks ========================= */

const getEmployeeTrashTasks = asyncHandler(
    async (req, res) => {
        const { error, value } =
            employeeTaskListSchema.validate(req.query, {
                abortEarly: true,
                convert: true,
            });

        if (error) {
            return ResponseHelper.error(
                res,
                error.details[0].message,
                null,
                422
            );
        }

        const result =
            await employeeMyTaskService.getTrashEmployeeTasks(
                value,
                req.user.employee_id,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Trash tasks fetched successfully.",
            result
        );
    }
);

/* ========================= Refresh Employee Tasks ========================= */

const refreshEmployeeTasks = asyncHandler(
    async (req, res) => {
        const tasks =
            await employeeMyTaskService.getEmployeeTasks(
                {
                    page: 1,
                    limit: 100,
                },
                req.user.employee_id,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Tasks refreshed successfully.",
            tasks
        );
    }
);

/* ========================= Get Monthly Task Progress ========================= */

const getMonthlyTaskProgress = asyncHandler(
    async (req, res) => {
        const { error, value } =
            monthlyTaskProgressSchema.validate(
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

        const report =
            await employeeMyTaskService.getMonthlyTaskProgress(
                value,
                req.user.employee_id,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Monthly task progress fetched successfully.",
            report
        );
    }
);

/* ========================= Exports ========================= */

module.exports = {
    createEmployeeTask,
    getEmployeeTasks,
    getEmployeeTask,
    updateEmployeeTask,
    updateEmployeeTaskStatus,
    completeEmployeeTask,
    submitOverdueReason,
    getOverdueEmployeeTasks,
    deleteEmployeeTask,
    restoreEmployeeTask,
    forceDeleteEmployeeTask,
    getEmployeeTrashTasks,
    refreshEmployeeTasks,
    getMonthlyTaskProgress,
};
