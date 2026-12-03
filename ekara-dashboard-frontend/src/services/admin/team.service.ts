
import { teamApi } from "@/src/api/admin/team.api";

import {
  Team,
  TeamMember,
  TeamListQuery,
  TeamListResponseData,
  CreateTeamPayload,
  UpdateTeamPayload,
  UpdateTeamStatusPayload,
  AddTeamMembersPayload,
  ReplaceTeamMembersPayload,
} from "@/src/types/admin/team.types";

/* ========================= Create Team ========================= */

const createTeam = async (
  payload: CreateTeamPayload
): Promise<Team> => {
  const response =
    await teamApi.createTeam(payload);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Team creation failed."
    );
  }

  return response.data;
};

/* ========================= Get Teams ========================= */

const getTeams = async (
  query?: TeamListQuery
): Promise<TeamListResponseData> => {
  const response =
    await teamApi.getTeams(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch teams."
    );
  }

  return response.data;
};

/* ========================= Get Trash Teams ========================= */

const getTrashTeams = async (
  query?: TeamListQuery
): Promise<TeamListResponseData> => {
  const response =
    await teamApi.getTrashTeams(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch deleted teams."
    );
  }

  return response.data;
};

/* ========================= Get Team Details ========================= */

const getTeam = async (
  uuid: string
): Promise<Team> => {
  const response =
    await teamApi.getTeam(uuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch team details."
    );
  }

  return response.data;
};

/* ========================= Update Team ========================= */

const updateTeam = async (
  uuid: string,
  payload: UpdateTeamPayload
): Promise<Team> => {
  const response =
    await teamApi.updateTeam(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Team update failed."
    );
  }

  return response.data;
};

/* ========================= Update Team Status ========================= */

const updateTeamStatus = async (
  uuid: string,
  payload: UpdateTeamStatusPayload
): Promise<Team> => {
  const response =
    await teamApi.updateTeamStatus(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Team status update failed."
    );
  }

  return response.data;
};

/* ========================= Delete Team ========================= */

const deleteTeam = async (
  uuid: string
): Promise<boolean> => {
  const response =
    await teamApi.deleteTeam(uuid);

  if (!response.success) {
    throw new Error(
      response.message ||
        "Team deletion failed."
    );
  }

  return true;
};

/* ========================= Restore Team ========================= */

const restoreTeam = async (
  uuid: string
): Promise<boolean> => {
  const response =
    await teamApi.restoreTeam(uuid);

  if (!response.success) {
    throw new Error(
      response.message ||
        "Team restoration failed."
    );
  }

  return true;
};

/* ========================= Permanently Delete Team ========================= */

const forceDeleteTeam = async (
  uuid: string
): Promise<boolean> => {
  const response =
    await teamApi.forceDeleteTeam(uuid);

  if (!response.success) {
    throw new Error(
      response.message ||
        "Permanent team deletion failed."
    );
  }

  return true;
};

/* ========================= Add Team Members ========================= */

const addTeamMembers = async (
  uuid: string,
  payload: AddTeamMembersPayload
): Promise<Team> => {
  const response =
    await teamApi.addTeamMembers(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to add team members."
    );
  }

  return response.data;
};

/* ========================= Get Team Members ========================= */

const getTeamMembers = async (
  uuid: string
): Promise<TeamMember[]> => {
  const response =
    await teamApi.getTeamMembers(uuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch team members."
    );
  }

  return response.data;
};

/* ========================= Remove Team Member ========================= */

const removeTeamMember = async (
  uuid: string,
  employeeId: number
): Promise<Team> => {
  const response =
    await teamApi.removeTeamMember(
      uuid,
      employeeId
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to remove team member."
    );
  }

  return response.data;
};

/* ========================= Replace Team Members ========================= */

const replaceTeamMembers = async (
  uuid: string,
  payload: ReplaceTeamMembersPayload
): Promise<Team> => {
  const response =
    await teamApi.replaceTeamMembers(
      uuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to update team members."
    );
  }

  return response.data;
};

/* ========================= Get Employee Teams ========================= */

const getEmployeeTeams = async (
  employeeUuid: string
): Promise<Team[]> => {
  const response =
    await teamApi.getEmployeeTeams(
      employeeUuid
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message ||
        "Failed to fetch employee teams."
    );
  }

  return response.data;
};

/* ========================= Export ========================= */

export const teamService = {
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
