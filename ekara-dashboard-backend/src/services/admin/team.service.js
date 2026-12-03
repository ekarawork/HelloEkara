
"use strict";

const {
    adminTeamRepository,
    adminEmployeeRepository,
} = require("../../repositories/index");

const ApiError = require("../../utils/ApiError");

const {
    sequelize,
} = require("../../database/models");

const logger = require("../../utils/winston.util");

/* ========================= Helpers ========================= */

// Normalize employee IDs and remove duplicates
const normalizeEmployeeIds = (employeeIds = []) => {
    if (!Array.isArray(employeeIds)) {
        throw new ApiError(
            400,
            "Employee IDs must be an array."
        );
    }

    const normalizedIds = employeeIds.map(
        (id) => Number(id)
    );

    if (
        normalizedIds.some(
            (id) =>
                !Number.isSafeInteger(id) ||
                id <= 0
        )
    ) {
        throw new ApiError(
            400,
            "Invalid employee ID provided."
        );
    }

    return [...new Set(normalizedIds)];
};

// Validate active employees
const validateActiveEmployees = async (
    employeeIds,
    transaction
) => {
    if (!employeeIds.length) {
        return [];
    }

    const employees =
        await Promise.all(
            employeeIds.map(
                (employeeId) =>
                    adminEmployeeRepository.findById(
                        employeeId,
                        {
                            transaction,
                        }
                    )
            )
        );

    const invalidEmployees =
        employees.filter(
            (employee) =>
                !employee ||
                employee.status !== "ACTIVE"
        );

    if (invalidEmployees.length > 0) {
        throw new ApiError(
            400,
            "One or more employees are invalid, deleted, or inactive."
        );
    }

    return employees;
};

// Validate team status
const validateTeamStatus = (status) => {
    if (
        status &&
        !["ACTIVE", "INACTIVE"].includes(status)
    ) {
        throw new ApiError(
            400,
            "Invalid team status."
        );
    }
};

/* ========================= Create Team ========================= */

