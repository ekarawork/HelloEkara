"use client";

import { useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Save,
  ShieldCheck,
  LockKeyhole,
  AlertCircle,
} from "lucide-react";

import { Poppins } from "next/font/google";
import useSettings from "@/src/hooks/admin/useSettings";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   TYPES
========================================================= */

interface ChangePasswordFormData {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function ChangePasswordForm() {
  const { changePassword, isUpdating } = useSettings();

  /* =======================================================
     FORM STATE
  ======================================================= */

  const [formData, setFormData] =
    useState<ChangePasswordFormData>({
      current_password: "",
      new_password: "",
      confirm_password: "",
    });

  /* =======================================================
     VISIBILITY STATE
  ======================================================= */

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  /* =======================================================
     ERROR STATE
  ======================================================= */

  const [errors, setErrors] = useState<
    Partial<Record<keyof ChangePasswordFormData, string>>
  >({});

  const [submitError, setSubmitError] = useState<string | null>(
    null
  );

  /* =======================================================
     INPUT CHANGE
  ======================================================= */

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: undefined,
    }));

    setSubmitError(null);
  };

  /* =======================================================
     VALIDATION
  ======================================================= */

  const validateForm = (): boolean => {
    const nextErrors: Partial<
      Record<keyof ChangePasswordFormData, string>
    > = {};

    if (!formData.current_password.trim()) {
      nextErrors.current_password =
        "Current password is required.";
    }

    if (!formData.new_password) {
      nextErrors.new_password =
        "New password is required.";
    } else if (formData.new_password.length < 8) {
      nextErrors.new_password =
        "New password must be at least 8 characters.";
    } else if (formData.new_password.length > 255) {
      nextErrors.new_password =
        "New password must not exceed 255 characters.";
    }

    if (!formData.confirm_password) {
      nextErrors.confirm_password =
        "Please confirm your new password.";
    } else if (
      formData.new_password !== formData.confirm_password
    ) {
      nextErrors.confirm_password =
        "Passwords do not match.";
    }

    if (
      formData.current_password &&
      formData.new_password &&
      formData.current_password === formData.new_password
    ) {
      nextErrors.new_password =
        "New password must be different from your current password.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  /* =======================================================
     SUBMIT
  ======================================================= */

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    try {
      await changePassword({
        current_password: formData.current_password,
        new_password: formData.new_password,
      });

      setFormData({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setErrors({});
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update password.";

      setSubmitError(message);
    }
  };

  /* =======================================================
     PASSWORD INPUT
  ======================================================= */

  const renderPasswordInput = (
    name: keyof ChangePasswordFormData,
    label: string,
    value: string,
    showPassword: boolean,
    setShowPassword: React.Dispatch<
      React.SetStateAction<boolean>
    >,
    placeholder: string,
    icon: React.ReactNode
  ) => {
    const hasError = Boolean(errors[name]);

    return (
      <div className="min-w-0">
        <label
          htmlFor={name}
          className="mb-2 block text-[13px] font-semibold text-gray-700"
        >
          {label}
          <span className="ml-1 text-red-500">*</span>
        </label>

        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
            {icon}
          </div>

          <input
            id={name}
            name={name}
            type={showPassword ? "text" : "password"}
            value={value}
            onChange={handleChange}
            disabled={isUpdating}
            placeholder={placeholder}
            autoComplete={
              name === "current_password"
                ? "current-password"
                : "new-password"
            }
            className={`h-11 w-full rounded-xl border bg-white pl-10 pr-12 text-[13px] font-medium text-gray-800 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-gray-400 focus:ring-4 disabled:cursor-not-allowed disabled:bg-gray-50 ${
              hasError
                ? "border-red-300 focus:border-red-400 focus:ring-red-50"
                : "border-gray-200 hover:border-gray-300 focus:border-[#2E3192] focus:ring-[#2E3192]/10"
            }`}
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword((current) => !current)
            }
            disabled={isUpdating}
            aria-label={
              showPassword
                ? `Hide ${label}`
                : `Show ${label}`
            }
            className="absolute right-0 top-0 flex h-full w-11 items-center justify-center rounded-r-xl text-gray-400 transition hover:text-[#2E3192] disabled:cursor-not-allowed"
          >
            {showPassword ? (
              <EyeOff size={17} />
            ) : (
              <Eye size={17} />
            )}
          </button>
        </div>

        {hasError && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-red-600">
            <AlertCircle size={13} />
            {errors[name]}
          </p>
        )}
      </div>
    );
  };

  /* =======================================================
     PASSWORD REQUIREMENTS
  ======================================================= */

  const passwordRequirements = [
    {
      valid: formData.new_password.length >= 8,
      text: "At least 8 characters",
    },
    {
      valid: /[A-Z]/.test(formData.new_password),
      text: "At least one uppercase letter",
    },
    {
      valid: /[a-z]/.test(formData.new_password),
      text: "At least one lowercase letter",
    },
    {
      valid: /\d/.test(formData.new_password),
      text: "At least one number",
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      className={`${poppins.className} overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm`}
    >
      {/* ===================================================
          TOP ACCENT
      =================================================== */}

      <div className="h-1 w-full bg-gradient-to-r from-[#2E3192] via-indigo-500 to-violet-400" />

      {/* ===================================================
          HEADER
      =================================================== */}

      <div className="border-b border-gray-100 px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192] ring-1 ring-indigo-100">
            <KeyRound size={20} strokeWidth={1.9} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold tracking-tight text-gray-900 sm:text-lg">
              Change Password
            </h2>

            <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-[13px]">
              Update your password to keep your account and
              personal information secure.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 sm:flex">
            <ShieldCheck
              size={14}
              className="text-emerald-600"
            />
            <span className="text-[10px] font-semibold text-emerald-700">
              Secure Account
            </span>
          </div>
        </div>
      </div>

      {/* ===================================================
          FORM
      =================================================== */}

      <form onSubmit={handleSubmit}>
        <div className="space-y-6 px-5 py-6 sm:px-7 sm:py-7">

          {/* PASSWORD SECTION */}

          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                <LockKeyhole size={14} />
              </div>

              <div>
                <h3 className="text-[13px] font-bold text-gray-800">
                  Password Information
                </h3>
                <p className="mt-0.5 text-[10px] text-gray-400">
                  Enter your existing and new password details.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {renderPasswordInput(
                "current_password",
                "Current Password",
                formData.current_password,
                showCurrentPassword,
                setShowCurrentPassword,
                "Enter your current password",
                <LockKeyhole size={16} />
              )}

              {renderPasswordInput(
                "new_password",
                "New Password",
                formData.new_password,
                showNewPassword,
                setShowNewPassword,
                "Enter your new password",
                <KeyRound size={16} />
              )}

              {renderPasswordInput(
                "confirm_password",
                "Confirm New Password",
                formData.confirm_password,
                showConfirmPassword,
                setShowConfirmPassword,
                "Re-enter your new password",
                <ShieldCheck size={16} />
              )}
            </div>
          </div>

          {/* PASSWORD REQUIREMENTS */}

          <div className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 to-white p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm ring-1 ring-indigo-100">
                <ShieldCheck size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-[13px] font-bold text-gray-800">
                  Password Requirements
                </h3>

                <p className="mt-1 text-[11px] leading-5 text-gray-500">
                  Make sure your new password meets the
                  following security requirements.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {passwordRequirements.map((requirement) => (
                <PasswordRequirement
                  key={requirement.text}
                  valid={requirement.valid}
                  text={requirement.text}
                />
              ))}
            </div>
          </div>

          {/* SUBMIT ERROR */}

          {submitError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <div>
                <p className="text-xs font-semibold text-red-700">
                  Password Update Failed
                </p>
                <p className="mt-1 break-words text-[11px] leading-5 text-red-600">
                  {submitError}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-[10px] leading-5 text-gray-400">
            <ShieldCheck
              size={13}
              className="mr-1 inline-block -translate-y-px"
            />
            Your password is securely updated.
          </p>

          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#2E3192] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-900/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#27297f] hover:shadow-md active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {isUpdating ? (
              <>
                <Loader2
                  size={15}
                  className="animate-spin"
                />
                Updating...
              </>
            ) : (
              <>
                <Save size={15} />
                Update Password
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

/* =========================================================
   PASSWORD REQUIREMENT
========================================================= */

interface PasswordRequirementProps {
  valid: boolean;
  text: string;
}

function PasswordRequirement({
  valid,
  text,
}: PasswordRequirementProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
          valid
            ? "bg-emerald-100 text-emerald-600"
            : "bg-gray-200 text-gray-400"
        }`}
      >
        <Check size={11} strokeWidth={2.8} />
      </span>

      <span
        className={`text-[11px] font-medium transition-colors duration-200 ${
          valid ? "text-emerald-700" : "text-gray-500"
        }`}
      >
        {text}
      </span>
    </div>
  );
}