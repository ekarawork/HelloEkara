
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    adminSocialCalendarLiveService,
} = require("../../services/index");

const {
    createSocialCalendarLiveSchema,
    updateSocialCalendarLiveSchema,
    getSocialCalendarLiveListSchema,
    updateSocialCalendarLiveStatusSchema,
} = require("../../validations/admin/socialCalendarLive.validation");

/* =========================================================
   CREATE SOCIAL CALENDAR LIVE
========================================================= */

const createSocialCalendarLive = asyncHandler(async (req, res) => {
    const { error, value } =
        createSocialCalendarLiveSchema.validate(
            req.body,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const socialCalendarLive =
        await adminSocialCalendarLiveService.createSocialCalendarLive(
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Social calendar live created successfully.",
        socialCalendarLive,
        201
    );
});

/* =========================================================
   GET SOCIAL CALENDAR LIVES
========================================================= */

const getSocialCalendarLives = asyncHandler(async (req, res) => {
    const { error, value } =
        getSocialCalendarLiveListSchema.validate(
            req.query,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const socialCalendarLives =
        await adminSocialCalendarLiveService.getSocialCalendarLives(
            value
        );

    return ResponseHelper.success(
        res,
        "Social calendar lives fetched successfully.",
        {
            rows: socialCalendarLives,
        }
    );
});

/* =========================================================
   GET SOCIAL CALENDAR LIVE DETAILS
========================================================= */

const getSocialCalendarLive = asyncHandler(async (req, res) => {
    const socialCalendarLive =
        await adminSocialCalendarLiveService.getSocialCalendarLive(
            req.params.uuid
        );

    return ResponseHelper.success(
        res,
        "Social calendar live fetched successfully.",
        socialCalendarLive
    );
});

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE
========================================================= */

const updateSocialCalendarLive = asyncHandler(async (req, res) => {
    const { error, value } =
        updateSocialCalendarLiveSchema.validate(
            req.body,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const socialCalendarLive =
        await adminSocialCalendarLiveService.updateSocialCalendarLive(
            req.params.uuid,
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Social calendar live updated successfully.",
        socialCalendarLive
    );
});

/* =========================================================
   UPDATE SOCIAL CALENDAR LIVE STATUS
========================================================= */

const updateSocialCalendarLiveStatus = asyncHandler(async (req, res) => {
    const { error, value } =
        updateSocialCalendarLiveStatusSchema.validate(
            req.body,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const socialCalendarLive =
        await adminSocialCalendarLiveService.updateSocialCalendarLiveStatus(
            req.params.uuid,
            value.status,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Social calendar live status updated successfully.",
        socialCalendarLive
    );
});

/* =========================================================
   MARK SOCIAL CALENDAR LIVE AS OVERDUE
========================================================= */

const markSocialCalendarLiveAsOverdue = asyncHandler(async (req, res) => {
    const socialCalendarLive =
        await adminSocialCalendarLiveService.markSocialCalendarLiveAsOverdue(
            req.params.uuid,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Social calendar live marked as overdue successfully.",
        socialCalendarLive
    );
});

/* =========================================================
   DELETE SOCIAL CALENDAR LIVE
========================================================= */

const deleteSocialCalendarLive = asyncHandler(async (req, res) => {
    await adminSocialCalendarLiveService.deleteSocialCalendarLive(
        req.params.uuid
    );

    return ResponseHelper.success(
        res,
        "Social calendar live permanently deleted."
    );
});

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    createSocialCalendarLive,
    getSocialCalendarLives,
    getSocialCalendarLive,
    updateSocialCalendarLive,
    updateSocialCalendarLiveStatus,
    markSocialCalendarLiveAsOverdue,
    deleteSocialCalendarLive,
};
