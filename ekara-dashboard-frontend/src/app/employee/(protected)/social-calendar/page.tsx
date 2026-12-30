
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Poppins } from "next/font/google";
import { motion } from "framer-motion";

import {
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import EmployeeNavbar from "@/src/components/employee/EmployeeNavbar";

import SocialCalendarToolbar from "@/src/components/employee/social-calendar/SocialCalendarToolbar";
import SocialCalendarFilters from "@/src/components/employee/social-calendar/SocialCalendarFilters";
import SocialCalendarCalendar from "@/src/components/employee/social-calendar/SocialCalendarCalendar";
import SocialCalendarLiveForm from "@/src/components/employee/social-calendar/SocialCalendarLiveForm";

import useSocialCalendarLive from "@/src/hooks/employee/useSocialCalendarLive";

import type {
  EmployeeSocialCalendarLive,
  SocialCalendarLivePlatform,
  SocialCalendarLiveStatus,
  CreateEmployeeSocialCalendarLivePayload,
  UpdateEmployeeSocialCalendarLivePayload,
} from "@/src/types/employee/socialCalendarLive.types";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const getMonthStart = (date: Date): string => {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  return `${year}-${month}-01`;
};

const getMonthEnd = (date: Date): string => {
  const year = date.getFullYear();
  const month = date.getMonth();

  const lastDay = new Date(
    year,
    month + 1,
    0
  ).getDate();

  return `${year}-${String(month + 1).padStart(
    2,
    "0"
  )}-${String(lastDay).padStart(2, "0")}`;
};

const headerVariants = {
  hidden: {
    opacity: 0,
    y: -12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
    },
  },
};

const contentVariants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      delay: 0.08,
      ease: "easeOut" as const,
    },
  },
};

