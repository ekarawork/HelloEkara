
import { authApi } from "@/src/api/admin/auth.api";

import {
  LoginPayload,
  LoginResultData,
  LoginResponseData,
  RefreshTokenPayload,
  RefreshTokenResponseData,
  ResendFirstLoginOtpPayload,
  CompleteFirstLoginPayload,
  CompleteFirstLoginResponse,
} from "@/src/types/admin/auth.types";

import {
  saveAccessToken,
  saveRefreshToken,
  saveUser,
  clearAuth,
  getRefreshToken,
} from "@/src/utils/storage";

/* =========================================================
   SAVE AUTH SESSION
========================================================= */

const saveAuthSession = (data: LoginResponseData): void => {
  saveAccessToken(data.accessToken);
  saveRefreshToken(data.refreshToken);
  saveUser(data.user);
};

/* =========================================================
   LOGIN
========================================================= */

const login = async (
  payload: LoginPayload
): Promise<LoginResultData> => {
  const response = await authApi.login(payload);

  if (!response.success || !response.data) {
    throw new Error(response.message || "Login failed.");
  }

  const data = response.data;

  // First login: Do not save JWT or user session.
  if ("requires_first_login_setup" in data) {
    return data;
  }

  // Normal login: Save authenticated session.
  saveAuthSession(data);

  return data;
};

/* =========================================================
   FIRST LOGIN - RESEND OTP
========================================================= */

const resendFirstLoginOtp = async (
  payload: ResendFirstLoginOtpPayload
): Promise<void> => {
  const response = await authApi.resendFirstLoginOtp(payload);

  if (!response.success) {
    throw new Error(
      response.message || "Unable to resend OTP."
    );
  }
};

/* =========================================================
   FIRST LOGIN - COMPLETE SETUP
========================================================= */

const completeFirstLogin = async (
  payload: CompleteFirstLoginPayload
): Promise<LoginResponseData> => {
  const response = await authApi.completeFirstLogin(payload);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "First login setup failed."
    );
  }

  // Save tokens only after successful OTP verification
  // and password setup.
  saveAuthSession(response.data);

  return response.data;
};

/* =========================================================
   REFRESH TOKEN
========================================================= */

const refreshToken = async (
  payload: RefreshTokenPayload
): Promise<RefreshTokenResponseData> => {
  const response = await authApi.refreshToken(payload);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Token refresh failed."
    );
  }

  const {
    accessToken,
    refreshToken: newRefreshToken,
  } = response.data;

  saveAccessToken(accessToken);
  saveRefreshToken(newRefreshToken);

  return response.data;
};

/* =========================================================
   LOGOUT
========================================================= */

const logout = async (): Promise<boolean> => {
  const refreshToken = getRefreshToken();

  try {
    if (refreshToken) {
      await authApi.logout({ refreshToken });
    }

    return true;
  } catch {
    return false;
  } finally {
    clearAuth();
  }
};

/* =========================================================
   LOGOUT ALL
========================================================= */

const logoutAll = async (): Promise<void> => {
  try {
    await authApi.logoutAll();
  } finally {
    clearAuth();
  }
};

/* =========================================================
   EXPORTS
========================================================= */

export const authService = {
  login,
  resendFirstLoginOtp,
  completeFirstLogin,
  refreshToken,
  logout,
  logoutAll,
};
