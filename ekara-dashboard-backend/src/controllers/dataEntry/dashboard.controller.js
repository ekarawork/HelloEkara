
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    dataEntryDashboardService,
} = require("../../services/index");

/* ========================= Data Entry Dashboard ========================= */

// Get Data Entry dashboard
const getDashboard = asyncHandler(async (req, res) => {
    const dashboard =
        await dataEntryDashboardService.getDashboard(
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Data Entry dashboard fetched successfully.",
        dashboard
    );
});

/* ========================= Exports ========================= */

module.exports = {
    getDashboard,
};
