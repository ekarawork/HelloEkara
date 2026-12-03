
"use strict";

const express = require("express");

const router = express.Router();

const {
    dataEntrySettingsController,
} = require("../../../../controllers/index");

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");

/* =========================================================
   DATA ENTRY PROFILE
========================================================= */

/*
   GET /data-entry/settings/profile
*/

router.get(
    "/profile",
    authenticate,
    authorize("DATA_ENTRY"),
    dataEntrySettingsController.getDataEntryProfile
);

/*
   PUT /data-entry/settings/profile
*/

router.put(
    "/profile",
    authenticate,
    authorize("DATA_ENTRY"),
    dataEntrySettingsController.updateDataEntryProfile
);

/* =========================================================
   DATA ENTRY SECURITY
========================================================= */

/*
   PUT /data-entry/settings/change-password
*/

router.put(
    "/change-password",
    authenticate,
    authorize("DATA_ENTRY"),
    dataEntrySettingsController.changeDataEntryPassword
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = router;
