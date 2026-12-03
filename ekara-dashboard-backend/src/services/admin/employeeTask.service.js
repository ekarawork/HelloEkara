
"use strict";

const {
    adminEmployeeTaskRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");

const logger = require("../../utils/winston.util");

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

/* ========================= Exports ========================= */

module.exports = {
    getEmployeeTasks,
    getEmployeeTask,
};
