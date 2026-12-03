
"use strict";

const jwt = require("jsonwebtoken");
const asyncHandler = require("./asyncHandler");
const ApiError = require("../utils/ApiError");

const {
    user: User,
    employee: Employee,
} = require("../database/models");

const authenticate = asyncHandler(async (req, res, next) => {
    /* ========================= AUTHORIZATION HEADER ========================= */

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new ApiError(
            401,
            "Unauthorized. Access token is missing."
        );
    }

    const token = authHeader.split(" ")[1];

    /* ========================= VERIFY TOKEN ========================= */

    let payload;

    try {
        payload = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET
        );
    } catch (error) {
        throw new ApiError(
            401,
            "Invalid or expired access token."
        );
    }

    /* ========================= FIND USER ========================= */

    const user = await User.findByPk(payload.id);

    if (!user) {
        throw new ApiError(
            401,
            "User not found."
        );
    }

    if (user.status !== "ACTIVE") {
        throw new ApiError(
            403,
            "Your account is inactive."
        );
    }

    /* ========================= EMPLOYEE INFORMATION ========================= */

    let employeeData = null;

    if (user.role === "EMPLOYEE") {
        employeeData = await Employee.findOne({
            where: {
                user_id: user.id,
            },
            attributes: [
                "id",
                "uuid",
                "user_id",
                "status",
            ],
        });

        if (!employeeData) {
            throw new ApiError(
                403,
                "Employee profile is not linked to this account."
            );
        }

        if (employeeData.status !== "ACTIVE") {
            throw new ApiError(
                403,
                "Your employee profile is inactive."
            );
        }
    }

    /* ========================= SET AUTHENTICATED USER ========================= */

    req.user = {
        id: user.id,
        uuid: user.uuid,
        role: user.role,
        email: user.email,
        employee_id: employeeData?.id || null,
    };

    /* ========================= SET EMPLOYEE ========================= */

    req.employee = employeeData
        ? {
            id: employeeData.id,
            uuid: employeeData.uuid,
            user_id: employeeData.user_id,
            status: employeeData.status,
        }
        : null;

    next();
});

module.exports = authenticate;
