
import axiosInstance from "@/src/lib/axios";

import {
  CreateTeamPayload,
  CreateTeamResponse,
  GetTeamResponse,
  GetTeamsResponse,
  UpdateTeamPayload,
  UpdateTeamResponse,
  UpdateTeamStatusPayload,
  UpdateTeamStatusResponse,
  DeleteTeamResponse,
  TeamListQuery,
  AddTeamMembersPayload,
  AddTeamMembersResponse,
  GetTeamMembersResponse,
  RemoveTeamMemberResponse,
  ReplaceTeamMembersPayload,
  ReplaceTeamMembersResponse,
  GetEmployeeTeamsResponse,
} from "@/src/types/admin/team.types";

/* ========================= Create Team ========================= */

const createTeam = async (
  payload: CreateTeamPayload
): Promise<CreateTeamResponse> => {
  const response =
    await axiosInstance.post<CreateTeamResponse>(
      "/admin/team/create",
      payload
    );

  return response.data;
};

/* ========================= Get Teams ========================= */

const getTeams = async (
  query: TeamListQuery = {}
): Promise<GetTeamsResponse> => {
  const response =
    await axiosInstance.get<GetTeamsResponse>(
      "/admin/team/list",
      {
        params: query,
      }
    );

  return response.data;
};

/* ========================= Get Trash Teams ========================= */

const getTrashTeams = async (
  query: TeamListQuery = {}
): Promise<GetTeamsResponse> => {
  const response =
    await axiosInstance.get<GetTeamsResponse>(
      "/admin/team/trash",
      {
        params: query,
      }
    );

  return response.data;
};

/* ========================= Get Team Details ========================= */

const getTeam = async (
  uuid: string
): Promise<GetTeamResponse> => {
  const response =
    await axiosInstance.get<GetTeamResponse>(
      `/admin/team/list/${uuid}`
    );

  return response.data;
};

/* ========================= Update Team ========================= */

const updateTeam = async (
  uuid: string,
  payload: UpdateTeamPayload
): Promise<UpdateTeamResponse> => {
  const response =
    await axiosInstance.patch<UpdateTeamResponse>(
      `/admin/team/update/${uuid}`,
      payload
    );

  return response.data;
};

/* ========================= Update Team Status ========================= */

const updateTeamStatus = async (
  uuid: string,
  payload: UpdateTeamStatusPayload
): Promise<UpdateTeamStatusResponse> => {
  const response =
    await axiosInstance.patch<UpdateTeamStatusResponse>(
      `/admin/team/status/${uuid}`,
      payload
    );

  return response.data;
};

/* ========================= Delete Team (Move to Trash) ========================= */

const deleteTeam = async (
  uuid: string
): Promise<DeleteTeamResponse> => {
  const response =
    await axiosInstance.delete<DeleteTeamResponse>(
      `/admin/team/delete/${uuid}`
    );

  return response.data;
};

/* ========================= Restore Team ========================= */

const restoreTeam = async (
  uuid: string
): Promise<DeleteTeamResponse> => {
  const response =
    await axiosInstance.patch<DeleteTeamResponse>(
      `/admin/team/restore/${uuid}`
    );

  return response.data;
};

/* ========================= Permanently Delete Team ========================= */

const forceDeleteTeam = async (
  uuid: string
): Promise<DeleteTeamResponse> => {
  const response =
    await axiosInstance.delete<DeleteTeamResponse>(
      `/admin/team/permanent-delete/${uuid}`
    );

  return response.data;
};

/* ========================= Add Team Members ========================= */

const addTeamMembers = async (
  uuid: string,
  payload: AddTeamMembersPayload
): Promise<AddTeamMembersResponse> => {
  const response =
    await axiosInstance.post<AddTeamMembersResponse>(
      `/admin/team/${uuid}/members`,
      payload
    );

  return response.data;
};

/* ========================= Get Team Members ========================= */

const getTeamMembers = async (
  uuid: string
): Promise<GetTeamMembersResponse> => {
  const response =
    await axiosInstance.get<GetTeamMembersResponse>(
      `/admin/team/${uuid}/members`
    );

  return response.data;
};

/* ========================= Remove Team Member ========================= */

const removeTeamMember = async (
  uuid: string,
  employeeId: number
): Promise<RemoveTeamMemberResponse> => {
  const response =
    await axiosInstance.delete<RemoveTeamMemberResponse>(
      `/admin/team/${uuid}/members/${employeeId}`
    );

  return response.data;
};

/* ========================= Replace Team Members ========================= */

const replaceTeamMembers = async (
  uuid: string,
  payload: ReplaceTeamMembersPayload
): Promise<ReplaceTeamMembersResponse> => {
  const response =
    await axiosInstance.put<ReplaceTeamMembersResponse>(
      `/admin/team/${uuid}/members`,
      payload
    );

  return response.data;
};

/* ========================= Get Employee Teams ========================= */

const getEmployeeTeams = async (
  employeeUuid: string
): Promise<GetEmployeeTeamsResponse> => {
  const response =
    await axiosInstance.get<GetEmployeeTeamsResponse>(
      `/admin/team/employee/${employeeUuid}/teams`
    );

  return response.data;
};

/* ========================= Export ========================= */

export const teamApi = {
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
