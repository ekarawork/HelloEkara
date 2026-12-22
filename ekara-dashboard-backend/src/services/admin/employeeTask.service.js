
"use strict";

const {
    adminEmployeeTaskRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");

const logger = require("../../utils/winston.util");
const {
    sequelize,
} = require("../../database/models");

const employeeTaskOverdueNotificationService = require(
    "../employee/employeeTaskOverdueNotification.service"
);

/* ========================= Get Employee Tasks ========================= */

const getEmployeeTasks = async (query) => {
    try {
        const result =
            await adminEmployeeTaskRepository.getEmployeeTasks(
                query
            );

        return result;

    } catch (error) {
        logger.error(
            `Failed to get employee tasks: ${error.message}`
        );

        throw error;
    }
};

/* ========================= Get Employee Task Details ========================= */

const getEmployeeTask = async (uuid) => {
    try {
        const task =
            await adminEmployeeTaskRepository.getEmployeeTaskDetails(
                uuid
            );

        if (!task) {
            throw new ApiError(
                404,
                "Employee task not found."
            );
        }

        return task;

    } catch (error) {
        logger.error(
            `Failed to get employee task details: ${error.message}`
        );

        throw error;
    }
};

/* ========================= Get Overdue Reason Tasks ========================= */

const getOverdueReasonTasks = async (query) => {
    try {
        return await adminEmployeeTaskRepository.getOverdueReasonTasks(
            query
        );

    } catch (error) {
        logger.error(
            `Failed to get overdue reason tasks: ${error.message}`
        );

        throw error;
    }
};

/* ========================= Get Overdue Reason Task Details ========================= */

const getOverdueReasonTask = async (uuid) => {
    try {
        const task =
            await adminEmployeeTaskRepository.getEmployeeTaskDetails(
                uuid
            );

        if (!task) {
            throw new ApiError(
                404,
                "Employee task not found."
            );
        }

        if (!task.overdue_reason) {
            throw new ApiError(
                404,
                "Overdue reason not found for this task."
            );
        }

        return task;

    } catch (error) {
        logger.error(
            `Failed to get overdue reason task details: ${error.message}`
        );

        throw error;
    }
};

/* ========================= Review Overdue Reason ========================= */

const reviewOverdueReason = async (
    uuid,
    reviewStatus,
    adminRemark,
    adminUserId
) => {
    const transaction = await sequelize.transaction();

    try {
        if (!["VALID", "INVALID"].includes(reviewStatus)) {
            throw new ApiError(
                400,
                "Review status must be VALID or INVALID."
            );
        }

        if (
            adminRemark !== undefined &&
            adminRemark !== null &&
            (
                typeof adminRemark !== "string" ||
                adminRemark.trim().length > 5000
            )
        ) {
            throw new ApiError(
                400,
                "Admin remark cannot exceed 5000 characters."
            );
        }

        const task =
            await adminEmployeeTaskRepository.findTaskForOverdueReview(
                uuid,
                transaction
            );

        if (!task) {
            throw new ApiError(
                404,
                "Employee task not found."
            );
        }

        if (task.status !== "OVERDUE") {
            throw new ApiError(
                400,
                "Only overdue tasks can be reviewed."
            );
        }

        if (!task.overdue_reason) {
            throw new ApiError(
                400,
                "Employee has not submitted an overdue reason."
            );
        }

        if (task.overdue_review_status !== "PENDING") {
            throw new ApiError(
                400,
                "This overdue reason has already been reviewed."
            );
        }

        await adminEmployeeTaskRepository.updateOverdueReasonReview(
            task,
            {
                review_status: reviewStatus,
                admin_remark: adminRemark?.trim() || null,
                reviewed_by: adminUserId,
            },
            transaction
        );

        await transaction.commit();

        // Notify employee after successful database commit.
        try {
            if (reviewStatus === "VALID") {
                await employeeTaskOverdueNotificationService
                    .notifyEmployeeOverdueReasonValid(task.id);
            } else {
                await employeeTaskOverdueNotificationService
                    .notifyEmployeeOverdueReasonInvalid(task.id);
            }
        } catch (notificationError) {
            logger.error(
                `Overdue reason review notification failed: ${notificationError.message}`
            );
        }

        return await adminEmployeeTaskRepository.getEmployeeTaskDetails(
            uuid
        );

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(
            `Failed to review overdue reason: ${error.message}`
        );

        throw error;
    }
};

module.exports = {
    getEmployeeTasks,
    getEmployeeTask,

    getOverdueReasonTasks,
    getOverdueReasonTask,
    reviewOverdueReason,
};