export default function EmployeeSocialCalendarPage() {
  const [currentDate, setCurrentDate] =
    useState<Date>(new Date());

  const [platform, setPlatform] =
    useState<SocialCalendarLivePlatform | "">("");

  const [status, setStatus] =
    useState<SocialCalendarLiveStatus | "">("");

  const [lives, setLives] = useState<
    EmployeeSocialCalendarLive[]
  >([]);

  const [selectedLive, setSelectedLive] =
    useState<EmployeeSocialCalendarLive | null>(null);

  const [isDetailsOpen, setIsDetailsOpen] =
    useState(false);

  const [isLiveFormOpen, setIsLiveFormOpen] =
    useState(false);

  const [editingLive, setEditingLive] =
    useState<EmployeeSocialCalendarLive | null>(null);

  const {
    getSocialCalendarLiveDashboard,
    getSocialCalendarLive,
    createSocialCalendarLive,
    updateSocialCalendarLive,
    updateSocialCalendarLiveStatus,

    isLoading,
    isDetailsLoading,
    isUpdating,
    isCreating,
    isEditing,

    updatingLiveUuid,
    error,
    clearError,
  } = useSocialCalendarLive();

  const monthRange = useMemo(() => {
    return {
      startDate: getMonthStart(currentDate),
      endDate: getMonthEnd(currentDate),
    };
  }, [currentDate]);

  const loadCalendarData = useCallback(
    async () => {
      const data =
        await getSocialCalendarLiveDashboard({
          startDate: monthRange.startDate,
          endDate: monthRange.endDate,
          platform: platform || undefined,
          status: status || undefined,
        });

      if (data) {
        setLives(data.rows);
      } else {
        setLives([]);
      }
    },
    [
      getSocialCalendarLiveDashboard,
      monthRange.startDate,
      monthRange.endDate,
      platform,
      status,
    ]
  );

  useEffect(() => {
    void loadCalendarData();
  }, [loadCalendarData]);

  const handlePreviousMonth = useCallback(() => {
    clearError();

    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() - 1,
        1
      );
    });
  }, [clearError]);

  const handleNextMonth = useCallback(() => {
    clearError();

    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() + 1,
        1
      );
    });
  }, [clearError]);

  const handleToday = useCallback(() => {
    clearError();
    setCurrentDate(new Date());
  }, [clearError]);

  const handleRefresh = useCallback(() => {
    void loadCalendarData();
  }, [loadCalendarData]);

  const handlePlatformChange = useCallback(
    (value: SocialCalendarLivePlatform | "") => {
      clearError();
      setPlatform(value);
    },
    [clearError]
  );

  const handleStatusChange = useCallback(
    (value: SocialCalendarLiveStatus | "") => {
      clearError();
      setStatus(value);
    },
    [clearError]
  );

  const handleResetFilters = useCallback(() => {
    clearError();

    setPlatform("");
    setStatus("");
  }, [clearError]);

  const hasActiveFilters =
    Boolean(platform) || Boolean(status);

  const handleViewLive = useCallback(
    async (live: EmployeeSocialCalendarLive) => {
      setSelectedLive(live);
      setIsDetailsOpen(true);

      const details = await getSocialCalendarLive(
        live.uuid
      );

      if (details) {
        setSelectedLive(details);
      }
    },
    [getSocialCalendarLive]
  );

  const handleCloseDetails = useCallback(() => {
    setIsDetailsOpen(false);
    setSelectedLive(null);
  }, []);

  const handleOpenCreateLive = useCallback(() => {
    clearError();

    setEditingLive(null);
    setIsLiveFormOpen(true);
  }, [clearError]);

  const handleOpenEditLive = useCallback(
    (live: EmployeeSocialCalendarLive) => {
      clearError();

      setEditingLive(live);
      setIsDetailsOpen(false);
      setSelectedLive(null);
      setIsLiveFormOpen(true);
    },
    [clearError]
  );

  const handleCloseLiveForm = useCallback(() => {
    setIsLiveFormOpen(false);
    setEditingLive(null);
    clearError();
  }, [clearError]);

  const handleCreateLive = useCallback(
    async (
      payload: CreateEmployeeSocialCalendarLivePayload
    ) => {
      const createdLive =
        await createSocialCalendarLive(payload);

      if (!createdLive) {
        return;
      }

      setIsLiveFormOpen(false);
      setEditingLive(null);

      await loadCalendarData();
    },
    [
      createSocialCalendarLive,
      loadCalendarData,
    ]
  );

  const handleEditLive = useCallback(
    async (
      payload: UpdateEmployeeSocialCalendarLivePayload
    ) => {
      if (!editingLive) {
        return;
      }

      const updatedLive =
        await updateSocialCalendarLive(
          editingLive.uuid,
          payload
        );

      if (!updatedLive) {
        return;
      }

      setLives((previousLives) =>
        previousLives.map((live) =>
          live.uuid === updatedLive.uuid
            ? updatedLive
            : live
        )
      );

      setSelectedLive(updatedLive);

      setIsLiveFormOpen(false);
      setEditingLive(null);

      await loadCalendarData();
    },
    [
      editingLive,
      updateSocialCalendarLive,
      loadCalendarData,
    ]
  );

  const handleUpdateLiveStatus = useCallback(
    async (
      uuid: string,
      nextStatus: "live" | "completed"
    ) => {
      const updatedLive =
        await updateSocialCalendarLiveStatus(
          uuid,
          { status: nextStatus }
        );

      if (!updatedLive) {
        return;
      }

      setSelectedLive((previousLive) => {
        if (previousLive?.uuid === uuid) {
          return updatedLive;
        }

        return previousLive;
      });

      setLives((previousLives) =>
        previousLives.map((live) =>
          live.uuid === uuid
            ? updatedLive
            : live
        )
      );

      await loadCalendarData();
    },
    [
      updateSocialCalendarLiveStatus,
      loadCalendarData,
    ]
  );

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <div className={`${poppins.className} min-h-screen bg-[#F8FAFF]`}>
        <EmployeeNavbar />

        <main className="min-h-screen w-full min-w-0 bg-[#F8FAFF] transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* ========================= HEADER ========================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-4 py-5 sm:px-5 lg:px-6 lg:py-6"
          >
            {/* Decorative Background */}

            <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-indigo-100/40 blur-3xl" />

            <div className="pointer-events-none absolute right-1/4 top-10 h-32 w-32 rounded-full bg-blue-100/30 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

              {/* Title */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <CalendarDays size={21} strokeWidth={2} />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Social Calendar
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    View your assigned social media schedule
                    and manage live post activities.
                  </p>
                </div>

              </div>

              {/* Refresh Button */}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={isLoading}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#2E3192]/15 disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
              >
                <RefreshCw
                  size={15}
                  className={isLoading ? "animate-spin" : ""}
                />

                {isLoading ? "Refreshing..." : "Refresh"}
              </button>

            </div>
          </motion.header>

          {/* ========================= CONTENT ========================= */}

          <motion.section
            variants={contentVariants}
            initial="hidden"
            animate="visible"
            className="w-full min-w-0 px-4 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-6 lg:pt-7"
          >
            <div className="space-y-5">

              {/* ========================= ERROR ========================= */}

              {error && !isLoading && (
                <div className="flex w-full items-start justify-between gap-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 shadow-sm">

                  <div>
                    <p className="text-xs font-semibold text-red-700">
                      Social Calendar Error
                    </p>

                    <p className="mt-0.5 text-[11px] leading-5 text-red-600">
                      {error}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200"
                  >
                    Try Again
                  </button>

                </div>
              )}

              {/* ========================= TOOLBAR ========================= */}

              <SocialCalendarToolbar
                currentDate={currentDate}
                isLoading={isLoading}
                onPreviousMonth={handlePreviousMonth}
                onNextMonth={handleNextMonth}
                onToday={handleToday}
                onRefresh={handleRefresh}
                onCreateLive={handleOpenCreateLive}
              />

{/* ========================= FILTERS + CALENDAR ========================= */}

<div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">

  {/* ========================= LEFT SIDE - FILTERS ========================= */}

  <aside className="order-1 w-full min-w-0">
    <SocialCalendarFilters
      currentDate={currentDate}
      onDateChange={setCurrentDate}
      platform={platform}
      status={status}
      onPlatformChange={handlePlatformChange}
      onStatusChange={handleStatusChange}
      onReset={handleResetFilters}
    />
  </aside>

  {/* ========================= RIGHT SIDE - CALENDAR ========================= */}

  <div className="order-2 min-w-0">

    {isLoading && lives.length === 0 ? (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-8">
        <div className="animate-pulse space-y-4">

          <div className="h-6 w-48 rounded-lg bg-slate-100" />

          <div className="grid grid-cols-7 gap-2">
            {Array.from(
              { length: 35 },
              (_, index) => (
                <div
                  key={index}
                  className="h-20 rounded-xl bg-slate-100"
                />
              )
            )}
          </div>

        </div>
      </div>
    ) : (
      <SocialCalendarCalendar
        currentDate={currentDate}
        posts={[]}
        lives={lives}
        onViewLive={handleViewLive}
        onEditLive={handleOpenEditLive}
        onAddLive={(liveDate) => {
          clearError();
          setEditingLive(null);
          setIsLiveFormOpen(true);
        }}
      />
    )}

    {!isLoading &&
      lives.length === 0 &&
      hasActiveFilters && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#2E3192]"
          >
            Reset Filters
          </button>
        </div>
      )}

  </div>

