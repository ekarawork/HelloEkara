
"use strict";

const express = require("express");

const router = express.Router();

const {
    sharedNoteController,
} = require("../../../../controllers/index");

const authenticate =
    require("../../../../middleware/authenticate");

const authorize =
    require("../../../../middleware/authorize");


// =====================================================
// CREATE SHARED NOTE
// =====================================================

router.post(
    "/",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN", "EMPLOYEE"),
    sharedNoteController.createSharedNote
);


// =====================================================
// GET ALL SHARED NOTES
// =====================================================

router.get(
    "/",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN", "EMPLOYEE"),
    sharedNoteController.getAllSharedNotes
);


// =====================================================
// GET SHARED NOTE BY UUID
// =====================================================

router.get(
    "/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN", "EMPLOYEE"),
    sharedNoteController.getSharedNoteByUuid
);


// =====================================================
// DELETE SHARED NOTE
// =====================================================

router.delete(
    "/:uuid",
    authenticate,
    authorize("SUPER_ADMIN", "ADMIN", "EMPLOYEE"),
    sharedNoteController.deleteSharedNote
);


module.exports = router;
