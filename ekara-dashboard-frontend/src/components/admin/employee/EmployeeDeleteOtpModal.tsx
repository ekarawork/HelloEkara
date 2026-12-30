
"use client";

import { useEffect, useRef, useState } from "react";
import { Poppins } from "next/font/google";

import {
  AlertTriangle,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
  Trash2,
} from "lucide-react";

import { Employee } from "@/src/types/admin/employee.types";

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

interface EmployeeDeleteOtpModalProps {
  isOpen: boolean;
  employee: Employee | null;
  isLoading?: boolean;
  onClose: () => void;

  onSendOtp: (
    uuid: string
  ) => Promise<{
    challenge_token: string;
    email: string;
    expires_in_minutes: number;
    resend_cooldown_seconds: number;
  } | null>;

  onResendOtp: (
    challengeToken: string
  ) => Promise<boolean>;

  onConfirmDelete: (
    uuid: string,
    payload: {
      challenge_token: string;
      otp: string;
    }
  ) => Promise<boolean>;
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function EmployeeDeleteOtpModal({
  isOpen,
  employee,
  isLoading = false,
  onClose,
  onSendOtp,
  onResendOtp,
  onConfirmDelete,
}: EmployeeDeleteOtpModalProps) {
  const [challengeToken, setChallengeToken] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const [otpSent, setOtpSent] = useState(false);

  const sentForEmployeeRef = useRef<string | null>(null);

  const employeeName = employee
    ? `${employee.first_name} ${employee.last_name}`.trim()
    : "";

  /* =====================================================
     SEND OTP WHEN MODAL OPENS
  ===================================================== */

  useEffect(() => {
    if (!isOpen || !employee?.uuid) {
      sentForEmployeeRef.current = null;
      return;
    }

    if (sentForEmployeeRef.current === employee.uuid) {
      return;
    }

    sentForEmployeeRef.current = employee.uuid;

    let isMounted = true;

    const sendOtp = async () => {
      setIsSendingOtp(true);
      setOtp("");
      setChallengeToken("");
      setMaskedEmail("");
      setCooldown(0);
      setOtpSent(false);

      const result = await onSendOtp(employee.uuid);

      if (!isMounted) return;

      if (result) {
        setChallengeToken(result.challenge_token);
        setMaskedEmail(result.email);
        setCooldown(result.resend_cooldown_seconds);
        setOtpSent(true);
      } else {
        sentForEmployeeRef.current = null;
      }

      setIsSendingOtp(false);
    };

    sendOtp();

    return () => {
      isMounted = false;
    };
  }, [isOpen, employee?.uuid, onSendOtp]);

  /* =====================================================
     RESEND COOLDOWN TIMER
  ===================================================== */

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setInterval(() => {
      setCooldown((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  /* =====================================================
     CLOSE MODAL
  ===================================================== */

  const handleClose = () => {
    if (
      isLoading ||
      isSendingOtp ||
      isResendingOtp ||
      isVerifying
    ) {
      return;
    }

    setOtp("");
    setChallengeToken("");
    setMaskedEmail("");
    setCooldown(0);
    setOtpSent(false);

    sentForEmployeeRef.current = null;

    onClose();
  };

  /* =====================================================
     OTP INPUT
  ===================================================== */

  const handleOtpChange = (value: string) => {
    setOtp(value.replace(/\D/g, "").slice(0, 6));
  };

  /* =====================================================
     RESEND OTP
  ===================================================== */

  const handleResendOtp = async () => {
    if (!challengeToken || cooldown > 0 || isResendingOtp) {
      return;
    }

    setIsResendingOtp(true);

    const success = await onResendOtp(challengeToken);

    if (success) {
      setOtp("");
      setCooldown(60);
    }

    setIsResendingOtp(false);
  };

  /* =====================================================
     VERIFY OTP AND DELETE EMPLOYEE
  ===================================================== */

  const handleConfirmDelete = async () => {
    if (
      !employee?.uuid ||
      !challengeToken ||
      otp.length !== 6
    ) {
      return;
    }

    setIsVerifying(true);

    const deleted = await onConfirmDelete(employee.uuid, {
      challenge_token: challengeToken,
      otp,
    });

    setIsVerifying(false);

    if (deleted) {
      setOtp("");
      setChallengeToken("");
      setMaskedEmail("");
      setCooldown(0);
      setOtpSent(false);

      sentForEmployeeRef.current = null;

      onClose();
    }
  };

  /* =====================================================
     CONDITIONAL RENDER
  ===================================================== */

  if (!isOpen || !employee) {
    return null;
  }

  const busy =
    isLoading ||
    isSendingOtp ||
    isResendingOtp ||
    isVerifying;

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div
      className={`${poppins.className} fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/45 px-4 py-5 backdrop-blur-[3px]`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        className="relative my-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_25px_80px_rgba(15,23,42,0.22)] animate-in fade-in zoom-in-95 duration-200"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* =================================================
            TOP ACCENT
        ================================================= */}

        <div className="h-[3px] w-full bg-gradient-to-r from-red-500 via-rose-400 to-orange-300" />

        {/* =================================================
            CLOSE BUTTON
        ================================================= */}

        <button
          type="button"
          onClick={handleClose}
          disabled={busy}
          aria-label="Close delete employee modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X size={17} />
        </button>

        <div className="px-5 pb-5 pt-7 sm:px-6 sm:pb-6">

          {/* =================================================
              WARNING ICON
          ================================================= */}

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-500">
            <AlertTriangle
              size={26}
              strokeWidth={1.8}
            />
          </div>

          {/* =================================================
              HEADING
          ================================================= */}

          <h2 className="mt-4 text-center text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            Delete Employee?
          </h2>

          <p className="mx-auto mt-2 max-w-[340px] text-center text-xs leading-6 text-slate-500 sm:text-sm">
            Are you sure you want to move{" "}
            <span className="font-semibold text-slate-800">
              {employeeName}
            </span>{" "}
            to Trash?
          </p>

          {/* =================================================
              OTP SECTION
          ================================================= */}

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4">

            {/* VERIFICATION HEADER */}

            <div className="flex items-start gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-white text-[#2E3192] shadow-sm">
                <ShieldCheck size={20} />
              </div>

              <div className="min-w-0 flex-1">

                <p className="text-sm font-semibold text-slate-800">
                  Email verification required
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Enter the 6-digit verification code sent to the
                  employee&apos;s registered email address.
                </p>

              </div>
            </div>

            {/* =================================================
                SENDING OTP
            ================================================= */}

            {isSendingOtp ? (
              <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-slate-100 bg-white py-5 text-xs font-medium text-slate-500">

                <Loader2
                  size={16}
                  className="animate-spin text-[#2E3192]"
                />

                Sending verification code...

              </div>
            ) : otpSent ? (
              <>

                {/* =================================================
                    REGISTERED EMAIL
                ================================================= */}

                <div className="mt-4 flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-100 bg-white px-3 py-3">

                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#2E3192]">
                    <Mail size={15} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Verification sent to
                    </p>

                    <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
                      {maskedEmail}
                    </p>

                  </div>
                </div>

                {/* =================================================
                    OTP INPUT
                ================================================= */}

                <div className="mt-5">

                  <label
                    htmlFor="employee-delete-otp"
                    className="mb-2 block text-xs font-semibold text-slate-700"
                  >
                    Enter verification code
                  </label>

                  <input
                    id="employee-delete-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(event) =>
                      handleOtpChange(event.target.value)
                    }
                    placeholder="Enter 6-digit OTP"
                    disabled={busy}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-center text-lg font-bold tracking-[0.45em] text-slate-800 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:tracking-normal focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:cursor-not-allowed disabled:bg-slate-100"
                  />

                  <p className="mt-2 text-[10px] text-slate-400">
                    Enter all 6 digits to enable confirmation.
                  </p>

                </div>

                {/* =================================================
                    RESEND OTP
                ================================================= */}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">

                  <p className="text-[11px] text-slate-400">
                    Didn&apos;t receive the code?
                  </p>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={cooldown > 0 || busy}
                    className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#2E3192] transition hover:text-[#22246F] disabled:cursor-not-allowed disabled:text-slate-400"
                  >
                    {isResendingOtp ? (
                      <Loader2
                        size={13}
                        className="animate-spin"
                      />
                    ) : (
                      <RefreshCw size={13} />
                    )}

                    {cooldown > 0
                      ? `Resend in ${cooldown}s`
                      : "Resend OTP"}
                  </button>

                </div>

              </>
            ) : (
              /* =================================================
                 OTP ERROR
              ================================================= */

              <div className="mt-5 rounded-xl border border-red-100 bg-red-50 px-3 py-3 text-center text-xs leading-5 text-red-600">
                Unable to send verification code. Please close this
                window and try again.
              </div>
            )}

          </div>

          {/* =================================================
              WARNING NOTE
          ================================================= */}

          <div className="mt-4 flex items-start justify-center gap-2 px-1">

            <AlertTriangle
              size={13}
              className="mt-0.5 shrink-0 text-amber-500"
            />

            <p className="text-center text-[11px] leading-5 text-slate-400">
              The employee will be moved to Trash after successful
              OTP verification. You can restore the employee later.
            </p>

          </div>

          {/* =================================================
              ACTION BUTTONS
          ================================================= */}

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">

            {/* CANCEL */}

            <button
              type="button"
              onClick={handleClose}
              disabled={busy}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[125px]"
            >
              No, Cancel
            </button>

            {/* CONFIRM DELETE */}

            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={
                !otpSent ||
                otp.length !== 6 ||
                !challengeToken ||
                busy
              }
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-500 px-5 text-sm font-semibold text-white shadow-sm shadow-red-200 transition hover:bg-red-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-red-300 disabled:shadow-none sm:min-w-[155px]"
            >
              {isVerifying ? (
                <>
                  <Loader2
                    size={15}
                    className="animate-spin"
                  />
                  Verifying...
                </>
              ) : (
                <>
                  <Trash2 size={15} />
                  Yes, Delete
                </>
              )}
            </button>

          </div>

        </div>
      </div>
    </div>
  );
}
