
"use strict";

const {
    employeeTaskRepository,
} = require("../../repositories/index");

const {
    sequelize,
    task_assignment: TaskAssignmentModel,
} = require("../../database/models");

const {
    recalculateTaskSummary,
} = require("./task.service");

const logger = require("../../utils/winston.util");

/* =========================================================
   PROCESS OVERDUE EMPLOYEE TASK ASSIGNMENTS
========================================================= */

/**
 * Automatically mark incomplete employee assignments
 * as OVERDUE when their parent task due date has passed.
 *
 * Rules:
 * 1. Only TODO, IN_PROGRESS and IN_REVIEW assignments.
 * 2. COMPLETED assignments are never modified.
 * 3. Each employee assignment is processed individually.
 * 4. Parent task summary is recalculated after updates.
 */
const processOverdueEmployeeTasks = async () => {
    const currentDate = new Date();

    let processedCount = 0;
    let failedCount = 0;

    try {
        const overdueAssignments =
            await employeeTaskRepository.getOverdueAssignments(
                currentDate
            );

        if (!overdueAssignments.length) {
            return {
                processed: 0,
                failed: 0,
            };
        }

        logger.info(
            `Employee task overdue processor found ${overdueAssignments.length} overdue assignment(s).`
        );

        /*
         * Collect unique parent task IDs.
         */
        const taskIds = [
            ...new Set(
                overdueAssignments.map(
                    (assignment) => Number(assignment.task_id)
                )
            ),
        ];

        /*
         * Process each parent task in its own transaction.
         */
        for (const taskId of taskIds) {
            const transaction =
                await sequelize.transaction();

            try {
                /*
                 * Lock parent task first.
                 */
                const assignments =
                    await TaskAssignmentModel.findAll({
                        where: {
                            task_id: taskId,
                            status: [
                                "TODO",
                                "IN_PROGRESS",
                                "IN_REVIEW",
                            ],
                        },
                        transaction,
                        lock: transaction.LOCK.UPDATE,
                    });

                if (!assignments.length) {
                    await transaction.commit();
                    continue;
                }

                /*
                 * Mark incomplete assignments as OVERDUE.
                 */
                const assignmentIds = assignments.map(
                    (assignment) => assignment.id
                );

                await TaskAssignmentModel.update(
                    {
                        status: "OVERDUE",
                    },
                    {
                        where: {
                            id: assignmentIds,
                            status: [
                                "TODO",
                                "IN_PROGRESS",
                                "IN_REVIEW",
                            ],
                        },
                        transaction,
                    }
                );

                /*
                 * Recalculate parent task status and progress.
                 */
                await recalculateTaskSummary(
                    taskId,
                    transaction
                );

                await transaction.commit();

                processedCount += assignments.length;

                logger.info(
                    `Employee task assignments marked OVERDUE. Task ID: ${taskId}, Assignments: ${assignments.length}`
                );

            } catch (error) {
                if (!transaction.finished) {
                    await transaction.rollback();
                }

                failedCount++;

                logger.error(
                    `Failed to process overdue employee assignments. Task ID: ${taskId}`,
                    error
                );
            }
        }

        logger.info(
            `Employee task overdue processing completed. Processed: ${processedCount}, Failed: ${failedCount}`
        );

        return {
            processed: processedCount,
            failed: failedCount,
        };

    } catch (error) {
        logger.error(
            "Employee task overdue processor failed.",
            error
        );

        return {
            processed: processedCount,
            failed: failedCount + 1,
        };
    }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    processOverdueEmployeeTasks,
};
