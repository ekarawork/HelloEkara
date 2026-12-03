
import axiosInstance from "@/src/lib/axios";

import {
  LoginPayload,
  LoginResponse,
  RefreshTokenPayload,
  RefreshTokenResponse,
  LogoutResponse,
  ResendFirstLoginOtpPayload,
  ResendFirstLoginOtpResponse,
  CompleteFirstLoginPayload,
  CompleteFirstLoginResponse,
} from "@/src/types/admin/auth.types";

/* =========================================================
   LOGIN
========================================================= */

const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await axiosInstance.post<LoginResponse>(
    "/admin/auth/login",
    payload
  );

  return response.data;
};

/* =========================================================
   FIRST LOGIN - RESEND OTP
========================================================= */

const resendFirstLoginOtp = async (
  payload: ResendFirstLoginOtpPayload
): Promise<ResendFirstLoginOtpResponse> => {
  const response = await axiosInstance.post<ResendFirstLoginOtpResponse>(
    "/admin/auth/first-login/resend-otp",
    payload
  );

  return response.data;
};

/* =========================================================
   FIRST LOGIN - COMPLETE SETUP
========================================================= */

const completeFirstLogin = async (
  payload: CompleteFirstLoginPayload
): Promise<CompleteFirstLoginResponse> => {
  const response = await axiosInstance.post<CompleteFirstLoginResponse>(
    "/admin/auth/first-login/complete",
    payload
  );

  return response.data;
};

/* =========================================================
   REFRESH TOKEN
========================================================= */

const refreshToken = async (
  payload: RefreshTokenPayload
): Promise<RefreshTokenResponse> => {
  const response = await axiosInstance.post<RefreshTokenResponse>(
    "/admin/auth/refresh-token",
    payload
  );

  return response.data;
};

/* =========================================================
   LOGOUT
========================================================= */

const logout = async (
  payload: RefreshTokenPayload
): Promise<LogoutResponse> => {
  const response = await axiosInstance.post<LogoutResponse>(
    "/admin/auth/logout",
    payload
  );

  return response.data;
};

/* =========================================================
   LOGOUT ALL
========================================================= */

const logoutAll = async (): Promise<LogoutResponse> => {
  const response = await axiosInstance.post<LogoutResponse>(
    "/admin/auth/logout-all"
  );

  return response.data;
};

/* =========================================================
   EXPORTS
========================================================= */

export const authApi = {
  login,
  resendFirstLoginOtp,
  completeFirstLogin,
  refreshToken,
  logout,
  logoutAll,
};
