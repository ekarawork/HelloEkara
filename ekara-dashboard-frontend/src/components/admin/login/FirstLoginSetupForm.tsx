
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { authService } from "@/src/services/admin/auth.service";
import { AuthUser } from "@/src/types/admin/auth.types";

const FIRST_LOGIN_SETUP_KEY = "ekara_first_login_setup";
const RESEND_COOLDOWN = 60;

interface FirstLoginSetupData {
  setup_token: string;
  email: string;
  remember_me: boolean;
}

export default function FirstLoginSetupForm() {
  const router = useRouter();

  const [setupData, setSetupData] =
    useState<FirstLoginSetupData | null>(null);

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const [resendCountdown, setResendCountdown] =
    useState(RESEND_COOLDOWN);

  const [error, setError] = useState<string | null>(null);

  /* =========================================================
     LOAD FIRST LOGIN SETUP DATA
  ========================================================= */

  useEffect(() => {
    const storedData = sessionStorage.getItem(
      FIRST_LOGIN_SETUP_KEY
    );

    if (!storedData) {
      toast.error("First login session not found.", {
        description: "Please login again to continue.",
      });

      router.replace("/");
      return;
    }

    try {
      const parsedData: FirstLoginSetupData =
        JSON.parse(storedData);

      if (
        !parsedData.setup_token ||
        !parsedData.email
      ) {
        throw new Error("Invalid setup session.");
      }

      setSetupData(parsedData);
    } catch {
      sessionStorage.removeItem(FIRST_LOGIN_SETUP_KEY);

      toast.error("Invalid setup session.", {
        description: "Please login again.",
      });

      router.replace("/");
    }
  }, [router]);

  /* =========================================================
     RESEND OTP COUNTDOWN
  ========================================================= */

  useEffect(() => {
    if (resendCountdown <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setResendCountdown((previous) =>
        Math.max(previous - 1, 0)
      );
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [resendCountdown]);

  /* =========================================================
     VERIFY OTP AND COMPLETE FIRST LOGIN
  ========================================================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError(null);

    if (!setupData) {
      setError("First login session not found.");
      return;
    }

    if (!/^[0-9]{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (newPassword.length > 128) {
      setError("Password must not exceed 128 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await authService.completeFirstLogin({
        setup_token: setupData.setup_token,
        otp,
        new_password: newPassword,
      });

      sessionStorage.removeItem(FIRST_LOGIN_SETUP_KEY);

      const user: AuthUser = response.user;

      toast.success("Account setup completed!", {
        description: "Your password has been updated successfully.",
      });

      switch (user.role) {
        case "SUPER_ADMIN":
        case "ADMIN":
          router.replace("/admin/dashboard");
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
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to complete account setup.";

      setError(message);

      toast.error("Verification failed", {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  /* =========================================================
     RESEND OTP
  ========================================================= */

  const handleResendOtp = async () => {
    if (!setupData || resendCountdown > 0 || isResending) {
      return;
    }

    try {
      setIsResending(true);
      setError(null);

      await authService.resendFirstLoginOtp({
        setup_token: setupData.setup_token,
      });

      setOtp("");
      setResendCountdown(RESEND_COOLDOWN);

      toast.success("OTP sent successfully.", {
        description: "Please check your registered email address.",
      });
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to resend OTP.";

      setError(message);

      toast.error("OTP resend failed", {
        description: message,
      });
    } finally {
      setIsResending(false);
    }
  };

  /* =========================================================
     OTP INPUT
  ========================================================= */

  const handleOtpChange = (value: string) => {
    setOtp(value.replace(/\D/g, "").slice(0, 6));

    if (error) {
      setError(null);
    }
  };

  /* =========================================================
     PASSWORD INPUT
  ========================================================= */

  const handlePasswordChange = (value: string) => {
    setNewPassword(value);

    if (error) {
      setError(null);
    }
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);

    if (error) {
      setError(null);
    }
  };

  /* =========================================================
     LOADING STATE
  ========================================================= */

  if (!setupData) {
    return (
      <div className="relative z-10 flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-200 border-t-blue-900" />
      </div>
    );
  }

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="relative z-10 w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="mx-auto flex w-full max-w-[1080px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.10)] sm:rounded-3xl lg:flex-row">

        {/* LEFT SIDE - BRANDING */}

        <div className="relative flex min-h-[220px] w-full flex-col items-center justify-center overflow-hidden bg-white px-6 py-8 text-slate-900 sm:min-h-[260px] lg:min-h-[620px] lg:w-[43%] lg:px-10 lg:py-12">

          <div className="pointer-events-none absolute -left-20 -top-20 h-[260px] w-[260px] rounded-full bg-blue-700/18 blur-[80px] lg:-left-32 lg:-top-32 lg:h-[420px] lg:w-[420px] lg:blur-[110px]" />

          <div className="pointer-events-none absolute -bottom-20 -right-20 h-[280px] w-[280px] rounded-full bg-blue-600/16 blur-[85px] lg:-bottom-36 lg:-right-32 lg:h-[460px] lg:w-[460px] lg:blur-[120px]" />

          <div className="relative z-10 flex max-w-md flex-col items-center text-center">

            <h1 className="text-4xl font-extrabold tracking-tight text-blue-900 sm:text-5xl md:text-6xl lg:text-7xl">
              Ekara
            </h1>

            <p className="mt-3 max-w-[260px] text-sm leading-6 text-slate-500">
              Secure your account and get started with your Ekara dashboard.
            </p>

            <div className="mt-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-900 shadow-sm">
              <ShieldCheck size={34} strokeWidth={1.6} />
            </div>

            <p className="mt-5 text-sm font-semibold text-blue-900">
              Secure Account Verification
            </p>

          </div>
        </div>

        {/* RIGHT SIDE - OTP SETUP */}

        <div className="relative flex w-full flex-1 items-center justify-center px-5 py-8 sm:px-8 sm:py-10 md:px-12 md:py-12 lg:w-[57%] lg:px-12 lg:py-14">

          <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue-100/50 blur-3xl" />

          <div className="relative w-full max-w-[410px]">

            {/* HEADING */}

            <div className="mb-7 text-center lg:text-left">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-900">
                <KeyRound size={23} />
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
                Complete Your Setup
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Verify your email and create a new password to activate your account.
              </p>

            </div>

            {/* EMAIL INFORMATION */}

            <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3">

              <Mail
                size={19}
                className="mt-0.5 shrink-0 text-blue-800"
              />

              <div className="min-w-0">
                <p className="text-xs text-slate-500">
                  Verification code sent to
                </p>

                <p className="mt-0.5 break-all text-sm font-semibold text-slate-800">
                  {setupData.email}
                </p>
              </div>

            </div>

            {/* ERROR */}

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* FORM */}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* OTP */}

              <div>

                <label
                  htmlFor="otp"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Verification Code
                </label>

                <input
                  id="otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(event) =>
                    handleOtpChange(event.target.value)
                  }
                  placeholder="Enter 6-digit OTP"
                  disabled={isLoading}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 text-center text-lg font-bold tracking-[0.5em] text-slate-900 outline-none transition-all placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <div className="mt-2 flex items-center justify-between gap-3">

                  <p className="text-xs text-slate-400">
                    OTP expires in 5 minutes.
                  </p>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={
                      isLoading ||
                      isResending ||
                      resendCountdown > 0
                    }
                    className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-blue-900 transition-colors hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <RefreshCw
                      size={13}
                      className={isResending ? "animate-spin" : ""}
                    />

                    {isResending
                      ? "Sending..."
                      : resendCountdown > 0
                        ? `Resend in ${resendCountdown}s`
                        : "Resend OTP"}
                  </button>

                </div>

              </div>

              {/* NEW PASSWORD */}

              <div>

                <label
                  htmlFor="new-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  New Password
                </label>

                <div className="group relative">

                  <LockKeyhole
                    size={19}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-600"
                  />

                  <input
                    id="new-password"
                    name="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) =>
                      handlePasswordChange(event.target.value)
                    }
                    placeholder="Create new password"
                    disabled={isLoading}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-11 pr-12 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    disabled={isLoading}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>

                <p className="mt-1.5 text-xs text-slate-400">
                  Use at least 8 characters.
                </p>

              </div>

              {/* CONFIRM PASSWORD */}

              <div>

                <label
                  htmlFor="confirm-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Confirm New Password
                </label>

                <div className="group relative">

                  <LockKeyhole
                    size={19}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-600"
                  />

                  <input
                    id="confirm-password"
                    name="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) =>
                      handleConfirmPasswordChange(event.target.value)
                    }
                    placeholder="Confirm new password"
                    disabled={isLoading}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-11 pr-12 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    disabled={isLoading}
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>

              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={isLoading || !setupData}
                className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-blue-900 px-5 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(30,58,138,0.25)] transition-all duration-200 hover:bg-blue-950 hover:shadow-[0_14px_30px_rgba(30,58,138,0.30)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
              >

                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify & Set Password</span>
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </>
                )}

              </button>

            </form>

            {/* BACK TO LOGIN */}

            <div className="mt-6 border-t border-slate-100 pt-5">

              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem(FIRST_LOGIN_SETUP_KEY);
                  router.replace("/");
                }}
                disabled={isLoading}
                className="mx-auto flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-blue-900 lg:mx-0"
              >
                <ArrowLeft size={16} />
                Back to Login
              </button>

            </div>

            {/* FOOTER */}

            <div className="mt-6 text-center lg:text-left">
              <p className="text-xs text-slate-400">
                © {new Date().getFullYear()} Ekara. All rights reserved.
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
