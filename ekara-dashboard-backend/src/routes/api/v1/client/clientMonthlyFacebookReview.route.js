
"use strict";

const express = require("express");

const router = express.Router();

const {
    clientMonthlyFacebookReviewController,
} = require("../../../../controllers/index");

const clientPortalAuthenticate =
    require("../../../../middleware/clientPortalAuthenticate");

/* =========================================================
   MONTHLY FACEBOOK REVIEW STATUS
========================================================= */

router.get(
    "/status",
    clientPortalAuthenticate,
    clientMonthlyFacebookReviewController.getMonthlyFacebookReviewStatus
);

/* =========================================================
   SUBMIT MONTHLY FACEBOOK REVIEW
========================================================= */

router.post(
    "/submit",
    clientPortalAuthenticate,
    clientMonthlyFacebookReviewController.submitMonthlyFacebookReview
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = router;
