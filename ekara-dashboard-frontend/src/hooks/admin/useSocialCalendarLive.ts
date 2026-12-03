
"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { socialCalendarLiveService } from "@/src/services/admin/socialCalendarLive.service";

import type {
  CreateSocialCalendarLivePayload,
  SocialCalendarLive,
  SocialCalendarLiveListQuery,
  SocialCalendarLiveListResponseData,
  UpdateSocialCalendarLivePayload,
  UpdateSocialCalendarLiveStatusPayload,
} from "@/src/types/admin/socialCalendarLive.types";

/* =========================================================
   HOOK RETURN TYPE
========================================================= */

interface UseSocialCalendarLiveReturn {
  createLive: (
    payload: CreateSocialCalendarLivePayload
  ) => Promise<SocialCalendarLive | null>;

  getLives: (
    query?: SocialCalendarLiveListQuery
  ) => Promise<SocialCalendarLiveListResponseData | null>;

  getLive: (
    liveUuid: string
  ) => Promise<SocialCalendarLive | null>;

  updateLive: (
    liveUuid: string,
    payload: UpdateSocialCalendarLivePayload
  ) => Promise<SocialCalendarLive | null>;

  updateLiveStatus: (
    liveUuid: string,
    payload: UpdateSocialCalendarLiveStatusPayload
  ) => Promise<SocialCalendarLive | null>;

  markLiveAsOverdue: (
    liveUuid: string
  ) => Promise<SocialCalendarLive | null>;

  deleteLive: (
    liveUuid: string
  ) => Promise<boolean>;

  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

/* =========================================================
   ERROR HELPER
========================================================= */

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

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
};

/* =========================================================
   HOOK
========================================================= */

const useSocialCalendarLive =
  (): UseSocialCalendarLiveReturn => {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    /* ========================= Create Live ========================= */

    const createLive = useCallback(
      async (
        payload: CreateSocialCalendarLivePayload
      ): Promise<SocialCalendarLive | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await socialCalendarLiveService.createLive(payload);

          toast.success("Live created successfully", {
            description:
              "The social calendar live has been assigned successfully.",
          });

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to create live. Please try again."
          );

          setError(message);

          toast.error("Live creation failed", {
            description: message,
          });

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* ========================= Get Lives ========================= */

    const getLives = useCallback(
      async (
        query?: SocialCalendarLiveListQuery
      ): Promise<SocialCalendarLiveListResponseData | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await socialCalendarLiveService.getLives(query);

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to fetch social calendar lives."
          );

          setError(message);

          toast.error("Failed to load lives", {
            description: message,
          });

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* ========================= Get Live Details ========================= */

    const getLive = useCallback(
      async (
        liveUuid: string
      ): Promise<SocialCalendarLive | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await socialCalendarLiveService.getLive(liveUuid);

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to fetch social calendar live details."
          );

          setError(message);

          toast.error("Failed to load live", {
            description: message,
          });

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* ========================= Update Live ========================= */

    const updateLive = useCallback(
      async (
        liveUuid: string,
        payload: UpdateSocialCalendarLivePayload
      ): Promise<SocialCalendarLive | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await socialCalendarLiveService.updateLive(
              liveUuid,
              payload
            );

          toast.success("Live updated successfully", {
            description:
              "The social calendar live details have been updated successfully.",
          });

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to update social calendar live."
          );

          setError(message);

          toast.error("Live update failed", {
            description: message,
          });

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* ========================= Update Live Status ========================= */

    const updateLiveStatus = useCallback(
      async (
        liveUuid: string,
        payload: UpdateSocialCalendarLiveStatusPayload
      ): Promise<SocialCalendarLive | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await socialCalendarLiveService.updateLiveStatus(
              liveUuid,
              payload
            );

          toast.success("Live status updated successfully", {
            description:
              `The live status has been changed to ${payload.status}.`,
          });

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to update social calendar live status."
          );

          setError(message);

          toast.error("Status update failed", {
            description: message,
          });

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* ========================= Mark Live As Overdue ========================= */

    const markLiveAsOverdue = useCallback(
      async (
        liveUuid: string
      ): Promise<SocialCalendarLive | null> => {
        try {
          setIsLoading(true);
          setError(null);

          const data =
            await socialCalendarLiveService.markLiveAsOverdue(
              liveUuid
            );

          toast.success("Live marked as overdue", {
            description:
              "The social calendar live has been marked as overdue.",
          });

          return data;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to mark social calendar live as overdue."
          );

          setError(message);

          toast.error("Overdue update failed", {
            description: message,
          });

          return null;
        } finally {
          setIsLoading(false);
        }
      },
      []
    );

    /* ========================= Delete Live ========================= */

    const deleteLive = useCallback(
      async (
        liveUuid: string
      ): Promise<boolean> => {
        try {
          setIsLoading(true);
          setError(null);

          await socialCalendarLiveService.deleteLive(liveUuid);

          toast.success("Live deleted successfully", {
            description:
              "The social calendar live has been permanently deleted.",
          });

          return true;
        } catch (error: unknown) {
          const message = getErrorMessage(
            error,
            "Unable to delete social calendar live."
          );

          setError(message);

          toast.error("Live deletion failed", {
            description: message,
          });

          return false;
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
      createLive,
      getLives,
      getLive,
      updateLive,
      updateLiveStatus,
      markLiveAsOverdue,
      deleteLive,
      isLoading,
      error,
      clearError,
    };
  };

export default useSocialCalendarLive;
