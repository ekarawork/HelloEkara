
"use strict";

const express = require("express");

const router = express.Router();

const {
    adminTeamController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");

/* ========================= Create Team ========================= */

router.post(
    "/create",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.createTeam
);

/* ========================= Get Teams ========================= */

router.get(
    "/list",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.getTeams
);

/* ========================= Get Trash Teams ========================= */

router.get(
    "/trash",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.getTrashTeams
);

/* ========================= Get Team Details ========================= */

router.get(
    "/list/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.getTeam
);

/* ========================= Update Team ========================= */

router.patch(
    "/update/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.updateTeam
);

/* ========================= Update Team Status ========================= */

router.patch(
    "/status/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.updateTeamStatus
);

/* ========================= Restore Team ========================= */

router.patch(
    "/restore/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.restoreTeam
);

/* ========================= Permanently Delete Team ========================= */

router.delete(
    "/permanent-delete/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.forceDeleteTeam
);

/* ========================= Add Team Members ========================= */

router.post(
    "/:uuid/members",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.addTeamMembers
);

/* ========================= Get Team Members ========================= */

router.get(
    "/:uuid/members",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.getTeamMembers
);

/* ========================= Remove Team Member ========================= */

router.delete(
    "/:uuid/members/:employeeId",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.removeTeamMember
);

/* ========================= Replace Team Members ========================= */

router.put(
    "/:uuid/members",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.replaceTeamMembers
);

/* ========================= Get Employee Teams ========================= */

router.get(
    "/employee/:employeeUuid/teams",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.getEmployeeTeams
);

/* ========================= Delete Team (Move to Trash) ========================= */

router.delete(
    "/delete/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminTeamController.deleteTeam
);

module.exports = router;
