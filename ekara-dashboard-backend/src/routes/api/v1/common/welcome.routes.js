"use strict";

const express = require("express");

const router = express.Router();

const welcomeController = require(
    "../../../../controllers/common/welcome.controller"
);

const clientPortalAuthenticate = require(
    "../../../../middleware/clientPortalAuthenticate"
);

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");

/* =========================================================
   CLIENT WELCOME
========================================================= */

/*
   GET /client/welcome

   Returns:
   - First login welcome message
   - Monthly performance welcome message
*/

router.get(
    "/client",
    clientPortalAuthenticate,
    welcomeController.getWelcomeData
);

router.post(
    "/client/mark-shown",
    clientPortalAuthenticate,
    welcomeController.markWelcomeAsShown
);

/* =========================================================
   EMPLOYEE WELCOME
========================================================= */

/*
   GET /employee/welcome

   Returns:
   - First login welcome message
   - Monthly task performance welcome message
*/

router.get(
    "/employee",
    authenticate,
    authorize("EMPLOYEE"),
    welcomeController.getWelcomeData
);

router.post(
    "/employee/mark-shown",
    authenticate,
    authorize("EMPLOYEE"),
    welcomeController.markWelcomeAsShown
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = router;