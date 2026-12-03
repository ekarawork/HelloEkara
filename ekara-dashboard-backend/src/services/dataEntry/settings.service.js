
"use strict";

const ApiError = require("../../utils/ApiError");

const {
    dataEntrySettingsRepository,
} = require("../../repositories/index");

const {
    comparePassword,
    hashPassword,
} = require("../../utils/password");

/* =========================================================
   GET DATA ENTRY PROFILE
========================================================= */

const getDataEntryProfile = async (userId) => {
    const dataEntry =
        await dataEntrySettingsRepository.getDataEntryProfile(
            userId
        );

    if (!dataEntry) {
        throw new ApiError(
            404,
            "Data Entry profile not found."
        );
    }

    /* =====================================================
       CHECK DATA ENTRY ROLE
    ===================================================== */

    if (dataEntry.role !== "DATA_ENTRY") {
        throw new ApiError(
            403,
            "You are not authorized to access Data Entry settings."
        );
    }

    return dataEntry;
};

/* =========================================================
   UPDATE DATA ENTRY PROFILE
========================================================= */

const updateDataEntryProfile = async (
    userId,
    payload
) => {
    const {
        first_name,
        last_name,
        email,
    } = payload;

    /* =====================================================
       CHECK DATA ENTRY EXISTS
    ===================================================== */

    const dataEntry =
        await dataEntrySettingsRepository.getDataEntryProfile(
            userId
        );

    if (!dataEntry) {
        throw new ApiError(
            404,
            "Data Entry profile not found."
        );
    }

    /* =====================================================
       CHECK DATA ENTRY ROLE
    ===================================================== */

    if (dataEntry.role !== "DATA_ENTRY") {
        throw new ApiError(
            403,
            "You are not authorized to update Data Entry settings."
        );
    }

    /* =====================================================
       CHECK ACCOUNT STATUS
    ===================================================== */

    if (dataEntry.status !== "ACTIVE") {
        throw new ApiError(
            403,
            "Your account is not active."
        );
    }

    /* =====================================================
       CHECK EMAIL UNIQUENESS
    ===================================================== */

    const normalizedEmail =
        email.trim().toLowerCase();

    const existingUser =
        await dataEntrySettingsRepository.findUserByEmail(
            normalizedEmail,
            userId
        );

    if (existingUser) {
        throw new ApiError(
            409,
            "Email address is already in use."
        );
    }

    /* =====================================================
       PREPARE UPDATE DATA
    ===================================================== */

    const updateData = {
        first_name: first_name.trim(),
        last_name: last_name
            ? last_name.trim()
            : null,
        email: normalizedEmail,
    };

    /* =====================================================
       UPDATE DATA ENTRY PROFILE
    ===================================================== */

    const updatedDataEntry =
        await dataEntrySettingsRepository.updateDataEntryProfile(
            userId,
            updateData
        );

    return updatedDataEntry;
};

/* =========================================================
   CHANGE DATA ENTRY PASSWORD
========================================================= */

const changeDataEntryPassword = async (
    userId,
    payload
) => {
    const {
        current_password,
        new_password,
    } = payload;

    /* =====================================================
       GET DATA ENTRY USER
    ===================================================== */

    const dataEntry =
        await dataEntrySettingsRepository.getUserWithPassword(
            userId
        );

    if (!dataEntry) {
        throw new ApiError(
            404,
            "Data Entry account not found."
        );
    }

    /* =====================================================
       CHECK DATA ENTRY ROLE
    ===================================================== */

    if (dataEntry.role !== "DATA_ENTRY") {
        throw new ApiError(
            403,
            "You are not authorized to change this password."
        );
    }

    /* =====================================================
       CHECK ACCOUNT STATUS
    ===================================================== */

    if (dataEntry.status !== "ACTIVE") {
        throw new ApiError(
            403,
            "Your account is not active."
        );
    }

    /* =====================================================
       VERIFY CURRENT PASSWORD
    ===================================================== */

    const validPassword =
        await comparePassword(
            current_password,
            dataEntry.password
        );

    if (!validPassword) {
        throw new ApiError(
            401,
            "Current password is incorrect."
        );
    }

    /* =====================================================
       CHECK NEW PASSWORD
    ===================================================== */

    const samePassword =
        await comparePassword(
            new_password,
            dataEntry.password
        );

    if (samePassword) {
        throw new ApiError(
            400,
            "New password must be different from your current password."
        );
    }

    /* =====================================================
       HASH NEW PASSWORD
    ===================================================== */

    const hashedPassword =
        await hashPassword(new_password);

    /* =====================================================
       UPDATE DATA ENTRY PASSWORD
    ===================================================== */

    await dataEntrySettingsRepository.updateDataEntryPassword(
        userId,
        hashedPassword
    );

    return {
        success: true,
    };
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getDataEntryProfile,
    updateDataEntryProfile,
    changeDataEntryPassword,
};
