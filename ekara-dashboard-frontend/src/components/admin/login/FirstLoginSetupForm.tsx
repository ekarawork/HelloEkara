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
  Sparkles,
} from "lucide-react";

import { Poppins } from "next/font/google";

import { authService } from "@/src/services/admin/auth.service";
import { AuthUser } from "@/src/types/admin/auth.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   CONSTANTS
========================================================= */

const FIRST_LOGIN_SETUP_KEY = "ekara_first_login_setup";
const RESEND_COOLDOWN = 60;

interface FirstLoginSetupData {
  setup_token: string;
  email: string;
  remember_me: boolean;
}

/* =========================================================
   COMPONENT
========================================================= */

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
     INPUT HANDLERS
  ========================================================= */

  const handleOtpChange = (value: string) => {
    setOtp(value.replace(/\D/g, "").slice(0, 6));

    if (error) {
      setError(null);
    }
  };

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
      <div
        className={`${poppins.className} relative z-10 flex min-h-screen items-center justify-center bg-[#F8FAFF]`}
      >
        <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-indigo-100 border-t-[#2E3192]" />
      </div>
    );
  }

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div
      className={`${poppins.className} relative z-10 flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#F5F7FF] px-4 py-6 sm:px-6 sm:py-8 lg:px-8`}
    >
      {/* BACKGROUND DECORATION */}

      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/30 blur-[100px]" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-200/30 blur-[100px]" />

      {/* MAIN CARD */}

      <div className="relative mx-auto flex w-full max-w-[1120px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_25px_80px_rgba(30,41,100,0.12)] sm:rounded-3xl lg:min-h-[690px] lg:flex-row">

        {/* LEFT SIDE - BRANDING */}

        <div className="relative flex min-h-[260px] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#17195E] via-[#25277F] to-[#2E3192] px-6 py-9 text-white sm:min-h-[290px] lg:min-h-[690px] lg:w-[43%] lg:px-10 lg:py-12">

          {/* GLOW EFFECTS */}

          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-400/20 blur-[90px]" />

          <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-400/20 blur-[100px]" />

          <div className="pointer-events-none absolute right-0 top-0 h-full w-1 bg-gradient-to-b from-blue-300 via-indigo-300 to-transparent opacity-60" />

          {/* DECORATIVE CIRCLES */}

          <div className="pointer-events-none absolute right-[-75px] top-[-75px] h-56 w-56 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute right-[-45px] top-[-45px] h-40 w-40 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute bottom-[-100px] left-[-80px] h-64 w-64 rounded-full border border-white/10" />

          {/* BRAND CONTENT */}

          <div className="relative z-10 flex max-w-md flex-col items-center text-center">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-md">
              <Sparkles size={14} className="text-blue-200" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-100">
                Welcome to Ekara
              </span>
            </div>

            <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Ekara<span className="text-blue-300">.</span>
            </h1>

            <div className="mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-blue-300 to-indigo-200" />

            <p className="mt-5 max-w-[300px] text-sm leading-7 text-indigo-100/90 sm:text-[15px]">
              Your workspace, your progress, and your business
              operations — all in one secure place.
            </p>

            {/* SECURITY ICON */}

            <div className="mt-9 flex h-[76px] w-[76px] items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-blue-100 shadow-xl shadow-indigo-950/20 backdrop-blur-md">
              <ShieldCheck size={39} strokeWidth={1.5} />
            </div>

            <h3 className="mt-5 text-base font-semibold text-white">
              Secure Account Verification
            </h3>

            <p className="mt-2 max-w-[260px] text-xs leading-6 text-indigo-200/80">
              Protect your account with an additional layer of
              email verification and password security.
            </p>

          </div>

          {/* LEFT FOOTER */}

          <div className="relative z-10 mt-9 hidden items-center gap-2 text-[10px] font-medium tracking-wide text-indigo-200/70 lg:absolute lg:bottom-8 lg:flex">
            <ShieldCheck size={14} />
            Your security matters to us.
          </div>

        </div>

        {/* RIGHT SIDE - FORM */}

        <div className="relative flex w-full flex-1 items-center justify-center px-5 py-9 sm:px-9 sm:py-11 md:px-12 lg:w-[57%] lg:px-14 lg:py-12">

          {/* FORM BACKGROUND DECORATION */}

          <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-indigo-100/50 blur-3xl" />

          <div className="relative w-full max-w-[420px]">

            {/* HEADING */}

            <div className="mb-7">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                <KeyRound size={23} strokeWidth={1.8} />
              </div>

              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#2E3192]">
                Account Security
              </p>

              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
                Complete Your Setup
              </h2>

              <p className="mt-2 text-[12px] leading-6 text-slate-500 sm:text-[13px]">
                Verify your email and create a new password
                to activate your account.
              </p>

            </div>

            {/* EMAIL INFORMATION */}

            <div className="mb-6 flex items-start gap-3 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/90 to-blue-50/60 px-4 py-3.5">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                <Mail size={17} />
              </div>

              <div className="min-w-0 pt-0.5">
                <p className="text-[10px] font-medium text-slate-500">
                  Verification code sent to
                </p>

                <p className="mt-1 break-all text-[12px] font-semibold text-slate-800 sm:text-[13px]">
                  {setupData.email}
                </p>
              </div>

            </div>

            {/* ERROR */}

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] leading-5 text-red-600">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold">
                  !
                </span>

                <span>{error}</span>
              </div>
            )}

            {/* FORM */}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* OTP */}

              <div>

                <label
                  htmlFor="otp"
                  className="mb-2 block text-[12px] font-semibold text-slate-700"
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
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-center text-lg font-bold tracking-[0.5em] text-slate-900 outline-none transition-all placeholder:text-[12px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <div className="mt-2 flex items-center justify-between gap-3">

                  <p className="text-[10px] text-slate-400 sm:text-xs">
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
                    className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-[#2E3192] transition-colors hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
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
                  className="mb-2 block text-[12px] font-semibold text-slate-700"
                >
                  New Password
                </label>

                <div className="group relative">

                  <LockKeyhole
                    size={18}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#2E3192]"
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
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-12 text-[12px] text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60"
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
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-indigo-50 hover:text-[#2E3192]"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>

                <p className="mt-1.5 text-[10px] text-slate-400">
                  Use at least 8 characters.
                </p>

              </div>

              {/* CONFIRM PASSWORD */}

              <div>

                <label
                  htmlFor="confirm-password"
                  className="mb-2 block text-[12px] font-semibold text-slate-700"
                >
                  Confirm New Password
                </label>

                <div className="group relative">

                  <LockKeyhole
                    size={18}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#2E3192]"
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
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-12 text-[12px] text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-indigo-200 focus:border-[#2E3192] focus:bg-white focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60"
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
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-indigo-50 hover:text-[#2E3192]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>

              </div>

              {/* SUBMIT BUTTON */}

              <button
                type="submit"
                disabled={isLoading || !setupData}
                className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#25277F] to-[#2E3192] px-5 text-[12px] font-semibold text-white shadow-[0_9px_22px_rgba(46,49,146,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:from-[#1D1F6E] hover:to-[#25277F] hover:shadow-[0_13px_28px_rgba(46,49,146,0.30)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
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
                      size={17}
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
                className="mx-auto flex items-center gap-2 text-[12px] font-semibold text-slate-500 transition-colors hover:text-[#2E3192] lg:mx-0"
              >
                <ArrowLeft size={15} />
                Back to Login
              </button>

            </div>

            {/* FOOTER */}

            <div className="mt-6 text-center lg:text-left">
              <p className="text-[10px] font-medium text-slate-400">
                © {new Date().getFullYear()} Ekara. All rights reserved.
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}