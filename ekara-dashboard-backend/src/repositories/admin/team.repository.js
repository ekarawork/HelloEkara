
"use strict";

const { Op } = require("sequelize");

const {
    team,
    team_member,
    employee,
    user,
} = require("../../database/models");

/* ========================= Team ========================= */

// Create team
const createTeam = async (
    payload,
    transaction
) => {
    return await team.create(
        payload,
        {
            transaction,
        }
    );
};

// Find team by ID
const findById = async (
    id,
    options = {}
) => {
    return await team.findByPk(
        id,
        {
            ...options,
        }
    );
};

// Find team by UUID
const findByUuid = async (
    uuid,
    options = {}
) => {
    return await team.findOne({
        where: {
            uuid,
        },
        ...options,
    });
};

// Update team
const updateTeam = async (
    teamData,
    payload,
    transaction
) => {
    return await teamData.update(
        payload,
        {
            transaction,
        }
    );
};

// Soft delete team
// Memberships are intentionally preserved for restoration.
const deleteTeam = async (
    teamData,
    transaction
) => {
    return await teamData.destroy({
        transaction,
    });
};

/* ========================= Team List ========================= */

const getTeams = async ({
    page = 1,
    limit = 10,
    search = "",
    status,
}) => {
    const offset =
        (page - 1) * limit;

    const where = {};

    if (search) {
        where[Op.or] = [
            {
                name: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                description: {
                    [Op.like]: `%${search}%`,
                },
            },
        ];
    }

    if (status) {
        where.status = status;
    }

    const {
        count,
        rows,
    } = await team.findAndCountAll({
        where,
        attributes: {
            include: [
                [
                    team.sequelize.literal(`(
                        SELECT COUNT(*)
                        FROM team_members AS tm
                        INNER JOIN employees AS e
                            ON e.id = tm.employee_id
                        WHERE tm.team_id = team.id
                        AND e.deleted_at IS NULL
                    )`),
                    "member_count",
                ],
            ],
        },
        include: [
            {
                model: user,
                as: "createdBy",
                attributes: [
                    "id",
                    "uuid",
                    "email",
                ],
                required: false,
            },
        ],
        distinct: true,
        offset,
        limit,
        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
    });

    return {
        count,
        rows,
        page,
        limit,
        totalPages:
            Math.ceil(count / limit),
    };
};

/* ========================= Trash Team List ========================= */

const getTrashTeams = async ({
    page = 1,
    limit = 10,
    search = "",
    status,
} = {}) => {
    const offset =
        (page - 1) * limit;

    const where = {
        deleted_at: {
            [Op.ne]: null,
        },
    };

    if (search) {
        where[Op.or] = [
            {
                name: {
                    [Op.like]: `%${search}%`,
                },
            },
            {
                description: {
                    [Op.like]: `%${search}%`,
                },
            },
        ];
    }

    if (status) {
        where.status = status;
    }

    const {
        count,
        rows,
    } = await team.findAndCountAll({
        where,
        paranoid: false,
        attributes: {
            include: [
                [
                    team.sequelize.literal(`(
                        SELECT COUNT(*)
                        FROM team_members AS tm
                        INNER JOIN employees AS e
                            ON e.id = tm.employee_id
                        WHERE tm.team_id = team.id
                        AND e.deleted_at IS NULL
                    )`),
                    "member_count",
                ],
            ],
        },
        include: [
            {
                model: user,
                as: "createdBy",
                attributes: [
                    "id",
                    "uuid",
                    "email",
                ],
                required: false,
            },
        ],
        distinct: true,
        offset,
        limit,
        order: [
            ["deleted_at", "DESC"],
            ["id", "DESC"],
        ],
    });

    return {
        count,
        rows,
        page,
        limit,
        totalPages:
            Math.ceil(count / limit),
    };
};

/* ========================= Team Details ========================= */

const getTeamDetails = async (
    uuid
) => {
    return await team.findOne({
        where: {
            uuid,
        },
        include: [
            {
                model: team_member,
                as: "teamMembers",
                required: false,
                include: [
                    {
                        model: employee,
                        as: "employee",
                        attributes: [
                            "id",
                            "uuid",
                            "user_id",
                            "first_name",
                            "last_name",
                            "email",
                            "phone",
                            "employee_code",
                            "department",
                            "designation",
                            "profile_image",
                            "status",
                        ],
                        required: false,
                    },
                    {
                        model: user,
                        as: "addedBy",
                        attributes: [
                            "id",
                            "uuid",
                            "email",
                        ],
                        required: false,
                    },
                ],
            },
            {
                model: user,
                as: "createdBy",
                attributes: [
                    "id",
                    "uuid",
                    "email",
                ],
                required: false,
            },
            {
                model: user,
                as: "updatedBy",
                attributes: [
                    "id",
                    "uuid",
                    "email",
                ],
                required: false,
            },
        ],
    });
};

