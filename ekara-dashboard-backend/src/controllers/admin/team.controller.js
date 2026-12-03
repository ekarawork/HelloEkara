
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const {
    adminTeamService,
} = require("../../services/index");

const {
    createTeamSchema,
    updateTeamSchema,
    teamStatusUpdateSchema,
    addTeamMembersSchema,
    removeTeamMemberSchema,
    replaceTeamMembersSchema,
    getTeamsQuerySchema,
} = require("../../validations/admin/team.validation");

/* ========================= Create Team ========================= */

const createTeam = asyncHandler(async (req, res) => {
    const { error, value } =
        createTeamSchema.validate(req.body, {
            abortEarly: true,
            convert: true,
        });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const team =
        await adminTeamService.createTeam(
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Team created successfully.",
        team,
        201
    );
});

/* ========================= Get Teams ========================= */

const getTeams = asyncHandler(async (req, res) => {
    const { error, value } =
        getTeamsQuerySchema.validate(req.query, {
            abortEarly: true,
            convert: true,
        });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const teams =
        await adminTeamService.getTeams(value);

    return ResponseHelper.success(
        res,
        "Teams fetched successfully.",
        teams
    );
});

/* ========================= Get Trash Teams ========================= */

const getTrashTeams = asyncHandler(async (req, res) => {
    const { error, value } =
        getTeamsQuerySchema.validate(req.query, {
            abortEarly: true,
            convert: true,
        });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const teams =
        await adminTeamService.getTrashTeams(value);

    return ResponseHelper.success(
        res,
        "Deleted teams fetched successfully.",
        teams
    );
});

/* ========================= Get Team Details ========================= */

const getTeam = asyncHandler(async (req, res) => {
    const team =
        await adminTeamService.getTeam(
            req.params.uuid
        );

    return ResponseHelper.success(
        res,
        "Team fetched successfully.",
        team
    );
});

/* ========================= Update Team ========================= */

const updateTeam = asyncHandler(async (req, res) => {
    const { error, value } =
        updateTeamSchema.validate(req.body, {
            abortEarly: true,
            convert: true,
        });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const team =
        await adminTeamService.updateTeam(
            req.params.uuid,
            value,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Team updated successfully.",
        team
    );
});

/* ========================= Update Team Status ========================= */

const updateTeamStatus = asyncHandler(
    async (req, res) => {
        const { error, value } =
            teamStatusUpdateSchema.validate(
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

        const team =
            await adminTeamService.updateTeamStatus(
                req.params.uuid,
                value.status,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Team status updated successfully.",
            team
        );
    }
);

/* ========================= Restore Team ========================= */

const restoreTeam = asyncHandler(async (req, res) => {
    const team =
        await adminTeamService.restoreTeam(
            req.params.uuid,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Team restored successfully.",
        team
    );
});

/* ========================= Permanently Delete Team ========================= */

const forceDeleteTeam = asyncHandler(async (req, res) => {
    await adminTeamService.forceDeleteTeam(
        req.params.uuid
    );

    return ResponseHelper.success(
        res,
        "Team permanently deleted successfully."
    );
});

/* ========================= Delete Team (Move to Trash) ========================= */

const deleteTeam = asyncHandler(async (req, res) => {
    await adminTeamService.deleteTeam(
        req.params.uuid
    );

    return ResponseHelper.success(
        res,
        "Team moved to trash successfully."
    );
});

/* ========================= Add Team Members ========================= */

const addTeamMembers = asyncHandler(async (req, res) => {
    const { error, value } =
        addTeamMembersSchema.validate(req.body, {
            abortEarly: true,
            convert: true,
        });

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const team =
        await adminTeamService.addTeamMembers(
            req.params.uuid,
            value.employee_ids,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Team members added successfully.",
        team
    );
});

/* ========================= Get Team Members ========================= */

const getTeamMembers = asyncHandler(async (req, res) => {
    const members =
        await adminTeamService.getTeamMembers(
            req.params.uuid
        );

    return ResponseHelper.success(
        res,
        "Team members fetched successfully.",
        members
    );
});

/* ========================= Remove Team Member ========================= */

const removeTeamMember = asyncHandler(async (req, res) => {
    const { error, value } =
        removeTeamMemberSchema.validate(
            {
                employee_id:
                    req.params.employeeId,
            },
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

    const team =
        await adminTeamService.removeTeamMember(
            req.params.uuid,
            value.employee_id,
            req.user.id
        );

    return ResponseHelper.success(
        res,
        "Team member removed successfully.",
        team
    );
});

/* ========================= Replace Team Members ========================= */

const replaceTeamMembers = asyncHandler(
    async (req, res) => {
        const { error, value } =
            replaceTeamMembersSchema.validate(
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

        const team =
            await adminTeamService.replaceTeamMembers(
                req.params.uuid,
                value.employee_ids,
                req.user.id
            );

        return ResponseHelper.success(
            res,
            "Team members updated successfully.",
            team
        );
    }
);

/* ========================= Get Employee Teams ========================= */

const getEmployeeTeams = asyncHandler(
    async (req, res) => {
        const teams =
            await adminTeamService.getEmployeeTeams(
                req.params.employeeUuid
            );

        return ResponseHelper.success(
            res,
            "Employee teams fetched successfully.",
            teams
        );
    }
);

/* ========================= Exports ========================= */

module.exports = {
    // Team
    createTeam,
    getTeams,
    getTrashTeams,
    getTeam,
    updateTeam,
    updateTeamStatus,
    deleteTeam,
    restoreTeam,
    forceDeleteTeam,

    // Team Members
    addTeamMembers,
    getTeamMembers,
    removeTeamMember,
    replaceTeamMembers,

    // Employee Teams
    getEmployeeTeams,
};
