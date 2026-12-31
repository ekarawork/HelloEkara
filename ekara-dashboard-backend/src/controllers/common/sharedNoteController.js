
const ResponseHelper = require("../../helpers/response.helper");
const asyncHandler = require("../../middleware/asyncHandler");

const { sharedNoteService } = require("../../services/index");

const {
    createSharedNoteSchema,
    sharedNoteUuidSchema,
} = require("../../validations/common/sharedNoteValidation");


// =====================================================
// CREATE SHARED NOTE
// =====================================================

const createSharedNote = asyncHandler(async (req, res) => {

    const { error, value } = createSharedNoteSchema.validate(req.body, {
        abortEarly: true,
    });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const result = await sharedNoteService.createSharedNote(
        req,
        value
    );

    return ResponseHelper.success(
        res,
        "Shared note created successfully.",
        result,
        201
    );
});


// =====================================================
// GET ALL SHARED NOTES
// =====================================================

const getAllSharedNotes = asyncHandler(async (req, res) => {

    const result = await sharedNoteService.getAllSharedNotes(
        req,
        req.query
    );

    return ResponseHelper.success(
        res,
        "Shared notes fetched successfully.",
        result,
        200
    );
});


// =====================================================
// GET SHARED NOTE BY UUID
// =====================================================

const getSharedNoteByUuid = asyncHandler(async (req, res) => {

    const { error, value } = sharedNoteUuidSchema.validate(
        req.params,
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

    const result = await sharedNoteService.getSharedNoteByUuid(
        req,
        value.uuid
    );

    return ResponseHelper.success(
        res,
        "Shared note details fetched successfully.",
        result,
        200
    );
});


// =====================================================
// DELETE SHARED NOTE
// =====================================================

const deleteSharedNote = asyncHandler(async (req, res) => {

    const { error, value } = sharedNoteUuidSchema.validate(
        req.params,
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

    const result = await sharedNoteService.deleteSharedNote(
        req,
        value.uuid
    );

    return ResponseHelper.success(
        res,
        result.message,
        null,
        200
    );
});


// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    createSharedNote,
    getAllSharedNotes,
    getSharedNoteByUuid,
    deleteSharedNote,
};
