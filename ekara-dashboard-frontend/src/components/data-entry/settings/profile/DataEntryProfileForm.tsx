
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  Loader2,
  Save,
  RotateCcw,
  UserRound,
  Mail,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { Poppins } from "next/font/google";

import {
  updateDataEntryProfileSchema,
  type UpdateDataEntryProfileFormData,
} from "@/src/validations/dataEntry/settings.validation";

import type {
  DataEntryProfile,
  UpdateDataEntryProfilePayload,
} from "@/src/types/dataEntry/settings.types";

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

interface DataEntryProfileFormProps {
  profile: DataEntryProfile;
  isUpdating?: boolean;
  onSubmit: (
    payload: UpdateDataEntryProfilePayload
  ) => Promise<void>;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function DataEntryProfileForm({
  profile,
  isUpdating = false,
  onSubmit,
}: DataEntryProfileFormProps) {
  /* =======================================================
     FORM STATE
  ======================================================= */

  const [formData, setFormData] =
    useState<UpdateDataEntryProfileFormData>({
      first_name: profile.first_name || "",
      last_name: profile.last_name || "",
      email: profile.email || "",
    });

  const [errors, setErrors] = useState<
    Partial<
      Record<keyof UpdateDataEntryProfileFormData, string>
    >
  >({});

  const [submitError, setSubmitError] = useState<string | null>(
    null
  );

  const [isSaved, setIsSaved] = useState(false);

  /* =======================================================
     SYNC PROFILE
  ======================================================= */

  useEffect(() => {
    setFormData({
      first_name: profile.first_name || "",
      last_name: profile.last_name || "",
      email: profile.email || "",
    });

    setErrors({});
    setSubmitError(null);
    setIsSaved(false);
  }, [profile]);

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
    setIsSaved(false);
  };

  /* =======================================================
     VALIDATION
  ======================================================= */