</div>
            </div>
          </motion.section>
        </main>

        {/* =====================================================
            LIVE DETAILS MODAL
        ===================================================== */}

        {isDetailsOpen && selectedLive && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6 backdrop-blur-[2px]"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                handleCloseDetails();
              }
            }}
          >
            <div className="max-h-[90vh] w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">

              {/* MODAL HEADER */}

              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">

                <div>
                  <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
                    Live Details
                  </h2>

                  <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
                    View and update your social media live activity
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseDetails}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2E3192]/10"
                  aria-label="Close live details"
                >
                  <span className="text-lg leading-none">
                    ×
                  </span>
                </button>

              </div>

              {/* MODAL CONTENT */}

              <div className="task-scroll max-h-[calc(90vh-73px)] overflow-y-auto px-5 py-5">

                {isDetailsLoading ? (
                  <div className="animate-pulse space-y-4">
                    <div className="h-5 w-32 rounded bg-slate-100" />
                    <div className="h-4 w-full rounded bg-slate-100" />
                    <div className="h-4 w-2/3 rounded bg-slate-100" />
                  </div>
                ) : (
                  <div className="space-y-5">

                    {/* PLATFORM */}

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Platform
                      </p>

                      <p className="mt-1 text-sm font-medium capitalize text-slate-800">
                        {selectedLive.platform}
                      </p>
                    </div>

                    {/* POST DATE */}

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Post Date
                      </p>

                      <p className="mt-1 text-sm text-slate-700">
                        {new Date(
                          `${selectedLive.post_date}T00:00:00`
                        ).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    {/* NOTES */}

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Notes
                      </p>

                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {selectedLive.notes || "No notes available."}
                      </p>
                    </div>

                    {/* STATUS */}

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        Current Status
                      </p>

                      <p className="mt-1 text-sm font-medium capitalize text-slate-800">
                        {selectedLive.status}
                      </p>
                    </div>

                    {/* ACTIONS */}

                    <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">

                      {/* EDIT LIVE */}

                      <button
                        type="button"
                        onClick={() => handleOpenEditLive(selectedLive)}
                        disabled={isUpdating}
                        className="rounded-lg border border-[#2E3192]/20 bg-[#2E3192]/5 px-4 py-2 text-xs font-semibold text-[#2E3192] transition-colors hover:bg-[#2E3192]/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Edit Live
                      </button>

                      {/* MARK AS LIVE */}

                      {selectedLive.status === "planned" && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            void handleUpdateLiveStatus(
                              selectedLive.uuid,
                              "live"
                            )
                          }
                          className="rounded-lg bg-[#2E3192] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#25277d] focus:outline-none focus:ring-2 focus:ring-[#2E3192]/20 focus:ring-offset-1 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isUpdating &&
                          updatingLiveUuid === selectedLive.uuid
                            ? "Updating..."
                            : "Mark as Live"}
                        </button>
                      )}

                      {/* MARK AS COMPLETED */}

                      {selectedLive.status === "live" && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            void handleUpdateLiveStatus(
                              selectedLive.uuid,
                              "completed"
                            )
                          }
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isUpdating &&
                          updatingLiveUuid === selectedLive.uuid
                            ? "Updating..."
                            : "Mark as Completed"}
                        </button>
                      )}

                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =====================================================
            CREATE / EDIT LIVE MODAL
        ===================================================== */}

        {isLiveFormOpen && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 px-4 py-6 backdrop-blur-[2px]"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                handleCloseLiveForm();
              }
            }}
          >
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">

              {/* MODAL HEADER */}

              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">

                <div>
                  <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
                    Ads Social Calendar Live
                  </h2>

                  <p className="mt-0.5 text-[10px] text-slate-400 sm:text-xs">
                    {editingLive
                      ? "Update your live activity details"
                      : "Create a new social media live activity"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseLiveForm}
                  disabled={isCreating || isEditing}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Close live form"
                >
                  <span className="text-lg leading-none">
                    ×
                  </span>
                </button>

              </div>

              {/* FORM CONTENT */}

              <div className="px-5 py-5">

                <SocialCalendarLiveForm
                  key={editingLive?.uuid || "create-live"}
                  mode={editingLive ? "edit" : "create"}
                  live={editingLive}
                  isLoading={isCreating || isEditing}
                  onSubmit={(payload) => {
                    if (editingLive) {
                      return handleEditLive(
                        payload as UpdateEmployeeSocialCalendarLivePayload
                      );
                    }

                    return handleCreateLive(
                      payload as CreateEmployeeSocialCalendarLivePayload
                    );
                  }}
                  onCancel={handleCloseLiveForm}
                />

              </div>
            </div>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}