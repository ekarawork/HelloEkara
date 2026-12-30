
"use client";

import { useEffect } from "react";

import {
  Mail,
  Shield,
  User,
  CheckCircle2,
  CircleUserRound,
} from "lucide-react";

import { Poppins } from "next/font/google";

import { useSettings } from "@/src/hooks/admin/useSettings";

import AdminProfileForm from "./AdminProfileForm";
import AdminProfileSkeleton from "./AdminProfileSkeleton";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* =========================================================
   COMPONENT
========================================================= */

export default function AdminProfile() {
  const {
    profile,
    isLoading,
    isUpdating,
    error,
    fetchAdminProfile,
    updateProfile,
  } = useSettings();

  /* =======================================================
     FETCH PROFILE
  ======================================================= */

  useEffect(() => {
    fetchAdminProfile();
  }, [fetchAdminProfile]);

  /* =======================================================
     LOADING
  ======================================================= */

  if (isLoading && !profile) {
    return <AdminProfileSkeleton />;
  }

  /* =======================================================
     ERROR
  ======================================================= */

  if (error && !profile) {
    return (
      <div
        className={`${poppins.className} w-full rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-6`}
      >
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={fetchAdminProfile}
            className="mt-3 text-sm font-semibold text-red-700 underline underline-offset-2 hover:text-red-800"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  /* =======================================================
     EMPTY STATE
  ======================================================= */

  if (!profile) {
    return (
      <div
        className={`${poppins.className} w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm`}
      >
        <div className="flex items-center gap-3">
          <CircleUserRound
            size={22}
            className="text-slate-400"
          />

          <p className="text-sm font-medium text-slate-500">
            Admin profile not found.
          </p>
        </div>
      </div>
    );
  }

  /* =======================================================
     UPDATE HANDLER
  ======================================================= */

  const handleUpdateProfile = async (
    payload: Parameters<typeof updateProfile>[0]
  ) => {
    await updateProfile(payload);
  };

  /* =======================================================
     PROFILE DATA
  ======================================================= */

  const fullName = [
    profile.first_name,
    profile.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  const isActive = profile.status === "ACTIVE";
  const isBlocked = profile.status === "BLOCKED";

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`${poppins.className} w-full min-w-0 space-y-5 sm:space-y-6`}
    >
      {/* ===================================================
          PROFILE OVERVIEW CARD
      =================================================== */}

      <section className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_16px_rgba(15,23,42,0.035)]">

        {/* TOP ACCENT */}

        <div className="h-1 w-full bg-gradient-to-r from-[#2E3192] via-indigo-500 to-indigo-300" />

        <div className="p-5 sm:p-6 lg:p-7">

          {/* CARD HEADING */}

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
              <User
                size={19}
                strokeWidth={1.9}
              />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
                Profile Overview
              </h2>

              <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
                Your account information and details
              </p>
            </div>
          </div>

          {/* PROFILE DETAILS */}

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

            {/* AVATAR */}

            <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-indigo-100 text-[#2E3192] shadow-sm sm:h-[84px] sm:w-[84px]">
              <User
                size={36}
                strokeWidth={1.6}
              />
            </div>

            {/* NAME AND DETAILS */}

            <div className="min-w-0 flex-1">
              <h3 className="break-words text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
                {fullName || "Admin User"}
              </h3>

              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">

                {/* EMAIL */}

                <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500 sm:text-sm">
                  <Mail
                    size={15}
                    className="shrink-0 text-slate-400"
                    strokeWidth={1.8}
                  />

                  <span className="break-all">
                    {profile.email}
                  </span>
                </div>

                {/* ROLE */}

                <div className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
                  <Shield
                    size={15}
                    className="shrink-0 text-slate-400"
                    strokeWidth={1.8}
                  />

                  <span>{profile.role}</span>
                </div>
              </div>
            </div>

            {/* ACCOUNT STATUS */}

            <div className="shrink-0 self-start sm:self-center">
              <span
                className={`
                  inline-flex items-center gap-1.5
                  rounded-full border px-3 py-1.5
                  text-[11px] font-semibold
                  ${
                    isActive
                      ? "border-green-100 bg-green-50 text-green-700"
                      : isBlocked
                        ? "border-red-100 bg-red-50 text-red-700"
                        : "border-slate-200 bg-slate-50 text-slate-600"
                  }
                `}
              >
                <span
                  className={`
                    h-1.5 w-1.5 rounded-full
                    ${
                      isActive
                        ? "bg-green-500"
                        : isBlocked
                          ? "bg-red-500"
                          : "bg-slate-400"
                    }
                  `}
                />

                {profile.status}
              </span>
            </div>
          </div>

          {/* ACCOUNT INFORMATION STRIP */}

          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">

            {/* ACCOUNT TYPE */}

            <div className="flex items-center gap-3 rounded-xl bg-slate-50/80 px-4 py-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#2E3192] shadow-sm">
                <CircleUserRound size={17} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Account Type
                </p>

                <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
                  {profile.role}
                </p>
              </div>
            </div>

            {/* ACCOUNT STATUS */}

            <div className="flex items-center gap-3 rounded-xl bg-slate-50/80 px-4 py-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm ${
                  isActive
                    ? "text-green-600"
                    : isBlocked
                      ? "text-red-600"
                      : "text-slate-500"
                }`}
              >
                <CheckCircle2 size={17} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Account Status
                </p>

                <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
                  {profile.status}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================
          PROFILE FORM
      =================================================== */}

      <section className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_16px_rgba(15,23,42,0.035)]">

        {/* FORM HEADER */}

        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
            <User
              size={18}
              strokeWidth={1.9}
            />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
              Personal Information
            </h2>

            <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">
              Update and manage your profile information.
            </p>
          </div>
        </div>

        {/* EXISTING ADMIN FORM */}

        <div className="p-4 sm:p-5 lg:p-6">
          <AdminProfileForm
            profile={profile}
            isUpdating={isUpdating}
            onSubmit={handleUpdateProfile}
          />
        </div>
      </section>
    </div>
  );
}