  const validateForm = (): boolean => {
    const result =
      updateDataEntryProfileSchema.safeParse(formData);

    if (result.success) {
      setErrors({});
      return true;
    }

    const fieldErrors: Partial<
      Record<keyof UpdateDataEntryProfileFormData, string>
    > = {};

    result.error.issues.forEach((issue) => {
      const field =
        issue.path[0] as keyof UpdateDataEntryProfileFormData;

      if (!fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    });

    setErrors(fieldErrors);

    return false;
  };

  /* =======================================================
     SUBMIT
  ======================================================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmitError(null);
    setIsSaved(false);

    const isValid = validateForm();

    if (!isValid) {
      return;
    }

    try {
      const payload: UpdateDataEntryProfilePayload = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name?.trim() || null,
        email: formData.email.trim().toLowerCase(),
      };

      await onSubmit(payload);

      setIsSaved(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to update Data Entry profile.";

      setSubmitError(message);
    }
  };

  /* =======================================================
     RESET FORM
  ======================================================= */

  const handleCancel = () => {
    setFormData({
      first_name: profile.first_name || "",
      last_name: profile.last_name || "",
      email: profile.email || "",
    });

    setErrors({});
    setSubmitError(null);
    setIsSaved(false);
  };

  /* =======================================================
     INPUT CLASS
  ======================================================= */

  const getInputClass = (
    hasError: boolean
  ) => `
    h-[46px] w-full rounded-xl border
    bg-slate-50/60 px-4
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
     RENDER
  ======================================================= */

  return (
    <section className={`${poppins.className} w-full min-w-0`}>

      <form onSubmit={handleSubmit}>

        {/* =================================================
            FORM CONTENT
        ================================================= */}

        <div className="space-y-6">

          {/* FORM INTRODUCTION */}

          <div className="flex items-start gap-3 rounded-xl border border-indigo-100/80 bg-indigo-50/50 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
              <UserRound size={17} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 sm:text-sm">
                Personal Details
              </p>

              <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                Keep your account information up to date.
                Fields marked with
                <span className="mx-1 font-semibold text-red-500">
                  *
                </span>
                are required.
              </p>
            </div>
          </div>

          {/* =================================================
              NAME FIELDS
          ================================================= */}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

            {/* FIRST NAME */}

            <div className="min-w-0">
              <label
                htmlFor="first_name"
                className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
              >
                First Name
                <span className="ml-1 text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  value={formData.first_name}
                  onChange={handleChange}
                  disabled={isUpdating}
                  placeholder="Enter first name"
                  aria-invalid={!!errors.first_name}
                  aria-describedby={
                    errors.first_name
                      ? "first_name_error"
                      : undefined
                  }
                  className={getInputClass(!!errors.first_name)}
                />
              </div>

              {errors.first_name && (
                <p
                  id="first_name_error"
                  className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-red-600"
                >
                  <AlertCircle size={12} />
                  {errors.first_name}
                </p>
              )}
            </div>

            {/* LAST NAME */}

            <div className="min-w-0">
              <label
                htmlFor="last_name"
                className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
              >
                Last Name
                <span className="ml-1 text-[10px] font-normal text-slate-400">
                  (Optional)
                </span>
              </label>

              <input
                id="last_name"
                name="last_name"
                type="text"
                value={formData.last_name || ""}
                onChange={handleChange}
                disabled={isUpdating}
                placeholder="Enter last name"
                aria-invalid={!!errors.last_name}
                aria-describedby={
                  errors.last_name
                    ? "last_name_error"
                    : undefined
                }
                className={getInputClass(!!errors.last_name)}
              />

              {errors.last_name && (
                <p
                  id="last_name_error"
                  className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-red-600"
                >
                  <AlertCircle size={12} />
                  {errors.last_name}
                </p>
              )}
            </div>
          </div>

          {/* =================================================
              EMAIL
          ================================================= */}

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm"
            >
              Email Address
              <span className="ml-1 text-red-500">*</span>
            </label>

            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                <Mail size={16} strokeWidth={1.8} />
              </div>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                disabled={isUpdating}
                placeholder="Enter email address"
                aria-invalid={!!errors.email}
                aria-describedby={
                  errors.email
                    ? "email_error"
                    : undefined
                }
                className={`${getInputClass(!!errors.email)} pl-10`}
              />
            </div>

            {errors.email && (
              <p
                id="email_error"
                className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-red-600"
              >
                <AlertCircle size={12} />
                {errors.email}
              </p>
            )}
          </div>

          {/* =================================================
              SUBMIT ERROR
          ================================================= */}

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

          {/* =================================================
              SUCCESS
          ================================================= */}

          {isSaved && (
            <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
              <CheckCircle2
                size={18}
                className="shrink-0 text-green-600"
              />

              <p className="text-xs font-medium text-green-700 sm:text-sm">
                Data Entry profile updated successfully.
              </p>
            </div>
          )}

        </div>

        {/* =================================================
            FOOTER ACTIONS
        ================================================= */}

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-end">

          {/* CANCEL */}

          <button
            type="button"
            onClick={handleCancel}
            disabled={isUpdating}
            className="
              inline-flex h-11 items-center justify-center gap-2
              rounded-xl border border-slate-200
              bg-white px-5
              text-xs font-semibold text-slate-600
              transition-all duration-200
              hover:border-slate-300 hover:bg-slate-50
              hover:text-slate-800
              disabled:cursor-not-allowed disabled:opacity-50
              sm:min-w-[120px] sm:text-sm
            "
          >
            <RotateCcw size={15} />
            Reset
          </button>

          {/* SAVE */}

          <button
            type="submit"
            disabled={isUpdating}
            className="
              inline-flex h-11 items-center justify-center gap-2
              rounded-xl bg-[#2E3192] px-6
              text-xs font-semibold text-white
              shadow-[0_4px_12px_rgba(46,49,146,0.18)]
              transition-all duration-200
              hover:bg-[#27297F] hover:shadow-md
              active:scale-[0.98]
              disabled:cursor-not-allowed disabled:opacity-60
              sm:min-w-[155px] sm:text-sm
            "
          >
            {isUpdating ? (
              <>
                <Loader2
                  size={16}
                  className="animate-spin"
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
