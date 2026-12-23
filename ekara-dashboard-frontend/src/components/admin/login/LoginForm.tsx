"use client";

import { FormEvent, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Poppins } from "next/font/google";

import useLogin from "@/src/hooks/admin/useLogin";
import {
  loginSchema,
  LoginFormValues,
} from "@/src/validations/admin/login.validation";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   COMPONENT
========================================================= */

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const { login, isLoading, error, clearError } = useLogin();

  /* =========================================================
     SUBMIT
  ========================================================= */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    clearError();
    setValidationErrors({});

    const formData: LoginFormValues = {
      email,
      password,
      remember_me: rememberMe,
    };

    const validation = loginSchema.safeParse(formData);

    if (!validation.success) {
      const errors: {
        email?: string;
        password?: string;
      } = {};

      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (field === "email" || field === "password") {
          if (!errors[field]) {
            errors[field] = issue.message;
          }
        }
      });

      setValidationErrors(errors);
      return;
    }

    await login(validation.data);
  };

  /* =========================================================
     EMAIL CHANGE
  ========================================================= */

  const handleEmailChange = (value: string) => {
    setEmail(value);

    if (validationErrors.email) {
      setValidationErrors((previous) => ({
        ...previous,
        email: undefined,
      }));
    }

    if (error) {
      clearError();
    }
  };

  /* =========================================================
     PASSWORD CHANGE
  ========================================================= */

  const handlePasswordChange = (value: string) => {
    setPassword(value);

    if (validationErrors.password) {
      setValidationErrors((previous) => ({
        ...previous,
        password: undefined,
      }));
    }

    if (error) {
      clearError();
    }
  };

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

      <div className="relative mx-auto flex w-full max-w-[1120px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_25px_80px_rgba(30,41,100,0.12)] sm:rounded-3xl lg:min-h-[650px] lg:flex-row">

        {/* LEFT SIDE - BRANDING */}

        <div className="relative flex min-h-[260px] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#17195E] via-[#25277F] to-[#2E3192] px-6 py-9 text-white sm:min-h-[290px] lg:min-h-[650px] lg:w-[43%] lg:px-10 lg:py-12">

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
              Your modern dashboard experience starts here.
              Sign in to manage your workspace and keep everything
              running smoothly.
            </p>

            {/* SECURITY ICON */}

            <div className="mt-9 flex h-[76px] w-[76px] items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-blue-100 shadow-xl shadow-indigo-950/20 backdrop-blur-md">
              <ShieldCheck size={39} strokeWidth={1.5} />
            </div>

            <h3 className="mt-5 text-base font-semibold text-white">
              Secure Workspace Access
            </h3>

            <p className="mt-2 max-w-[260px] text-xs leading-6 text-indigo-200/80">
              Access your Ekara workspace through a secure
              and protected login experience.
            </p>

          </div>

          {/* LEFT FOOTER */}

          <div className="relative z-10 mt-9 hidden items-center gap-2 text-[10px] font-medium tracking-wide text-indigo-200/70 lg:absolute lg:bottom-8 lg:flex">
            <ShieldCheck size={14} />
            Your security matters to us.
          </div>

        </div>

        {/* RIGHT SIDE - LOGIN */}

        <div className="relative flex w-full flex-1 items-center justify-center px-5 py-9 sm:px-9 sm:py-11 md:px-12 lg:w-[57%] lg:px-14 lg:py-12">

          {/* BACKGROUND DECORATION */}

          <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-indigo-100/50 blur-3xl" />

          <div className="relative w-full max-w-[420px]">

            {/* HEADING */}

            <div className="mb-8">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                <LockKeyhole size={23} strokeWidth={1.8} />
              </div>

              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#2E3192]">
                Account Access
              </p>

              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
                Welcome back
              </h2>

              <p className="mt-2 text-[12px] leading-6 text-slate-500 sm:text-[13px]">
                Sign in to your Ekara dashboard to continue
                managing your workspace.
              </p>

            </div>

            {/* BACKEND ERROR */}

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

              {/* EMAIL */}

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-[12px] font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="group relative">

                  <Mail
                    size={18}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#2E3192]"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) =>
                      handleEmailChange(event.target.value)
                    }
                    placeholder="Enter your email"
                    disabled={isLoading}
                    className={`h-12 w-full rounded-xl border bg-slate-50/70 pl-11 pr-4 text-[12px] text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-indigo-200 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
                      validationErrors.email
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                        : "border-slate-200 focus:border-[#2E3192] focus:ring-indigo-500/10"
                    }`}
                  />

                </div>

                {validationErrors.email && (
                  <p className="mt-1.5 text-[11px] text-red-500">
                    {validationErrors.email}
                  </p>
                )}

              </div>

              {/* PASSWORD */}

              <div>

                <div className="mb-2 flex items-center justify-between gap-3">

                  <label
                    htmlFor="password"
                    className="block text-[12px] font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <button
                    type="button"
                    className="shrink-0 text-[11px] font-semibold text-[#2E3192] transition-colors hover:text-indigo-700"
                  >
                    Forgot password?
                  </button>

                </div>

                <div className="group relative">

                  <LockKeyhole
                    size={18}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#2E3192]"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) =>
                      handlePasswordChange(event.target.value)
                    }
                    placeholder="Enter your password"
                    disabled={isLoading}
                    className={`h-12 w-full rounded-xl border bg-slate-50/70 pl-11 pr-12 text-[12px] text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-indigo-200 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
                      validationErrors.password
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                        : "border-slate-200 focus:border-[#2E3192] focus:ring-indigo-500/10"
                    }`}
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
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-indigo-50 hover:text-[#2E3192] disabled:cursor-not-allowed"
                  >
                    {showPassword ? (
                      <EyeOff size={17} strokeWidth={1.8} />
                    ) : (
                      <Eye size={17} strokeWidth={1.8} />
                    )}
                  </button>

                </div>

                {validationErrors.password && (
                  <p className="mt-1.5 text-[11px] text-red-500">
                    {validationErrors.password}
                  </p>
                )}

              </div>

              {/* REMEMBER ME */}

              <div className="flex items-center pt-0.5">

                <label className="flex cursor-pointer items-center gap-2.5">

                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) =>
                      setRememberMe(event.target.checked)
                    }
                    disabled={isLoading}
                    className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-[#2E3192] focus:ring-indigo-500"
                  />

                  <span className="text-[12px] font-medium text-slate-600">
                    Remember me
                  </span>

                </label>

              </div>

              {/* SIGN IN BUTTON */}

              <button
                type="submit"
                disabled={isLoading}
                className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#25277F] to-[#2E3192] px-5 text-[12px] font-semibold text-white shadow-[0_9px_22px_rgba(46,49,146,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:from-[#1D1F6E] hover:to-[#25277F] hover:shadow-[0_13px_28px_rgba(46,49,146,0.30)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
              >

                {/* BUTTON SHINE */}

                <span className="absolute inset-y-0 -left-20 w-16 -skew-x-12 bg-white/15 transition-all duration-700 group-hover:left-[115%]" />

                {isLoading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in to Dashboard</span>

                    <ArrowRight
                      size={17}
                      strokeWidth={2}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </>
                )}

              </button>

            </form>

            {/* FOOTER */}

            <div className="mt-7 border-t border-slate-100 pt-5 text-center lg:mt-8 lg:text-left">

              <p className="text-[10px] font-medium text-slate-400">
                © {new Date().getFullYear()} Ekara. All rights reserved.
              </p>

            </div>

            {/* SECURITY */}

            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] font-medium text-slate-400 lg:justify-start">

              <LockKeyhole size={13} />

              <span>
                Your connection is secure and encrypted
              </span>

            </div>

          </div>
        </div>

      </div>
    </div>
  );
}