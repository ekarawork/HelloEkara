
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authService } from "@/src/services/admin/auth.service";
import {
  LoginPayload,
  FirstLoginRequiredData,
} from "@/src/types/admin/auth.types";

import { getUser } from "@/src/utils/storage";

interface UseLoginReturn {
  login: (payload: LoginPayload) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

const FIRST_LOGIN_SETUP_KEY = "ekara_first_login_setup";

const useLogin = (): UseLoginReturn => {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* =========================================================
     LOGIN
  ========================================================= */

  const login = async (
    payload: LoginPayload
  ): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await authService.login(payload);

      // First-time login: Store temporary setup details.
      // Existing EMPLOYEE / CLIENT flow remains unchanged.
      if ("requires_first_login_setup" in response) {
        const setupData: FirstLoginRequiredData = response;

        if (
          !setupData.setup_token ||
          !setupData.email
        ) {
          throw new Error(
            "Invalid first login setup response."
          );
        }

        sessionStorage.setItem(
          FIRST_LOGIN_SETUP_KEY,
          JSON.stringify({
            setup_token: setupData.setup_token,
            email: setupData.email,
            remember_me: setupData.remember_me,
          })
        );

        toast.success("Verification code sent", {
          description: `Please check your email: ${setupData.email}`,
        });

        router.replace("/admin/first-login-setup");

        return true;
      }

      // Normal login
      const user = getUser();

      if (!user) {
        throw new Error("User information not found.");
      }

      toast.success("Login successful", {
        description: `Welcome back to ${user.first_name} ${user.last_name ?? ""}.`,
      });

      switch (user.role) {
        case "SUPER_ADMIN":
        case "ADMIN":
          router.replace("/admin/dashboard");
          break;

        case "DATA_ENTRY":
          router.replace("/data-entry/dashboard");
          break;

        case "CLIENT":
          router.replace("/client/dashboard");
          break;

        case "EMPLOYEE":
          router.replace("/employee/dashboard");
          break;

        default:
          throw new Error("Invalid user role.");
      }

      return true;
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to login. Please try again.";

      setError(message);

      toast.error("Login failed", {
        description: message,
      });

      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /* =========================================================
     CLEAR ERROR
  ========================================================= */

  const clearError = (): void => {
    setError(null);
  };

  /* =========================================================
     LOGOUT
  ========================================================= */

  const logout = async (): Promise<void> => {
    try {
      setIsLoading(true);

      await authService.logout();

      toast.success("Logged out successfully", {
        description: "You have been logged out successfully.",
      });
    } catch (error: any) {
      console.error("Logout API error:", error);

      const isNetworkError =
        !error?.response ||
        error?.code === "ERR_NETWORK" ||
        error?.message === "Network Error";

      if (isNetworkError) {
        toast.warning("Network error", {
          description:
            "Unable to connect to the server. You have been logged out locally.",
        });
      } else {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "Logout failed.";

        toast.error("Logout failed", {
          description: message,
        });
      }
    } finally {
      setIsLoading(false);
      router.replace("/");
    }
  };

  return {
    login,
    logout,
    isLoading,
    error,
    clearError,
  };
};

export default useLogin;