/* ========================= Team Members ========================= */

// Find team member relation
const findTeamMember = async (
    teamId,
    employeeId,
    options = {}
) => {
    return await team_member.findOne({
        where: {
            team_id: teamId,
            employee_id: employeeId,
        },
        ...options,
    });
};

// Add one member to team
const addTeamMember = async (
    payload,
    transaction
) => {
    return await team_member.create(
        payload,
        {
            transaction,
        }
    );
};

// Add multiple members to team
const addTeamMembers = async (
    members,
    transaction
) => {
    if (!members || !members.length) {
        return [];
    }

    return await team_member.bulkCreate(
        members,
        {
            transaction,
            ignoreDuplicates: true,
        }
    );
};

// Get team members
const getTeamMembers = async (
    teamId,
    options = {}
) => {
    return await team_member.findAll({
        where: {
            team_id: teamId,
        },
        include: [
            {
                model: employee,
                as: "employee",
                attributes: [
                    "id",
                    "uuid",
                    "user_id",
                    "first_name",
                    "last_name",
                    "email",
                    "phone",
                    "employee_code",
                    "department",
                    "designation",
                    "profile_image",
                    "status",
                ],
                required: true,
            },
        ],
        order: [
            ["createdAt", "ASC"],
        ],
        ...options,
    });
};

// Remove one member from team
const removeTeamMember = async (
    teamId,
    employeeId,
    transaction
) => {
    return await team_member.destroy({
        where: {
            team_id: teamId,
            employee_id: employeeId,
        },
        transaction,
    });
};

// Remove all members from team
const removeAllTeamMembers = async (
    teamId,
    transaction
) => {
    return await team_member.destroy({
        where: {
            team_id: teamId,
        },
        transaction,
    });
};

// Replace team members
const replaceTeamMembers = async (
    teamId,
    members,
    addedBy,
    transaction
) => {
    await removeAllTeamMembers(
        teamId,
        transaction
    );

    if (!members || !members.length) {
        return [];
    }

    const payload = members.map(
        (employeeId) => ({
            team_id: teamId,
            employee_id: employeeId,
            added_by: addedBy,
        })
    );

    return await addTeamMembers(
        payload,
        transaction
    );
};

/* ========================= Employee Teams ========================= */

// Get all teams assigned to an employee
const getEmployeeTeams = async (
    employeeId
) => {
    return await team.findAll({
        include: [
            {
                model: team_member,
                as: "teamMembers",
                where: {
                    employee_id: employeeId,
                },
                required: true,
            },
        ],
        order: [
            ["createdAt", "DESC"],
        ],
    });
};

/* ========================= Deleted Teams ========================= */

// Find deleted team by UUID
const findDeletedByUuid = async (
    uuid,
    options = {}
) => {
    return await team.findOne({
        where: {
            uuid,
            deleted_at: {
                [Op.ne]: null,
            },
        },
        paranoid: false,
        ...options,
    });
};

// Restore deleted team
const restoreTeam = async (
    teamData,
    payload = {},
    transaction
) => {
    if (payload.updated_by !== undefined) {
        await teamData.update(
            {
                updated_by: payload.updated_by,
            },
            {
                transaction,
                paranoid: false,
            }
        );
    }

    return await teamData.restore({
        transaction,
    });
};

// Permanently delete team and its memberships
const forceDeleteTeam = async (
    teamData,
    transaction
) => {
    await removeAllTeamMembers(
        teamData.id,
        transaction
    );

    return await teamData.destroy({
        force: true,
        transaction,
    });
};

/* ========================= Exports ========================= */

module.exports = {
    // Team
    createTeam,
    findById,
    findByUuid,
    updateTeam,
    deleteTeam,

    // Team List / Details
    getTeams,
    getTrashTeams,
    getTeamDetails,

    // Team Members
    findTeamMember,
    addTeamMember,
    addTeamMembers,
    getTeamMembers,
    removeTeamMember,
    removeAllTeamMembers,
    replaceTeamMembers,

    // Employee Teams
    getEmployeeTeams,

    // Deleted Teams
    findDeletedByUuid,
    restoreTeam,
    forceDeleteTeam,
};
