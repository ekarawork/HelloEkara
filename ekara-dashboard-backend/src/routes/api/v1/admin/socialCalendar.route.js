
"use strict";

const express = require("express");

const router = express.Router();

const {
    adminSocialCalendarController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");

// Social Calendar Media Upload Middleware
const {
    upload,
    validateSocialCalendarFileSizes,
} = require("../../../../middleware/socialCalendarUpload.middleware");

/* ========================= Create ========================= */

router.post(
    "/create",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),

    upload.fields([
        {
            name: "thumbnail",
            maxCount: 1,
        },
        {
            name: "video",
            maxCount: 1,
        },
        {
            name: "images",
            maxCount: 20,
        },
    ]),

    validateSocialCalendarFileSizes,

    adminSocialCalendarController.createSocialCalendarPost
);

/* ========================= List ========================= */

router.get(
    "/list",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarController.getSocialCalendarPosts
);

/* ========================= Get By UUID ========================= */

router.get(
    "/list/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarController.getSocialCalendarPost
);

/* ========================= Update ========================= */

router.patch(
    "/update/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),

    upload.fields([
        {
            name: "thumbnail",
            maxCount: 1,
        },
        {
            name: "video",
            maxCount: 1,
        },
        {
            name: "images",
            maxCount: 20,
        },
    ]),

    validateSocialCalendarFileSizes,

    adminSocialCalendarController.updateSocialCalendarPost
);

/* ========================= Schedule ========================= */

router.patch(
    "/schedule/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarController.scheduleSocialCalendarPost
);

/* ========================= Delete ========================= */

router.delete(
    "/delete/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarController.deleteSocialCalendarPost
);

/* ========================= Publish ========================= */

router.patch(
    "/publish/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarController.publishSocialCalendarPost
);

/* ========================= Client Social Accounts ========================= */

router.get(
    "/client-social-accounts",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN"),
    adminSocialCalendarController.getClientSocialAccounts
);

module.exports = router;