const createTeam = async (
    payload,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        const name =
            payload.name?.trim();

        if (!name) {
            throw new ApiError(
                400,
                "Team name is required."
            );
        }

        const employeeIds =
            normalizeEmployeeIds(
                payload.employee_ids || []
            );

        await validateActiveEmployees(
            employeeIds,
            transaction
        );

        const team =
            await adminTeamRepository.createTeam(
                {
                    name,

                    description:
                        payload.description?.trim() || null,

                    status:
                        payload.status || "ACTIVE",

                    created_by:
                        userId,

                    updated_by:
                        userId,
                },
                transaction
            );

        if (employeeIds.length > 0) {
            const members =
                employeeIds.map(
                    (employeeId) => ({
                        team_id: team.id,
                        employee_id: employeeId,
                        added_by: userId,
                    })
                );

            await adminTeamRepository.addTeamMembers(
                members,
                transaction
            );
        }

        await transaction.commit();

        return await adminTeamRepository.getTeamDetails(
            team.uuid
        );
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Update Team ========================= */

const updateTeam = async (
    uuid,
    payload,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        const team =
            await adminTeamRepository.findByUuid(
                uuid,
                {
                    transaction,
                }
            );

        if (!team) {
            throw new ApiError(
                404,
                "Team not found."
            );
        }

        const updatePayload = {};

        if (payload.name !== undefined) {
            const name =
                payload.name.trim();

            if (!name) {
                throw new ApiError(
                    400,
                    "Team name cannot be empty."
                );
            }

            updatePayload.name = name;
        }

        if (payload.description !== undefined) {
            updatePayload.description =
                payload.description?.trim() || null;
        }

        if (payload.status !== undefined) {
            validateTeamStatus(
                payload.status
            );

            updatePayload.status =
                payload.status;
        }

        updatePayload.updated_by =
            userId;

        await adminTeamRepository.updateTeam(
            team,
            updatePayload,
            transaction
        );

        if (payload.employee_ids !== undefined) {
            const employeeIds =
                normalizeEmployeeIds(
                    payload.employee_ids
                );

            await validateActiveEmployees(
                employeeIds,
                transaction
            );

            await adminTeamRepository.replaceTeamMembers(
                team.id,
                employeeIds,
                userId,
                transaction
            );
        }

        await transaction.commit();

        return await adminTeamRepository.getTeamDetails(
            uuid
        );
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Get Team ========================= */

const getTeam = async (
    uuid
) => {
    const team =
        await adminTeamRepository.getTeamDetails(
            uuid
        );

    if (!team) {
        throw new ApiError(
            404,
            "Team not found."
        );
    }

    return team;
};

/* ========================= Get Teams ========================= */

const getTeams = async (
    query
) => {
    validateTeamStatus(
        query.status
    );

    return await adminTeamRepository.getTeams(
        query
    );
};

/* ========================= Get Trash Teams ========================= */

const getTrashTeams = async (
    query
) => {
    return await adminTeamRepository.getTrashTeams(
        query
    );
};

/* ========================= Update Team Status ========================= */

const updateTeamStatus = async (
    uuid,
    status,
    userId
) => {
    validateTeamStatus(status);

    if (!status) {
        throw new ApiError(
            400,
            "Team status is required."
        );
    }

    const transaction =
        await sequelize.transaction();

    try {
        const team =
            await adminTeamRepository.findByUuid(
                uuid,
                {
                    transaction,
                }
            );

        if (!team) {
            throw new ApiError(
                404,
                "Team not found."
            );
        }

        await adminTeamRepository.updateTeam(
            team,
            {
                status,
                updated_by: userId,
            },
            transaction
        );

        await transaction.commit();

        return await adminTeamRepository.getTeamDetails(
            uuid
        );
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Add Team Members ========================= */

const addTeamMembers = async (
    uuid,
    employeeIds,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        const team =
            await adminTeamRepository.findByUuid(
                uuid,
                {
                    transaction,
                }
            );

        if (!team) {
            throw new ApiError(
                404,
                "Team not found."
            );
        }

        if (team.status !== "ACTIVE") {
            throw new ApiError(
                400,
                "Cannot add members to an inactive team."
            );
        }

        const normalizedIds =
            normalizeEmployeeIds(
                employeeIds
            );

        if (!normalizedIds.length) {
            throw new ApiError(
                400,
                "Please select at least one employee."
            );
        }

        await validateActiveEmployees(
            normalizedIds,
            transaction
        );

        const existingMembers =
            await adminTeamRepository.getTeamMembers(
                team.id,
                {
                    transaction,
                }
            );

        const existingEmployeeIds =
            existingMembers.map(
                (member) =>
                    Number(member.employee_id)
            );

        const newEmployeeIds =
            normalizedIds.filter(
                (employeeId) =>
                    !existingEmployeeIds.includes(
                        employeeId
                    )
            );

        if (!newEmployeeIds.length) {
            throw new ApiError(
                409,
                "Selected employees are already members of this team."
            );
        }

        const members =
            newEmployeeIds.map(
                (employeeId) => ({
                    team_id: team.id,
                    employee_id: employeeId,
                    added_by: userId,
                })
            );

        await adminTeamRepository.addTeamMembers(
            members,
            transaction
        );

        await adminTeamRepository.updateTeam(
            team,
            {
                updated_by: userId,
            },
            transaction
        );

        await transaction.commit();

        return await adminTeamRepository.getTeamDetails(
            uuid
        );
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Get Team Members ========================= */

const getTeamMembers = async (
    uuid
) => {
    const team =
        await adminTeamRepository.findByUuid(
            uuid
        );

    if (!team) {
        throw new ApiError(
            404,
            "Team not found."
        );
    }

    return await adminTeamRepository.getTeamMembers(
        team.id
    );
};

/* ========================= Remove Team Member ========================= */

const removeTeamMember = async (
    uuid,
    employeeId,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        const team =
            await adminTeamRepository.findByUuid(
                uuid,
                {
                    transaction,
                }
            );

        if (!team) {
            throw new ApiError(
                404,
                "Team not found."
            );
        }

        const normalizedIds =
            normalizeEmployeeIds([
                employeeId,
            ]);

        const membership =
            await adminTeamRepository.findTeamMember(
                team.id,
                normalizedIds[0],
                {
                    transaction,
                }
            );

        if (!membership) {
            throw new ApiError(
                404,
                "Employee is not a member of this team."
            );
        }

        await adminTeamRepository.removeTeamMember(
            team.id,
            normalizedIds[0],
            transaction
        );

        await adminTeamRepository.updateTeam(
            team,
            {
                updated_by: userId,
            },
            transaction
        );

        await transaction.commit();

        return await adminTeamRepository.getTeamDetails(
            uuid
        );
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Replace Team Members ========================= */

const replaceTeamMembers = async (
    uuid,
    employeeIds,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        const team =
            await adminTeamRepository.findByUuid(
                uuid,
                {
                    transaction,
                }
            );

        if (!team) {
            throw new ApiError(
                404,
                "Team not found."
            );
        }

        const normalizedIds =
            normalizeEmployeeIds(
                employeeIds
            );

        await validateActiveEmployees(
            normalizedIds,
            transaction
        );

        await adminTeamRepository.replaceTeamMembers(
            team.id,
            normalizedIds,
            userId,
            transaction
        );

        await adminTeamRepository.updateTeam(
            team,
            {
                updated_by: userId,
            },
            transaction
        );

        await transaction.commit();

        return await adminTeamRepository.getTeamDetails(
            uuid
        );
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Delete Team (Move to Trash) ========================= */

const deleteTeam = async (
    uuid
) => {
    const transaction =
        await sequelize.transaction();

    try {
        const team =
            await adminTeamRepository.findByUuid(
                uuid,
                {
                    transaction,
                }
            );

        if (!team) {
            throw new ApiError(
                404,
                "Team not found."
            );
        }

        // Soft-delete only the team.
        // Do not delete team_members because restoration
        // should preserve the original team membership.

        await adminTeamRepository.deleteTeam(
            team,
            transaction
        );

        await transaction.commit();

        return true;
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Restore Team ========================= */

const restoreTeam = async (
    uuid,
    userId
) => {
    const transaction =
        await sequelize.transaction();

    try {
        const team =
            await adminTeamRepository.findDeletedByUuid(
                uuid,
                {
                    transaction,
                }
            );

        if (!team) {
            throw new ApiError(
                404,
                "Deleted team not found."
            );
        }

        await adminTeamRepository.restoreTeam(
            team,
            {
                updated_by: userId,
            },
            transaction
        );

        await transaction.commit();

        return await adminTeamRepository.getTeamDetails(
            uuid
        );
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Permanently Delete Team ========================= */

const forceDeleteTeam = async (
    uuid
) => {
    const transaction =
        await sequelize.transaction();

    try {
        const team =
            await adminTeamRepository.findDeletedByUuid(
                uuid,
                {
                    transaction,
                }
            );

        if (!team) {
            throw new ApiError(
                404,
                "Deleted team not found."
            );
        }

        await adminTeamRepository.forceDeleteTeam(
            team,
            transaction
        );

        await transaction.commit();

        return true;
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        logger.error(error);

        throw error;
    }
};

/* ========================= Get Employee Teams ========================= */

const getEmployeeTeams = async (
    employeeUuid
) => {
    const employee =
        await adminEmployeeRepository.findByUuid(
            employeeUuid
        );

    if (!employee) {
        throw new ApiError(
            404,
            "Employee not found."
        );
    }

    return await adminTeamRepository.getEmployeeTeams(
        employee.id
    );
};

/* ========================= Exports ========================= */

module.exports = {
    createTeam,
    updateTeam,
    getTeam,
    getTeams,
    getTrashTeams,
    updateTeamStatus,
    addTeamMembers,
    getTeamMembers,
    removeTeamMember,
    replaceTeamMembers,
    deleteTeam,
    restoreTeam,
    forceDeleteTeam,
    getEmployeeTeams,
};
