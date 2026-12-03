
"use strict";

const ResponseHelper = require("../../helpers/response.helper");
const asyncHandler = require("../../middleware/asyncHandler");

const {
    dataEntrySettingsService,
} = require("../../services/index");

const {
    updateDataEntryProfileSchema,
    changeDataEntryPasswordSchema,
} = require("../../validations/dataEntry/settings.validation");

/* =========================================================
   GET DATA ENTRY PROFILE
========================================================= */

const getDataEntryProfile = asyncHandler(
    async (req, res) => {

        const result =
            await dataEntrySettingsService.getDataEntryProfile(
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Data Entry profile fetched successfully.",
            result,
            200
        );
    }
);

/* =========================================================
   UPDATE DATA ENTRY PROFILE
========================================================= */

const updateDataEntryProfile = asyncHandler(
    async (req, res) => {

        const {
            error,
            value,
        } = updateDataEntryProfileSchema.validate(
            req.body,
            {
                abortEarly: true,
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

        const result =
            await dataEntrySettingsService.updateDataEntryProfile(
                req.user.id,
                value
            );

        return ResponseHelper.success(
            res,
            "Data Entry profile updated successfully.",
            result,
            200
        );
    }
);

/* =========================================================
   CHANGE DATA ENTRY PASSWORD
========================================================= */

const changeDataEntryPassword = asyncHandler(
    async (req, res) => {

        const {
            error,
            value,
        } = changeDataEntryPasswordSchema.validate(
            req.body,
            {
                abortEarly: true,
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

        const result =
            await dataEntrySettingsService.changeDataEntryPassword(
                req.user.id,
                value
            );

        return ResponseHelper.success(
            res,
            "Password updated successfully.",
            result,
            200
        );
    }
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getDataEntryProfile,
    updateDataEntryProfile,
    changeDataEntryPassword,
};
