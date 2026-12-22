
"use strict";

const express = require("express");

const router = express.Router();

const {
    employeeMyTaskController,
} = require("../../../../controllers/index");

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");

/* =========================================================
   EMPLOYEE TASKS
========================================================= */

/*
   POST /employee/tasks
   Create personal task
*/

router.post(
    "/",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.createEmployeeTask
);

/*
   GET /employee/tasks
   Get personal tasks
*/

router.get(
    "/",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.getEmployeeTasks
);

/*
   GET /employee/tasks/refresh
   Refresh tasks and update overdue status
*/

router.get(
    "/refresh",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.refreshEmployeeTasks
);

/*
   GET /employee/tasks/overdue
   Get overdue tasks
*/

router.get(
    "/overdue",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.getOverdueEmployeeTasks
);

/*
   GET /employee/tasks/trash
   Get deleted tasks
*/

router.get(
    "/trash",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.getEmployeeTrashTasks
);

/*
   GET /employee/tasks/monthly-progress
   Get monthly progress report
*/

router.get(
    "/monthly-progress",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.getMonthlyTaskProgress
);

/*
   GET /employee/tasks/:uuid
   Get single task details
*/

router.get(
    "/:uuid",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.getEmployeeTask
);

/* =========================================================
   EMPLOYEE TASK UPDATE
========================================================= */

/*
   PUT /employee/tasks/:uuid
   Update personal task
*/

router.put(
    "/:uuid",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.updateEmployeeTask
);

/* =========================================================
   EMPLOYEE TASK STATUS
========================================================= */

/*
   PATCH /employee/tasks/:uuid/status
   Update task status
*/

router.patch(
    "/:uuid/status",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.updateEmployeeTaskStatus
);

/*
   PATCH /employee/tasks/:uuid/complete
   Mark task as completed
*/

router.patch(
    "/:uuid/complete",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.completeEmployeeTask
);

/* =========================================================
   EMPLOYEE TASK DELETE / RESTORE
========================================================= */

/*
   DELETE /employee/tasks/:uuid
   Soft delete task
*/

router.delete(
    "/:uuid",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.deleteEmployeeTask
);

/*
   PATCH /employee/tasks/:uuid/restore
   Restore deleted task
*/

router.patch(
    "/:uuid/restore",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.restoreEmployeeTask
);

/*
   DELETE /employee/tasks/:uuid/force
   Permanently delete task
*/

router.delete(
    "/:uuid/force",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.forceDeleteEmployeeTask
);

/*
   POST /employee/tasks/:uuid/overdue-reason
   Submit reason for overdue task
*/

router.post(
    "/:uuid/overdue-reason",
    authenticate,
    authorize("EMPLOYEE"),
    employeeMyTaskController.submitOverdueReason
);

module.exports = router;
