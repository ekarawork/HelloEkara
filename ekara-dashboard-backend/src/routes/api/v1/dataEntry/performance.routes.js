
const express = require("express");
const router = express.Router();

const {
    adminClientPerformanceController,
} = require("../../../../controllers/index");

const authenticate = require("../../../../middleware/authenticate");
const authorize = require("../../../../middleware/authorize");

/* ========================= Create Performance ========================= */

// Create daily performance
router.post(
    "/create",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.createPerformance
);

/* ========================= All Performance List ========================= */

// Get all performance records
router.get(
    "/list",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.getAllPerformances
);

/* ========================= Performance List ========================= */

// Get performance records
router.get(
    "/list/:uuid",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.getPerformances
);

/* ========================= Performance Details ========================= */

// Get single performance
router.get(
    "/details/:performanceUuid",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.getPerformance
);

/* ========================= Update Performance ========================= */

// Update daily performance
router.patch(
    "/update/:performanceUuid",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.updatePerformance
);

/* ========================= Delete Performance ========================= */

// Soft delete performance
router.delete(
    "/trash/:performanceUuid",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.deletePerformance
);

/* ========================= Trash Performance ========================= */

// Get deleted performance records
router.get(
    "/trash",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.getTrashPerformances
);

/* ========================= Restore Performance ========================= */

// Restore deleted performance
router.patch(
    "/restore/:performanceUuid",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.restorePerformance
);

/* ========================= Force Delete Performance ========================= */

// Permanently delete performance
router.delete(
    "/force-delete/:performanceUuid",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.forceDeletePerformance
);

/* ========================= Performance Dashboard ========================= */

// Get performance dashboard data
router.get(
    "/dashboard",
    authenticate,
    authorize("DATA_ENTRY"),
    adminClientPerformanceController.getDashboardPerformance
);

module.exports = router;
