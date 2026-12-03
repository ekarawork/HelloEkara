
"use strict";

const express = require("express");
const router = express.Router();

const {
    dataEntryDashboardController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");

/* ========================= Data Entry Dashboard ========================= */

// Get Data Entry dashboard data
router.get(
    "/",
    authenticate,
    authorize("DATA_ENTRY"),
    dataEntryDashboardController.getDashboard
);

/* ========================= Export ========================= */

module.exports = router;
