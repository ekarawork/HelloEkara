
"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { teamService } from "@/src/services/admin/team.service";

import {
  AddTeamMembersPayload,
  CreateTeamPayload,
  Team,
  TeamListQuery,
  TeamListResponseData,
  UpdateTeamPayload,
  UpdateTeamStatusPayload,
} from "@/src/types/admin/team.types";

/* ========================= Hook Return Type ========================= */

interface UseTeamsReturn {
  createTeam: (
    payload: CreateTeamPayload
  ) => Promise<Team | null>;

  getTeams: (
    query?: TeamListQuery
  ) => Promise<TeamListResponseData | null>;

  getTeam: (
    uuid: string
  ) => Promise<Team | null>;

  addTeamMembers: (
  uuid: string,
  payload: AddTeamMembersPayload
) => Promise<Team | null>;

  updateTeam: (
    uuid: string,
    payload: UpdateTeamPayload
  ) => Promise<Team | null>;

  updateTeamStatus: (
    uuid: string,
    payload: UpdateTeamStatusPayload
  ) => Promise<Team | null>;

  deleteTeam: (
    uuid: string
  ) => Promise<boolean>;

  getTrashTeams: (
    query?: TeamListQuery
  ) => Promise<TeamListResponseData | null>;

  restoreTeam: (
    uuid: string
  ) => Promise<boolean>;

  forceDeleteTeam: (
    uuid: string
  ) => Promise<boolean>;

  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

/* ========================= Error Helper ========================= */

const getErrorMessage = (
  error: unknown,
  fallbackMessage: string
): string => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    if (response?.data?.message) {
      return response.data.message;
    }
  }

  if (
    error instanceof Error &&
    error.message
  ) {
    return error.message;
  }

  return fallbackMessage;
};

/* ========================= Hook ========================= */

const useTeams = (): UseTeamsReturn => {
  const [isLoading, setIsLoading] =
    useState<boolean>(false);

  const [error, setError] =
    useState<string | null>(null);

  /* ========================= Create Team ========================= */

  const createTeam = useCallback(
    async (
      payload: CreateTeamPayload
    ): Promise<Team | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await teamService.createTeam(payload);

        toast.success(
          "Team created successfully",
          {
            description:
              "The new team has been created successfully.",
          }
        );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to create team. Please try again."
        );

        setError(message);

        toast.error(
          "Team creation failed",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Teams ========================= */

  const getTeams = useCallback(
    async (
      query?: TeamListQuery
    ): Promise<TeamListResponseData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await teamService.getTeams(query);

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch teams."
        );

        setError(message);

        toast.error(
          "Failed to load teams",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Team Details ========================= */

  const getTeam = useCallback(
    async (
      uuid: string
    ): Promise<Team | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await teamService.getTeam(uuid);

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch team details."
        );

        setError(message);

        toast.error(
          "Failed to load team",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Update Team ========================= */

  const updateTeam = useCallback(
    async (
      uuid: string,
      payload: UpdateTeamPayload
    ): Promise<Team | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await teamService.updateTeam(
            uuid,
            payload
          );

        toast.success(
          "Team updated successfully",
          {
            description:
              "The team information has been updated.",
          }
        );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to update team."
        );

        setError(message);

        toast.error(
          "Team update failed",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Update Team Status ========================= */

  const updateTeamStatus = useCallback(
    async (
      uuid: string,
      payload: UpdateTeamStatusPayload
    ): Promise<Team | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await teamService.updateTeamStatus(
            uuid,
            payload
          );

        toast.success(
          "Team status updated",
          {
            description:
              "The team status has been updated successfully.",
          }
        );

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to update team status."
        );

        setError(message);

        toast.error(
          "Status update failed",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Delete Team ========================= */

  const deleteTeam = useCallback(
    async (
      uuid: string
    ): Promise<boolean> => {
      try {
        setIsLoading(true);
        setError(null);

        await teamService.deleteTeam(uuid);

        toast.success(
          "Team moved to trash",
          {
            description:
              "The team has been moved to trash successfully.",
          }
        );

        return true;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to delete team."
        );

        setError(message);

        toast.error(
          "Team deletion failed",
          {
            description: message,
          }
        );

        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Get Trash Teams ========================= */

  const getTrashTeams = useCallback(
    async (
      query?: TeamListQuery
    ): Promise<TeamListResponseData | null> => {
      try {
        setIsLoading(true);
        setError(null);

        const data =
          await teamService.getTrashTeams(query);

        return data;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to fetch deleted teams."
        );

        setError(message);

        toast.error(
          "Failed to load trash",
          {
            description: message,
          }
        );

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Restore Team ========================= */

  const restoreTeam = useCallback(
    async (
      uuid: string
    ): Promise<boolean> => {
      try {
        setIsLoading(true);
        setError(null);

        await teamService.restoreTeam(uuid);

        toast.success(
          "Team restored successfully",
          {
            description:
              "The team has been restored successfully.",
          }
        );

        return true;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to restore team."
        );

        setError(message);

        toast.error(
          "Team restoration failed",
          {
            description: message,
          }
        );

        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Permanently Delete Team ========================= */

  const forceDeleteTeam = useCallback(
    async (
      uuid: string
    ): Promise<boolean> => {
      try {
        setIsLoading(true);
        setError(null);

        await teamService.forceDeleteTeam(uuid);

        toast.success(
          "Team permanently deleted",
          {
            description:
              "The team has been permanently deleted.",
          }
        );

        return true;
      } catch (error: unknown) {
        const message = getErrorMessage(
          error,
          "Unable to permanently delete team."
        );

        setError(message);

        toast.error(
          "Permanent deletion failed",
          {
            description: message,
          }
        );

        return false;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ========================= Add Team Members ========================= */

const addTeamMembers = useCallback(
  async (
    uuid: string,
    payload: AddTeamMembersPayload
  ): Promise<Team | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const data = await teamService.addTeamMembers(
        uuid,
        payload
      );

      toast.success("Team members added successfully", {
        description: "Selected employees have been added to the team.",
      });

      return data;
    } catch (error: unknown) {
      const message = getErrorMessage(
        error,
        "Unable to add team members."
      );

      setError(message);

      toast.error("Failed to add team members", {
        description: message,
      });

      return null;
    } finally {
      setIsLoading(false);
    }
  },
  []
);

  /* ========================= Clear Error ========================= */

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  /* ========================= Return ========================= */

  return {
    createTeam,
    getTeams,
    getTeam,
    updateTeam,
    updateTeamStatus,
    deleteTeam,
    getTrashTeams,
    restoreTeam,
    addTeamMembers,
    forceDeleteTeam,
    isLoading,
    error,
    clearError,
  };
};

export default useTeams;
