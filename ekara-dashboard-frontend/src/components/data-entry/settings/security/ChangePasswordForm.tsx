
"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent, Dispatch, SetStateAction } from "react";

import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Save,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { Poppins } from "next/font/google";

import useSettings from "@/src/hooks/dataEntry/useSettings";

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
    event: ChangeEvent<HTMLInputElement>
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
    } else if (!/[A-Z]/.test(formData.new_password)) {
      nextErrors.new_password =
        "New password must contain at least one uppercase letter.";
    } else if (!/[a-z]/.test(formData.new_password)) {
      nextErrors.new_password =
        "New password must contain at least one lowercase letter.";
    } else if (!/\d/.test(formData.new_password)) {
      nextErrors.new_password =
        "New password must contain at least one number.";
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
    event: FormEvent<HTMLFormElement>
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
        confirm_password: formData.confirm_password,
      });

      setFormData({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });

      setErrors({});
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to update Data Entry password.";

      setSubmitError(message);
    }
  };

  /* =======================================================
     INPUT CLASS
  ======================================================= */

  const getInputClass = (hasError: boolean) => `
    h-[46px] w-full rounded-xl border
    bg-slate-50/60 px-4 pr-12
    text-sm font-medium text-slate-800
    outline-none transition-all duration-200
    placeholder:font-normal placeholder:text-slate-400
    hover:border-slate-300 hover:bg-white
    focus:bg-white focus:ring-[3px]
    disabled:cursor-not-allowed disabled:opacity-60
    ${
      hasError
        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
        : "border-slate-200 focus:border-[#7779D5] focus:ring-indigo-100"
    }
  `;

  /* =======================================================
     PASSWORD INPUT
  ======================================================= */

  const renderPasswordInput = (
    name: keyof ChangePasswordFormData,
    label: string,
    value: string,
    showPassword: boolean,
    setShowPassword: Dispatch<SetStateAction<boolean>>,
    placeholder: string
  ) => {
    return (
      <div className="min-w-0">
        <label
          htmlFor={name}
          className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
        >
          {label}
          <span className="ml-1 text-red-500">*</span>
        </label>

        <div className="relative">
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
            aria-invalid={!!errors[name]}
            aria-describedby={
              errors[name] ? `${name}_error` : undefined
            }
            className={getInputClass(!!errors[name])}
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
            className="
              absolute right-0 top-0 flex h-full w-11
              items-center justify-center
              text-slate-400 transition-colors
              hover:text-[#2E3192]
              disabled:cursor-not-allowed
            "
          >
            {showPassword ? (
              <EyeOff size={17} strokeWidth={1.8} />
            ) : (
              <Eye size={17} strokeWidth={1.8} />
            )}
          </button>
        </div>

        {errors[name] && (
          <p
            id={`${name}_error`}
            className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-red-600"
          >
            <AlertCircle size={12} />
            {errors[name]}
          </p>
        )}
      </div>
    );
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full min-w-0`}>
      <form onSubmit={handleSubmit}>
        <div className="space-y-6">

          {/* FORM INTRODUCTION */}

          <div className="flex items-start gap-3 rounded-xl border border-indigo-100/80 bg-indigo-50/50 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
              <KeyRound size={17} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 sm:text-sm">
                Account Security
              </p>

              <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                Choose a strong password to protect your
                Data Entry account. All fields are required.
              </p>
            </div>
          </div>

          {/* PASSWORD FIELDS */}

          <div className="space-y-5">
            {renderPasswordInput(
              "current_password",
              "Current Password",
              formData.current_password,
              showCurrentPassword,
              setShowCurrentPassword,
              "Enter your current password"
            )}

            {renderPasswordInput(
              "new_password",
              "New Password",
              formData.new_password,
              showNewPassword,
              setShowNewPassword,
              "Enter your new password"
            )}

            {renderPasswordInput(
              "confirm_password",
              "Confirm New Password",
              formData.confirm_password,
              showConfirmPassword,
              setShowConfirmPassword,
              "Confirm your new password"
            )}
          </div>

          {/* PASSWORD REQUIREMENTS */}

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck
                size={17}
                className="text-[#2E3192]"
              />

              <p className="text-xs font-semibold text-slate-800 sm:text-sm">
                Password Requirements
              </p>
            </div>

            <p className="mt-1 text-[11px] text-slate-500">
              Your new password must meet all the following conditions.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <PasswordRequirement
                valid={formData.new_password.length >= 8}
                text="At least 8 characters"
              />

              <PasswordRequirement
                valid={/[A-Z]/.test(formData.new_password)}
                text="At least one uppercase letter"
              />

              <PasswordRequirement
                valid={/[a-z]/.test(formData.new_password)}
                text="At least one lowercase letter"
              />

              <PasswordRequirement
                valid={/\d/.test(formData.new_password)}
                text="At least one number"
              />
            </div>
          </div>

          {/* SUBMIT ERROR */}

          {submitError && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0 text-red-500"
              />

              <p className="text-xs font-medium leading-5 text-red-700 sm:text-sm">
                {submitError}
              </p>
            </div>
          )}
        </div>

        {/* FOOTER ACTIONS */}

        <div className="mt-7 flex justify-end border-t border-slate-100 pt-5">
          <button
            type="submit"
            disabled={isUpdating}
            className="
              inline-flex h-11 w-full items-center justify-center gap-2
              rounded-xl bg-[#2E3192] px-6
              text-xs font-semibold text-white
              shadow-[0_4px_12px_rgba(46,49,146,0.18)]
              transition-all duration-200
              hover:bg-[#27297F] hover:shadow-md
              active:scale-[0.98]
              disabled:cursor-not-allowed disabled:opacity-60
              sm:w-auto sm:min-w-[175px] sm:text-sm
            "
          >
            {isUpdating ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save size={16} />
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
    <div className="flex items-center gap-2">
      <span
        className={`
          flex h-[17px] w-[17px] shrink-0 items-center justify-center
          rounded-full transition-colors
          ${
            valid
              ? "bg-green-100 text-green-600"
              : "bg-slate-200 text-slate-400"
          }
        `}
      >
        <Check size={10} strokeWidth={2.5} />
      </span>

      <span
        className={`text-[11px] font-medium sm:text-xs ${
          valid ? "text-green-700" : "text-slate-500"
        }`}
      >
        {text}
      </span>
    </div>
  );
}
