
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const welcomeService = require("../../services/common/welcome.service");

const {
    employee,
} = require("../../database/models");

/* =========================================================
   GET AUTHENTICATED EMPLOYEE ID
========================================================= */

const getAuthenticatedEmployeeId = async (req) => {
    const userId = req.user?.id;

    if (!userId) {
        return null;
    }

    const employeeRecord = await employee.findOne({
        where: {
            user_id: userId,
            status: "ACTIVE",
        },
        attributes: [
            "id",
            "user_id",
        ],
    });

    return employeeRecord?.id || null;
};

/* =========================================================
   GET WELCOME DATA
========================================================= */

const getWelcomeData = asyncHandler(
    async (req, res) => {
        const userId = req.user?.id;
        const role = req.user?.role;

        const clientId = req.client?.id || null;

        let employeeId = null;

        if (role === "EMPLOYEE") {
            employeeId =
                await getAuthenticatedEmployeeId(req);
        }

        const welcome =
            await welcomeService.getWelcomeData({
                userId,
                role,
                clientId,
                employeeId,
            });

        return ResponseHelper.success(
            res,
            "Welcome data fetched successfully.",
            welcome
        );
    }
);

/* =========================================================
   MARK WELCOME AS SHOWN
========================================================= */

const markWelcomeAsShown = asyncHandler(
    async (req, res) => {
        const userId = req.user?.id;
        const role = req.user?.role;

        const {
            welcomeType,
            periodKey,
        } = req.body;

        const result =
            await welcomeService.markWelcomeAsShown({
                userId,
                role,
                welcomeType,
                periodKey,
            });

        return ResponseHelper.success(
            res,
            result.alreadyShown
                ? "Welcome message was already recorded."
                : "Welcome message marked as shown successfully.",
            result
        );
    }
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getWelcomeData,
    markWelcomeAsShown,
};
