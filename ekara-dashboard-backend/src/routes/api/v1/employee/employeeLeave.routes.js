
"use strict";

const express = require("express");

const router = express.Router();

const {
    employeeLeaveController,
} = require("../../../../controllers/index");

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");

const upload =
    require("../../../../middleware/uploadImage.middleware");

const uploadFolder =
    require("../../../../middleware/uploadFolder");

/* =========================================================
   EMPLOYEE - CREATE LEAVE REQUEST
========================================================= */

router.post(
    "/",
    authenticate,
    authorize("EMPLOYEE"),
    uploadFolder("employee-leaves"),
    upload.single("attachment"),
    employeeLeaveController.createEmployeeLeave
);

/* =========================================================
   EMPLOYEE - GET MY LEAVE REQUESTS
========================================================= */

router.get(
    "/",
    authenticate,
    authorize("EMPLOYEE"),
    employeeLeaveController.getEmployeeLeaves
);

/* =========================================================
   ADMIN - GET ALL EMPLOYEE LEAVES
========================================================= */

router.get(
    "/admin",
    authenticate,
    authorize("ADMIN", "SUPER_ADMIN"),
    employeeLeaveController.getAllEmployeeLeaves
);

/* =========================================================
   ADMIN - GET EMPLOYEE LEAVE STATISTICS
========================================================= */

router.get(
    "/admin/stats",
    authenticate,
    authorize("ADMIN", "SUPER_ADMIN"),
    employeeLeaveController.getEmployeeLeaveStats
);

/* =========================================================
   ADMIN - GET EMPLOYEE LEAVE DETAILS
========================================================= */

router.get(
    "/admin/:uuid",
    authenticate,
    authorize("ADMIN", "SUPER_ADMIN"),
    employeeLeaveController.getAdminEmployeeLeave
);

/* =========================================================
   ADMIN - APPROVE EMPLOYEE LEAVE
========================================================= */

router.patch(
    "/admin/:uuid/approve",
    authenticate,
    authorize("ADMIN", "SUPER_ADMIN"),
    employeeLeaveController.approveEmployeeLeave
);

/* =========================================================
   ADMIN - REJECT EMPLOYEE LEAVE
========================================================= */

router.patch(
    "/admin/:uuid/reject",
    authenticate,
    authorize("ADMIN", "SUPER_ADMIN"),
    employeeLeaveController.rejectEmployeeLeave
);

/* =========================================================
   EMPLOYEE - GET MY LEAVE DETAILS
========================================================= */

router.get(
    "/:uuid",
    authenticate,
    authorize("EMPLOYEE"),
    employeeLeaveController.getEmployeeLeave
);

/* =========================================================
   EMPLOYEE - CANCEL LEAVE REQUEST
========================================================= */

router.patch(
    "/:uuid/cancel",
    authenticate,
    authorize("EMPLOYEE"),
    employeeLeaveController.cancelEmployeeLeave
);

/* =========================================================
   EXPORT
========================================================= */

module.exports = router;
