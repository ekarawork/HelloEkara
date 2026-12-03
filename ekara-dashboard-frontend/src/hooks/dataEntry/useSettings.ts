
"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
  getDataEntryProfile,
  updateDataEntryProfile,
  changeDataEntryPassword,
} from "@/src/services/dataEntry/settings.service";

import type {
  DataEntryProfile,
  UpdateDataEntryProfilePayload,
  ChangeDataEntryPasswordPayload,
} from "@/src/types/dataEntry/settings.types";

/* =========================================================
   HOOK
========================================================= */

export const useSettings = () => {
  const [profile, setProfile] =
    useState<DataEntryProfile | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =======================================================
     GET DATA ENTRY PROFILE
  ======================================================= */

  const fetchDataEntryProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const data = await getDataEntryProfile();

      setProfile(data);

      return data;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch Data Entry profile.";

      setError(message);

      toast.error("Failed to load profile", {
        description: message,
      });

      /*
       * Do not throw the error here.
       *
       * This function is called from useEffect().
       * Throwing the error can cause the Next.js
       * runtime error overlay when the backend
       * is unavailable.
       */

      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* =======================================================
     UPDATE DATA ENTRY PROFILE
  ======================================================= */

  const updateProfile = useCallback(
    async (payload: UpdateDataEntryProfilePayload) => {
      try {
        setIsUpdating(true);
        setError(null);

        const data =
          await updateDataEntryProfile(payload);

        setProfile(data);

        toast.success("Profile updated successfully", {
          description:
            "Your Data Entry profile has been updated successfully.",
        });

        return data;
      } catch (error: any) {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to update Data Entry profile.";

        setError(message);

        toast.error("Profile update failed", {
          description: message,
        });

        /*
         * Keep throwing here because
         * DataEntryProfileForm handles
         * the submit error.
         */

        throw error;
      } finally {
        setIsUpdating(false);
      }
    },
    []
  );

  /* =======================================================
     CHANGE DATA ENTRY PASSWORD
  ======================================================= */

  const changePassword = useCallback(
    async (payload: ChangeDataEntryPasswordPayload) => {
      try {
        setIsUpdating(true);
        setError(null);

        await changeDataEntryPassword(payload);

        toast.success("Password updated successfully", {
          description:
            "Your Data Entry account password has been updated successfully.",
        });

        return true;
      } catch (error: any) {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to update Data Entry password.";

        setError(message);

        toast.error("Password update failed", {
          description: message,
        });

        /*
         * Keep throwing here because
         * ChangePasswordForm handles
         * the submit error.
         */

        throw error;
      } finally {
        setIsUpdating(false);
      }
    },
    []
  );

  /* =======================================================
     CLEAR ERROR
  ======================================================= */

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /* =======================================================
     RETURN
  ======================================================= */

  return {
    profile,

    isLoading,
    isUpdating,

    error,

    fetchDataEntryProfile,
    updateProfile,
    changePassword,

    clearError,
  };
};

export default useSettings;
