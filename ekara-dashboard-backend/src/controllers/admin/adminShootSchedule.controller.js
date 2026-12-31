"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    adminShootScheduleService,
} = require("../../services/index");

const {
    createShootScheduleSchema,
    updateShootScheduleSchema,
    getShootScheduleByIdSchema,
    deleteShootScheduleSchema,
    getShootScheduleListSchema,
    confirmShootScheduleSchema,
    delayShootScheduleSchema,
    completeShootScheduleSchema,
    cancelShootScheduleSchema,
} = require("../../validations/admin/adminShootSchedule.validation");

/* ========================= Create Shoot Schedule ========================= */

const createShootSchedule = asyncHandler(async (req, res) => {
    const { error, value } = createShootScheduleSchema.validate(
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

    const shootSchedule =
        await adminShootScheduleService.createShootSchedule(
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule created successfully.",
        shootSchedule,
        201
    );
});

/* ========================= Get Shoot Schedules ========================= */

const getShootSchedules = asyncHandler(async (req, res) => {
    const { error, value } = getShootScheduleListSchema.validate(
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

    const shootSchedules =
        await adminShootScheduleService.getShootSchedules(
            value
        );

    return ResponseHelper.success(
        res,
        "Shoot schedules fetched successfully.",
        shootSchedules
    );
});

/* ========================= Get Shoot Schedule Details ========================= */

const getShootSchedule = asyncHandler(async (req, res) => {
    const { error, value } = getShootScheduleByIdSchema.validate(
        req.params,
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

    const shootSchedule =
        await adminShootScheduleService.getShootSchedule(
            value.uuid
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule fetched successfully.",
        shootSchedule
    );
});

/* ========================= Update Shoot Schedule ========================= */

const updateShootSchedule = asyncHandler(async (req, res) => {
    const { error: paramError, value: params } =
        getShootScheduleByIdSchema.validate(
            req.params,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (paramError) {
        return ResponseHelper.error(
            res,
            paramError.details[0].message,
            null,
            422
        );
    }

    const { error, value } = updateShootScheduleSchema.validate(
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

    const shootSchedule =
        await adminShootScheduleService.updateShootSchedule(
            params.uuid,
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule updated successfully.",
        shootSchedule
    );
});

/* ========================= Delete Shoot Schedule ========================= */

const deleteShootSchedule = asyncHandler(async (req, res) => {
    const { error, value } = deleteShootScheduleSchema.validate(
        req.params,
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

    await adminShootScheduleService.deleteShootSchedule(
        value.uuid
    );

    return ResponseHelper.success(
        res,
        "Shoot schedule deleted successfully."
    );
});

/* ========================= Confirm Shoot Schedule ========================= */

const confirmShootSchedule = asyncHandler(async (req, res) => {
    const { error: paramError, value: params } =
        getShootScheduleByIdSchema.validate(
            req.params,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (paramError) {
        return ResponseHelper.error(
            res,
            paramError.details[0].message,
            null,
            422
        );
    }

    const { error, value } = confirmShootScheduleSchema.validate(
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

    const shootSchedule =
        await adminShootScheduleService.confirmShootSchedule(
            params.uuid,
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule confirmed successfully.",
        shootSchedule
    );
});

/* ========================= Delay Shoot Schedule ========================= */

const delayShootSchedule = asyncHandler(async (req, res) => {
    const { error: paramError, value: params } =
        getShootScheduleByIdSchema.validate(
            req.params,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (paramError) {
        return ResponseHelper.error(
            res,
            paramError.details[0].message,
            null,
            422
        );
    }

    const { error, value } = delayShootScheduleSchema.validate(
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

    const shootSchedule =
        await adminShootScheduleService.delayShootSchedule(
            params.uuid,
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule delayed successfully.",
        shootSchedule
    );
});

/* ========================= Complete Shoot Schedule ========================= */

const completeShootSchedule = asyncHandler(async (req, res) => {
    const { error: paramError, value: params } =
        getShootScheduleByIdSchema.validate(
            req.params,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (paramError) {
        return ResponseHelper.error(
            res,
            paramError.details[0].message,
            null,
            422
        );
    }

    const { error, value } = completeShootScheduleSchema.validate(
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

    const shootSchedule =
        await adminShootScheduleService.completeShootSchedule(
            params.uuid,
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule completed successfully.",
        shootSchedule
    );
});

/* ========================= Cancel Shoot Schedule ========================= */

const cancelShootSchedule = asyncHandler(async (req, res) => {
    const { error: paramError, value: params } =
        getShootScheduleByIdSchema.validate(
            req.params,
            {
                abortEarly: true,
                convert: true,
            }
        );

    if (paramError) {
        return ResponseHelper.error(
            res,
            paramError.details[0].message,
            null,
            422
        );
    }

    const { error, value } = cancelShootScheduleSchema.validate(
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

    const shootSchedule =
        await adminShootScheduleService.cancelShootSchedule(
            params.uuid,
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Shoot schedule cancelled successfully.",
        shootSchedule
    );
});

/* ========================= Export ========================= */

module.exports = {
    createShootSchedule,
    getShootSchedules,
    getShootSchedule,
    updateShootSchedule,
    deleteShootSchedule,
    confirmShootSchedule,
    delayShootSchedule,
    completeShootSchedule,
    cancelShootSchedule,
};