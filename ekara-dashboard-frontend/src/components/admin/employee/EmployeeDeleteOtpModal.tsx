
"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";

import { Employee } from "@/src/types/admin/employee.types";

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

  // Send OTP when modal opens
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

  // Resend cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setInterval(() => {
      setCooldown((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  // Reset modal state on close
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

  // OTP input
  const handleOtpChange = (value: string) => {
    setOtp(value.replace(/\D/g, "").slice(0, 6));
  };

  // Resend OTP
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

  // Verify OTP and delete employee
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

  if (!isOpen || !employee) {
    return null;
  }

  const busy =
    isLoading ||
    isSendingOtp ||
    isResendingOtp ||
    isVerifying;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="relative w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          disabled={busy}
          aria-label="Close delete employee modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={18} />
        </button>

        <div className="px-6 pb-6 pt-7">

          {/* Icon */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <AlertTriangle size={27} strokeWidth={1.8} />
          </div>

          {/* Heading */}
          <div className="mt-4 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              Delete Employee
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to move{" "}
              <span className="font-semibold text-slate-800">
                {employeeName}
              </span>{" "}
              to Trash?
            </p>
          </div>

          {/* OTP Section */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#2E3192] shadow-sm">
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

            {/* Email */}
            {isSendingOtp ? (
              <div className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-white py-4 text-sm text-slate-500">
                <Loader2 size={16} className="animate-spin" />
                Sending verification code...
              </div>
            ) : otpSent ? (
              <>
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-white px-3 py-2.5">
                  <Mail
                    size={15}
                    className="shrink-0 text-slate-400"
                  />

                  <p className="truncate text-xs font-medium text-slate-600">
                    {maskedEmail}
                  </p>
                </div>

                {/* OTP Input */}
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
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-center text-lg font-bold tracking-[0.45em] text-slate-800 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:tracking-normal focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:bg-slate-100"
                  />
                </div>

                {/* Resend */}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-400">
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
              <div className="mt-5 rounded-lg bg-red-50 px-3 py-3 text-center text-xs text-red-600">
                Unable to send verification code. Please close this
                window and try again.
              </div>
            )}
          </div>

          {/* Warning */}
          <p className="mt-4 text-center text-xs leading-5 text-slate-400">
            The employee will be moved to Trash after successful OTP
            verification. You can restore the employee later.
          </p>

          {/* Actions */}
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={busy}
              className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={
                !otpSent ||
                otp.length !== 6 ||
                !challengeToken ||
                busy
              }
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-red-300"
            >
              {isVerifying ? (
                <>
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                  Verifying...
                </>
              ) : (
                "Confirm Delete"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
