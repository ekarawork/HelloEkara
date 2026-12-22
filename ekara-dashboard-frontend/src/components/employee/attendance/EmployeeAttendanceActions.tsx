
"use client";

import {
  LogIn,
  LogOut,
  Clock3,
  LoaderCircle,
} from "lucide-react";

interface EmployeeAttendanceActionsProps {
  status?: "NOT_STARTED" | "WORKING" | "COMPLETED";
  onCheckIn?: () => void | Promise<void>;
  onCheckOut?: () => void | Promise<void>;
  isCheckingIn?: boolean;
  isCheckingOut?: boolean;
}

export default function EmployeeAttendanceActions({
  status = "NOT_STARTED",
  onCheckIn,
  onCheckOut,
  isCheckingIn = false,
  isCheckingOut = false,
}: EmployeeAttendanceActionsProps) {

  const isNotStarted = status === "NOT_STARTED";
  const isWorking = status === "WORKING";
  const isCompleted = status === "COMPLETED";

  const isLoading = isCheckingIn || isCheckingOut;

  const canCheckIn = isNotStarted || isCompleted;

  const handleCheckIn = () => {
    if (isLoading) return;
    onCheckIn?.();
  };

  const handleCheckOut = () => {
    if (isLoading) return;
    onCheckOut?.();
  };

  return (
    <section className="flex h-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      {/* HEADER */}

      <div className="mb-7 text-center">
        <h2 className="text-sm font-bold text-slate-800 sm:text-base">
          Attendance Action
        </h2>

        <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
          {isNotStarted
            ? "Start your working day"
            : isWorking
              ? "Finish your working session"
              : "You can start another working session"}
        </p>
      </div>

      {/* CHECK IN BUTTON */}

      {canCheckIn && (
        <div className="flex flex-col items-center">

          <div className="flex h-40 w-40 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 shadow-inner">

            <button
              type="button"
              onClick={handleCheckIn}
              disabled={isLoading}
              aria-label="Check In"
              className="group flex h-[126px] w-[126px] flex-col items-center justify-center rounded-full border-[5px] border-emerald-600 bg-gradient-to-br from-emerald-700 via-emerald-800 to-green-950 text-white shadow-[0_8px_20px_rgba(6,78,59,0.35),inset_0_2px_5px_rgba(255,255,255,0.15)] transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_25px_rgba(6,78,59,0.4)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:h-[136px] sm:w-[136px]"
            >

              {isCheckingIn ? (
                <>
                  <LoaderCircle
                    size={30}
                    className="mb-2 animate-spin"
                  />

                  <span className="text-xs font-extrabold tracking-wider">
                    PLEASE WAIT
                  </span>
                </>
              ) : (
                <>
                  <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner transition-transform duration-300 group-hover:-translate-y-1">
                    <LogIn size={25} strokeWidth={2.2} />
                  </span>

                  <span className="text-sm font-extrabold tracking-wider">
                    CHECK IN
                  </span>

                  <span className="mt-1 text-[8px] font-medium tracking-[2px] text-emerald-100">
                    START SESSION
                  </span>
                </>
              )}

            </button>

          </div>

          <span className="mt-3 text-[10px] font-medium text-slate-400">
            {isCompleted
              ? "Click to check in again"
              : "Click to start attendance"}
          </span>

        </div>
      )}

      {/* CHECK OUT BUTTON */}

      {isWorking && (
        <div className="flex flex-col items-center">

          <div className="flex h-40 w-40 items-center justify-center rounded-full border border-red-200 bg-red-50 shadow-inner">

            <button
              type="button"
              onClick={handleCheckOut}
              disabled={isLoading}
              aria-label="Check Out"
              className="group flex h-[126px] w-[126px] flex-col items-center justify-center rounded-full border-[5px] border-red-600 bg-gradient-to-br from-red-700 via-red-800 to-red-950 text-white shadow-[0_8px_20px_rgba(127,29,29,0.35),inset_0_2px_5px_rgba(255,255,255,0.15)] transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_25px_rgba(127,29,29,0.4)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:h-[136px] sm:w-[136px]"
            >

              {isCheckingOut ? (
                <>
                  <LoaderCircle
                    size={30}
                    className="mb-2 animate-spin"
                  />

                  <span className="text-xs font-extrabold tracking-wider">
                    PLEASE WAIT
                  </span>
                </>
              ) : (
                <>
                  <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner transition-transform duration-300 group-hover:translate-y-1">
                    <LogOut size={25} strokeWidth={2.2} />
                  </span>

                  <span className="text-sm font-extrabold tracking-wider">
                    CHECK OUT
                  </span>

                  <span className="mt-1 text-[8px] font-medium tracking-[2px] text-red-100">
                    END SESSION
                  </span>
                </>
              )}

            </button>

          </div>

          <span className="mt-3 text-[10px] font-medium text-slate-400">
            Click to end attendance
          </span>

        </div>
      )}

      {/* FOOTER INFORMATION */}

      <div className="mt-6 flex w-full items-start gap-2 rounded-xl border border-[#2E3192]/10 bg-[#2E3192]/[0.04] p-3">

        <Clock3
          size={15}
          className="mt-0.5 shrink-0 text-[#2E3192]"
        />

        <p className="text-[9px] leading-relaxed text-slate-500 sm:text-[10px]">
          {isNotStarted
            ? "Please check in when you arrive at the office."
            : isWorking
              ? "Your working time is being tracked. Check out before leaving."
              : "Your previous session is completed. You can check in again."}
        </p>

      </div>

    </section>
  );
}
