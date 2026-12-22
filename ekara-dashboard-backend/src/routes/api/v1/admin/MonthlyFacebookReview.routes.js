
"use strict";

const express = require("express");

const router = express.Router();

const {
    adminMonthlyFacebookReviewController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");

/* ========================= Get Monthly Facebook Review Statistics ========================= */

router.get(
    "/stats",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminMonthlyFacebookReviewController.getMonthlyFacebookReviewStats
);

/* ========================= Get Monthly Facebook Reviews List ========================= */

router.get(
    "/list",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminMonthlyFacebookReviewController.getMonthlyFacebookReviews
);

/* ========================= Get Monthly Facebook Review Details ========================= */

router.get(
    "/list/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminMonthlyFacebookReviewController.getMonthlyFacebookReviewDetails
);

/* ========================= Export Monthly Facebook Reviews ========================= */

router.get(
    "/export",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminMonthlyFacebookReviewController.exportMonthlyFacebookReviews
);

/* ========================= Exports ========================= */

module.exports = router;
