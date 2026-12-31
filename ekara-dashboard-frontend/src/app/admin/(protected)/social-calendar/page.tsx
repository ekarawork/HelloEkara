"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  RefreshCw,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { Poppins } from "next/font/google";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";
import SocialCalendarDateTimePicker from "@/src/components/admin/social-calendar/SocialCalendarDateTimePicker";
import SocialCalendarToolbar from "@/src/components/admin/social-calendar/SocialCalendarToolbar";
import SocialCalendarFilters, {
  type ShootScheduleFilterStatus,
} from "@/src/components/admin/social-calendar/SocialCalendarFilters";
import SocialCalendarCalendar from "@/src/components/admin/social-calendar/SocialCalendarCalendar";
import SocialCalendarPostModal from "@/src/components/admin/social-calendar/SocialCalendarPostModal";
import SocialCalendarDetails from "@/src/components/admin/social-calendar/SocialCalendarDetails";
import SocialCalendarSkeleton from "@/src/components/admin/social-calendar/SocialCalendarSkeleton";
import SocialCalendarForm from "@/src/components/admin/social-calendar/SocialCalendarForm";
import SocialCalendarPublishModal from "@/src/components/admin/social-calendar/SocialCalendarPublishModal";
import SocialCalendarLiveForm from "@/src/components/admin/social-calendar/SocialCalendarLiveForm";
import SocialCalendarLiveDetails from "@/src/components/admin/social-calendar/SocialCalendarLiveDetails";
import SocialCalendarInstagramPreview from "@/src/components/admin/social-calendar/SocialCalendarInstagramPreview";
import useShootSchedule from "@/src/hooks/admin/useShootSchedule";

import SocialCalendarShootScheduleManager, {
  type ScheduleAction,
  type ShootScheduleManagerMode,
} from "@/src/components/admin/social-calendar/SocialCalendarShootScheduleManager";
import type {
  ShootSchedule,
  ShootScheduleListQuery,
  CreateShootSchedulePayload,
  UpdateShootSchedulePayload,
  DelayShootSchedulePayload,
} from "@/src/types/admin/shootSchedule.types";
import useSocialCalendar from "@/src/hooks/admin/useSocialCalendar";
import useSocialCalendarLive from "@/src/hooks/admin/useSocialCalendarLive";
import useClient from "@/src/hooks/admin/useClient";
import useEmployee from "@/src/hooks/admin/useEmployee";

import type {
  SocialCalendarPost,
  SocialCalendarSocialAccount,
  SocialCalendarListQuery,
  SocialCalendarPlatform,
  SocialCalendarStatus,
  SocialCalendarContentType,
  CreateSocialCalendarPostPayload,
  ScheduleSocialCalendarPostPayload,
} from "@/src/types/admin/socialCalendar.types";

import type {
  SocialCalendarClientOption,
  SocialCalendarEmployeeOption,
} from "@/src/components/admin/social-calendar/SocialCalendarFilters";

import type {
  SocialCalendarLive,
  SocialCalendarLiveListQuery,
  SocialCalendarLivePlatform,
  SocialCalendarLiveStatus,
  CreateSocialCalendarLivePayload,
} from "@/src/types/admin/socialCalendarLive.types";

/* =========================================================
   FONT
========================================================= */

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/* =========================================================
   ANIMATION VARIANTS
========================================================= */

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

const headerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

/* =========================================================
   UPLOAD MEDIA
========================================================= */

interface SocialCalendarUploadMedia {
  thumbnail?: File | null;
  video?: File | null;
  images?: File[];
}

/* =========================================================
   HELPERS
========================================================= */

const getMonthStart = (date: Date): Date => {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    1
  );
};

const getMonthEnd = (date: Date): Date => {
  return new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0
  );
};

const formatDate = (date: Date): string => {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

/* =========================================================
   PAGE
========================================================= */

export default function SocialCalendarPage() {
  /* =======================================================
     SOCIAL CALENDAR HOOK
  ======================================================= */

  const {
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    schedulePost,
    publishPost,
    getClientSocialAccounts,
    isLoading,
    error,
    clearError,
  } = useSocialCalendar();

  /* =======================================================
     SOCIAL CALENDAR LIVE HOOK
  ======================================================= */

  const {
    getLives,
    getLive,
    createLive,
    updateLive,
    updateLiveStatus,
    deleteLive,
    isLoading: isLiveLoading,
    error: liveError,
    clearError: clearLiveError,
  } = useSocialCalendarLive();

    const {
      createShootSchedule,
      getShootSchedules,
      getShootSchedule,
      updateShootSchedule,
      confirmShootSchedule,
      delayShootSchedule,
      completeShootSchedule,
      cancelShootSchedule,
      deleteShootSchedule,
      isLoading: isShootScheduleLoading,
    } = useShootSchedule();

  const { getClients } = useClient();

  const { getEmployees } = useEmployee();

  const [currentDate, setCurrentDate] = useState<Date>(
    getMonthStart(new Date())
  );

const [posts, setPosts] =
  useState<SocialCalendarPost[]>([]);

const [lives, setLives] =
  useState<SocialCalendarLive[]>([]);

const [shootSchedules, setShootSchedules] =
  useState<ShootSchedule[]>([]);

const [shootScheduleError, setShootScheduleError] =
  useState<string | null>(null);

const [selectedShootSchedule, setSelectedShootSchedule] =
  useState<ShootSchedule | null>(null);

const [shootScheduleMode, setShootScheduleMode] =
  useState<ShootScheduleManagerMode>(null);

const [shootScheduleDefaultDate, setShootScheduleDefaultDate] =
  useState<string | undefined>(undefined);

  const [clients, setClients] = useState<
    SocialCalendarClientOption[]
  >([]);

  const [employees, setEmployees] = useState<
    SocialCalendarEmployeeOption[]
  >([]);

  const [instagramAccounts, setInstagramAccounts] = useState<
    SocialCalendarSocialAccount[]
  >([]);

  const [instagramPreviewClientId, setInstagramPreviewClientId] =
    useState<string>("");

  const [clientId, setClientId] = useState<string>("");

  const [status, setStatus] = useState<
    SocialCalendarStatus | SocialCalendarLiveStatus | ""
  >("");

  const [contentType, setContentType] = useState<
    SocialCalendarContentType | ""
  >("");

  const [liveEmployeeId, setLiveEmployeeId] =
    useState<string>("");

  const [platform, setPlatform] = useState<
    SocialCalendarPlatform | SocialCalendarLivePlatform | ""
  >("");
  const [isPostModalOpen, setIsPostModalOpen] =
    useState<boolean>(false);

  const [isDetailsOpen, setIsDetailsOpen] =
    useState<boolean>(false);

  const [selectedPost, setSelectedPost] =
    useState<SocialCalendarPost | null>(null);

  const [selectedPostDate, setSelectedPostDate] =
    useState<string>("");

  const [isEditMode, setIsEditMode] =
    useState<boolean>(false);

  const [isScheduleModalOpen, setIsScheduleModalOpen] =
    useState<boolean>(false);

  const [postToSchedule, setPostToSchedule] =
    useState<SocialCalendarPost | null>(null);

  const [scheduledAt, setScheduledAt] =
    useState<string>("");

  const [isPublishModalOpen, setIsPublishModalOpen] =
    useState<boolean>(false);

  const [postToPublish, setPostToPublish] =
    useState<SocialCalendarPost | null>(null);

  const [isLiveFormOpen, setIsLiveFormOpen] =
    useState<boolean>(false);

  const [isLiveDetailsOpen, setIsLiveDetailsOpen] =
    useState<boolean>(false);

  const [selectedLive, setSelectedLive] =
    useState<SocialCalendarLive | null>(null);

  const [selectedLiveDate, setSelectedLiveDate] =
    useState<string>("");

  const [isLiveEditMode, setIsLiveEditMode] =
    useState<boolean>(false);

    const [shootStatus, setShootStatus] =
  useState<ShootScheduleFilterStatus>("");
  /* =======================================================
     LOAD CLIENTS
  ======================================================= */

  const loadClients = useCallback(async () => {
    const result = await getClients({
      limit: 1000,
      status: "ACTIVE",
    });

    if (result) {
      const clientOptions: SocialCalendarClientOption[] =
        result.rows.map((client) => ({
          id: client.id,
          uuid: client.uuid,
          name: client.name,
        }));

      setClients(clientOptions);
    } else {
      setClients([]);
    }
  }, [getClients]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  /* =======================================================
     LOAD INSTAGRAM PREVIEW ACCOUNTS
  ======================================================= */

  useEffect(() => {
    let cancelled = false;

    const loadInstagramAccounts = async () => {
      if (!instagramPreviewClientId) {
        setInstagramAccounts([]);
        return;
      }

      setInstagramAccounts([]);

      try {
        const result = await getClientSocialAccounts({
          client_id: Number(instagramPreviewClientId),
          platform: "instagram",
        });

        if (!cancelled) {
          setInstagramAccounts(result || []);
        }
      } catch (error) {
        console.error(
          "Failed to load Instagram preview accounts:",
          error
        );

        if (!cancelled) {
          setInstagramAccounts([]);
        }
      }
    };

    loadInstagramAccounts();

    return () => {
      cancelled = true;
    };
  }, [
    instagramPreviewClientId,
    getClientSocialAccounts,
  ]);

  /* =======================================================
     LOAD EMPLOYEES
  ======================================================= */

  const loadEmployees = useCallback(async () => {
    const result = await getEmployees({
      limit: 1000,
      status: "ACTIVE",
    });

    if (result) {
      const employeeOptions: SocialCalendarEmployeeOption[] =
        result.rows.map((employee) => ({
          id: employee.id,
          uuid: employee.uuid,
          first_name: employee.first_name,
          last_name: employee.last_name,
          email: employee.email,
        }));

      setEmployees(employeeOptions);
    } else {
      setEmployees([]);
    }
  }, [getEmployees]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  /* =======================================================
   SHOOT SCHEDULE EMPLOYEE OPTIONS
======================================================= */

const shootScheduleEmployees = employees.map((employee) => ({
  id: employee.id,
  uuid: employee.uuid,
  name: `${employee.first_name} ${employee.last_name}`.trim(),
}));

  /* =======================================================
     LOAD POSTS
  ======================================================= */

  const loadPosts = useCallback(async () => {
    clearError();

    const startDate = formatDate(
      getMonthStart(currentDate)
    );

    const endDate = formatDate(
      getMonthEnd(currentDate)
    );

    const query: SocialCalendarListQuery = {
      start_date: startDate,
      end_date: endDate,
    };

    if (clientId) {
      query.client_id = Number(clientId);
    }

    if (
      platform &&
      ["instagram", "facebook", "linkedin", "youtube"].includes(platform)
    ) {
      query.platform = platform as SocialCalendarPlatform;
    }

    if (
      status &&
      ["draft", "approved", "scheduled", "published", "Overdue"].includes(status)
    ) {
      query.status = status as SocialCalendarStatus;
    }

    if (contentType) {
      query.content_type = contentType;
    }

    const result = await getPosts(query);

    if (result) {
      setPosts(result.rows || []);
    } else {
      setPosts([]);
    }
  }, [
    currentDate,
    clientId,
    platform,
    status,
    contentType,
    getPosts,
    clearError,
  ]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  /* =======================================================
     LOAD LIVES
  ======================================================= */

  const loadLives = useCallback(async () => {
    clearLiveError();

    const startDate = formatDate(
      getMonthStart(currentDate)
    );

    const endDate = formatDate(
      getMonthEnd(currentDate)
    );

    const query: SocialCalendarLiveListQuery = {
      start_date: startDate,
      end_date: endDate,
    };

    if (liveEmployeeId) {
      query.employee_id = Number(liveEmployeeId);
    }

    if (
      platform &&
      ["meta", "google"].includes(platform)
    ) {
      query.platform = platform as SocialCalendarLivePlatform;
    }

    if (
      status &&
      ["planned", "live", "completed", "cancelled", "Overdue"].includes(status)
    ) {
      query.status = status as SocialCalendarLiveStatus;
    }

    const result = await getLives(query);

    if (result) {
      setLives(result.rows || []);
    } else {
      setLives([]);
    }
  }, [
    currentDate,
    liveEmployeeId,
    platform,
    status,
    getLives,
    clearLiveError,
  ]);

  useEffect(() => {
    loadLives();
  }, [loadLives]);

  const handleAddShootSchedule = (date?: string) => {
  setSelectedShootSchedule(null);
  setShootScheduleDefaultDate(date);
  setShootScheduleMode("create");
};

const handleEditShootSchedule = (
  schedule: ShootSchedule
) => {
  setSelectedShootSchedule(schedule);
  setShootScheduleMode("edit");
};

const handleViewShootSchedule = async (
  schedule: ShootSchedule
) => {
  const data = await getShootSchedule(schedule.uuid);

  if (!data) return;

  setSelectedShootSchedule(data);
  setShootScheduleMode("details");
};

const handleCloseShootSchedule = () => {
  setShootScheduleMode(null);
  setSelectedShootSchedule(null);
  setShootScheduleDefaultDate(undefined);
};

/* =========================================================
   DELETE SHOOT SCHEDULE
========================================================= */

const handleDeleteShootSchedule = (
  schedule: ShootSchedule
) => {
  setSelectedShootSchedule(schedule);
  setShootScheduleMode("details");
};

const handleSubmitShootSchedule = async (
  payload:
    | CreateShootSchedulePayload
    | UpdateShootSchedulePayload
) => {
  let result: ShootSchedule | null = null;

  if (shootScheduleMode === "edit") {
    if (!selectedShootSchedule) return;

    result = await updateShootSchedule(
      selectedShootSchedule.uuid,
      payload
    );
  } else if (shootScheduleMode === "create") {
    result = await createShootSchedule(
      payload as CreateShootSchedulePayload
    );
  }

  if (!result) return;

  handleCloseShootSchedule();

  await loadShootSchedules();
};

const handleShootScheduleAction = async (
  action: ScheduleAction,
  schedule: ShootSchedule,
  reason?: string,
  delayPayload?: DelayShootSchedulePayload
): Promise<boolean> => {
  let success = false;

  switch (action) {
    case "delete": {
      success = await deleteShootSchedule(
        schedule.uuid
      );

      break;
    }

    case "confirm": {
      const result = await confirmShootSchedule(
        schedule.uuid
      );

      success = result !== null;

      break;
    }

    case "complete": {
      const result = await completeShootSchedule(
        schedule.uuid
      );

      success = result !== null;

      break;
    }

    case "cancel": {
      if (!reason?.trim()) {
        return false;
      }

      const result = await cancelShootSchedule(
        schedule.uuid,
        {
          cancellation_reason: reason.trim(),
        }
      );

      success = result !== null;

      break;
    }

    case "delay": {
      if (!delayPayload) {
        return false;
      }

      if (
        !delayPayload.start_date ||
        !delayPayload.end_date ||
        !delayPayload.start_time ||
        !delayPayload.end_time ||
        !delayPayload.notes?.trim()
      ) {
        return false;
      }

      const result = await delayShootSchedule(
        schedule.uuid,
        {
          start_date: delayPayload.start_date,
          end_date: delayPayload.end_date,
          start_time: delayPayload.start_time,
          end_time: delayPayload.end_time,
          notes: delayPayload.notes.trim(),
        }
      );

      success = result !== null;

      break;
    }
  }

  if (!success) {
    return false;
  }

  handleCloseShootSchedule();

  await loadShootSchedules();

  return true;
};

  /* =======================================================
   LOAD SHOOT SCHEDULES
======================================================= */

const loadShootSchedules = useCallback(async () => {
  setShootScheduleError(null);

  const query: ShootScheduleListQuery = {
    start_date: formatDate(getMonthStart(currentDate)),
    end_date: formatDate(getMonthEnd(currentDate)),
    page: 1,
    limit: 100,
  };

  if (clientId) {
    query.client_id = Number(clientId);
  }

  if (liveEmployeeId) {
    query.employee_id = Number(liveEmployeeId);
  }

  const result = await getShootSchedules(query);

  if (!result) {
    setShootScheduleError(
      "Failed to load client shoot schedules."
    );
    return;
  }

  setShootSchedules(result.rows || []);
}, [
  currentDate,
  clientId,
  liveEmployeeId,
  getShootSchedules,
]);

useEffect(() => {
  void loadShootSchedules();
}, [loadShootSchedules]);

/* =======================================================
   FILTER SHOOT SCHEDULES
======================================================= */

const filteredShootSchedules = useMemo(() => {
  if (!shootStatus) {
    return shootSchedules;
  }

  return shootSchedules.filter(
    (schedule) =>
      String(schedule.status).toLowerCase() ===
      shootStatus.toLowerCase()
  );
}, [shootSchedules, shootStatus]);

  /* =======================================================
     MONTH NAVIGATION
  ======================================================= */

  const handlePreviousMonth = useCallback(() => {
    clearError();
    clearLiveError();

    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() - 1,
        1
      );
    });
  }, [clearError, clearLiveError]);

  const handleNextMonth = useCallback(() => {
    clearError();
    clearLiveError();

    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() + 1,
        1
      );
    });
  }, [clearError, clearLiveError]);

  const handleToday = useCallback(() => {
    clearError();
    clearLiveError();

    setCurrentDate(
      getMonthStart(new Date())
    );
  }, [clearError, clearLiveError]);

  /* =======================================================
     REFRESH
  ======================================================= */

const handleRefresh = useCallback(() => {
  void loadPosts();
  void loadLives();
  void loadShootSchedules();
}, [
  loadPosts,
  loadLives,
  loadShootSchedules,
]);

  /* =======================================================
     RESET FILTERS
  ======================================================= */

const handleResetFilters = useCallback(() => {
  setClientId("");
  setLiveEmployeeId("");
  setPlatform("");
  setStatus("");
  setContentType("");
  setShootStatus("");
}, []);

  /* =======================================================
     CREATE POST
  ======================================================= */

  const handleCreate = useCallback(
    (postDate?: string) => {
      clearError();

      setSelectedPost(null);
      setIsEditMode(false);
      setIsDetailsOpen(false);

      setSelectedPostDate(
        postDate || formatDate(new Date())
      );

      setIsPostModalOpen(true);
    },
    [clearError]
  );

  /* =======================================================
     EDIT POST
  ======================================================= */

  const handleEdit = useCallback(
    async (post: SocialCalendarPost) => {
      clearError();

      const data = await getPost(post.uuid);

      if (!data) {
        return;
      }

      setSelectedPost(data);
      setIsEditMode(true);

      setIsDetailsOpen(false);
      setIsPostModalOpen(true);
    },
    [getPost, clearError]
  );

  /* =======================================================
     VIEW POST DETAILS
  ======================================================= */

  const handleView = useCallback(
    async (post: SocialCalendarPost) => {
      clearError();

      const data = await getPost(post.uuid);

      if (!data) {
        return;
      }

      setSelectedPost(data);
      setIsDetailsOpen(true);
    },
    [getPost, clearError]
  );

  /* =======================================================
     DELETE POST
  ======================================================= */

  const handleDelete = useCallback(
    async (post: SocialCalendarPost) => {
      const success = await deletePost(post.uuid);

      if (!success) {
        return;
      }

      setPosts((previousPosts) =>
        previousPosts.filter(
          (item) => item.uuid !== post.uuid
        )
      );

      if (selectedPost?.uuid === post.uuid) {
        setSelectedPost(null);
        setIsDetailsOpen(false);
        setIsPostModalOpen(false);
        setIsEditMode(false);
      }
    },
    [deletePost, selectedPost]
  );

  /* =======================================================
     SCHEDULE POST
  ======================================================= */

  const handleSchedule = useCallback(
    (post: SocialCalendarPost) => {
      clearError();

      setPostToSchedule(post);
      setScheduledAt("");
      setIsScheduleModalOpen(true);
    },
    [clearError]
  );

  /* =======================================================
     SUBMIT SCHEDULE
  ======================================================= */

  const handleScheduleSubmit = useCallback(
    async () => {
      if (!postToSchedule || !scheduledAt) {
        return;
      }

      const selectedDate = new Date(scheduledAt);

      if (
        Number.isNaN(selectedDate.getTime()) ||
        selectedDate.getTime() <= Date.now()
      ) {
        return;
      }

      const payload: ScheduleSocialCalendarPostPayload = {
        scheduled_at: selectedDate.toISOString(),
      };

      const result = await schedulePost(
        postToSchedule.uuid,
        payload
      );

      if (!result) {
        return;
      }

      setIsScheduleModalOpen(false);
      setPostToSchedule(null);
      setScheduledAt("");

      await loadPosts();

      const updatedPost = await getPost(
        postToSchedule.uuid
      );

      if (updatedPost) {
        setSelectedPost(updatedPost);
      }
    },
    [
      postToSchedule,
      scheduledAt,
      schedulePost,
      loadPosts,
      getPost,
    ]
  );

  /* =======================================================
     OPEN PUBLISH MODAL
  ======================================================= */

  const handlePublish = useCallback(
    (post: SocialCalendarPost) => {
      setPostToPublish(post);
      setIsPublishModalOpen(true);
    },
    []
  );

  /* =======================================================
     CONFIRM PUBLISH
  ======================================================= */

  const handleConfirmPublish = useCallback(
    async () => {
      if (!postToPublish) {
        return;
      }

      const result = await publishPost(
        postToPublish.uuid
      );

      if (!result) {
        return;
      }

      setIsPublishModalOpen(false);
      setPostToPublish(null);

      await loadPosts();

      const updatedPost = await getPost(
        postToPublish.uuid
      );

      if (updatedPost) {
        setSelectedPost(updatedPost);
      }
    },
    [
      postToPublish,
      publishPost,
      loadPosts,
      getPost,
    ]
  );

  /* =======================================================
     CLOSE PUBLISH MODAL
  ======================================================= */

  const handleClosePublishModal = useCallback(() => {
    if (isLoading) {
      return;
    }

    setIsPublishModalOpen(false);
    setPostToPublish(null);
  }, [isLoading]);

  /* =======================================================
     CLOSE SCHEDULE MODAL
  ======================================================= */

  const handleCloseScheduleModal = useCallback(() => {
    if (isLoading) {
      return;
    }

    setIsScheduleModalOpen(false);
    setPostToSchedule(null);
    setScheduledAt("");
  }, [isLoading]);

  /* =======================================================
     SUBMIT POST FORM
  ======================================================= */

  const handleSubmit = useCallback(
    async (
      payload: CreateSocialCalendarPostPayload,
      media: SocialCalendarUploadMedia
    ): Promise<void> => {
      if (isEditMode && selectedPost) {
        const updatedPost = await updatePost(
          selectedPost.uuid,
          payload,
          media
        );

        if (!updatedPost) {
          return;
        }

        setIsPostModalOpen(false);
        setSelectedPost(null);
        setIsEditMode(false);

        await loadPosts();

        return;
      }

      const createdPost = await createPost(
        payload,
        media
      );

      if (!createdPost) {
        return;
      }

      setIsPostModalOpen(false);
      setSelectedPost(null);
      setIsEditMode(false);

      await loadPosts();
    },
    [
      isEditMode,
      selectedPost,
      updatePost,
      createPost,
      loadPosts,
    ]
  );

  /* =======================================================
     CLOSE POST MODAL
  ======================================================= */

  const handleClosePostModal = useCallback(() => {
    if (isLoading) {
      return;
    }

    setIsPostModalOpen(false);
    setSelectedPost(null);
    setIsEditMode(false);
    setSelectedPostDate("");
  }, [isLoading]);

  /* =======================================================
     CLOSE POST DETAILS
  ======================================================= */

  const handleCloseDetails = useCallback(() => {
    if (isLoading) {
      return;
    }

    setIsDetailsOpen(false);
    setSelectedPost(null);
  }, [isLoading]);

  /* =======================================================
     CREATE LIVE
  ======================================================= */

  const handleCreateLive = useCallback(
    (liveDate?: string) => {
      clearLiveError();

      setSelectedLive(null);
      setIsLiveEditMode(false);
      setIsLiveDetailsOpen(false);

      setSelectedLiveDate(
        liveDate || formatDate(new Date())
      );

      setIsLiveFormOpen(true);
    },
    [clearLiveError]
  );

  /* =======================================================
     EDIT LIVE
  ======================================================= */

  const handleEditLive = useCallback(
    async (live: SocialCalendarLive) => {
      clearLiveError();

      const data = await getLive(live.uuid);

      if (!data) {
        return;
      }

      setSelectedLive(data);
      setIsLiveEditMode(true);

      setIsLiveDetailsOpen(false);
      setIsLiveFormOpen(true);
    },
    [getLive, clearLiveError]
  );

  /* =======================================================
     VIEW LIVE DETAILS
  ======================================================= */

  const handleViewLive = useCallback(
    async (live: SocialCalendarLive) => {
      clearLiveError();

      const data = await getLive(live.uuid);

      if (!data) {
        return;
      }

      setSelectedLive(data);
      setIsLiveDetailsOpen(true);
    },
    [getLive, clearLiveError]
  );

  /* =======================================================
     DELETE LIVE
  ======================================================= */

  const handleDeleteLive = useCallback(
    async (live: SocialCalendarLive) => {
      const success = await deleteLive(live.uuid);

      if (!success) {
        return;
      }

      setLives((previousLives) =>
        previousLives.filter(
          (item) => item.uuid !== live.uuid
        )
      );

      if (selectedLive?.uuid === live.uuid) {
        setSelectedLive(null);
        setIsLiveDetailsOpen(false);
        setIsLiveFormOpen(false);
        setIsLiveEditMode(false);
      }
    },
    [deleteLive, selectedLive]
  );

  /* =======================================================
     UPDATE LIVE STATUS
  ======================================================= */

  const handleLiveStatusUpdate = useCallback(
    async (
      live: SocialCalendarLive,
      nextStatus: "live" | "completed"
    ) => {
      const updatedLive = await updateLiveStatus(
        live.uuid,
        {
          status: nextStatus,
        }
      );

      if (!updatedLive) {
        return;
      }

      setSelectedLive(updatedLive);

      await loadLives();

      const refreshedLive = await getLive(live.uuid);

      if (refreshedLive) {
        setSelectedLive(refreshedLive);
      }
    },
    [
      updateLiveStatus,
      loadLives,
      getLive,
    ]
  );

  /* =======================================================
     SUBMIT LIVE FORM
  ======================================================= */

  const handleLiveSubmit = useCallback(
    async (
      payload: CreateSocialCalendarLivePayload
    ): Promise<void> => {
      if (isLiveEditMode && selectedLive) {
        const updatedLive = await updateLive(
          selectedLive.uuid,
          payload
        );

        if (!updatedLive) {
          return;
        }

        setIsLiveFormOpen(false);
        setSelectedLive(null);
        setIsLiveEditMode(false);
        setSelectedLiveDate("");

        await loadLives();

        return;
      }

      const createdLive = await createLive(payload);

      if (!createdLive) {
        return;
      }

      setIsLiveFormOpen(false);
      setSelectedLive(null);
      setIsLiveEditMode(false);
      setSelectedLiveDate("");

      await loadLives();
    },
    [
      isLiveEditMode,
      selectedLive,
      updateLive,
      createLive,
      loadLives,
    ]
  );

  /* =======================================================
     CLOSE LIVE FORM
  ======================================================= */

  const handleCloseLiveForm = useCallback(() => {
    if (isLiveLoading) {
      return;
    }

    setIsLiveFormOpen(false);
    setSelectedLive(null);
    setIsLiveEditMode(false);
    setSelectedLiveDate("");
  }, [isLiveLoading]);

  /* =======================================================
     CLOSE LIVE DETAILS
  ======================================================= */

  const handleCloseLiveDetails = useCallback(() => {
    if (isLiveLoading) {
      return;
    }

    setIsLiveDetailsOpen(false);
    setSelectedLive(null);
  }, [isLiveLoading]);

  /* =======================================================
     LOADING STATE
  ======================================================= */

const isInitialLoading =
  (isLoading || isLiveLoading || isShootScheduleLoading) &&
  posts.length === 0 &&
  lives.length === 0 &&
  shootSchedules.length === 0;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <ProtectedRoute
      allowedRoles={["SUPER_ADMIN", "ADMIN"]}
    >
      <div
        className={`${poppins.className} min-h-screen bg-[#F8FAFF] text-slate-900`}
      >
<AdminNavbar />

<div className="w-full min-w-0 transition-[padding] duration-300 ease-in-out lg:pl-[72px] lg:peer-hover:pl-[260px]">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <motion.header
            variants={headerVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full overflow-hidden border-b border-slate-200/70 bg-white px-4 py-5 shadow-[0_2px_12px_rgba(15,23,42,0.025)] sm:px-5 lg:px-7 lg:py-6"
          >
            <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-indigo-50/80 blur-3xl" />

            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* TITLE */}

              <div className="flex min-w-0 items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 text-[#2E3192] shadow-sm">
                  <CalendarDays
                    size={21}
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Social Calendar
                  </h1>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Plan, organize and manage social media posts and live campaigns.
                  </p>
                </div>

              </div>

              {/* REFRESH */}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={isLoading || isLiveLoading || isShootScheduleLoading}
                className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 text-xs font-semibold text-[#2E3192] shadow-sm transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <RefreshCw
                  size={15}
                  strokeWidth={2}
                  className={
                    isLoading || isLiveLoading || isShootScheduleLoading
                      ? "animate-spin"
                      : ""
                  }
                />

                <span>
                  {isLoading || isLiveLoading || isShootScheduleLoading
                    ? "Refreshing..."
                    : "Refresh"}
                </span>
              </button>

            </div>
          </motion.header>

          {/* =================================================
              ERROR ALERTS
          ================================================= */}

          {(error || liveError || shootScheduleError) && (
            <motion.section
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
              className="w-full px-4 pt-5 sm:px-5 lg:px-7"
            >
              <div className="space-y-3">

                {error && (
                  <div
                    role="alert"
                    className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm">
                        <AlertCircle size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-red-700 sm:text-sm">
                          Failed to load Social Posts
                        </p>

                        <p className="mt-1 break-words text-xs leading-5 text-red-600 sm:text-sm">
                          {error}
                        </p>
                      </div>

                    </div>

                    <button
                      type="button"
                      onClick={handleRefresh}
                      disabled={isLoading || isLiveLoading}
                      className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RefreshCw
                        size={14}
                        className={
                          isLoading ? "animate-spin" : ""
                        }
                      />
                      Try Again
                    </button>
                  </div>
                )}

                {liveError && (
                  <div
                    role="alert"
                    className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-red-600 shadow-sm">
                        <AlertCircle size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-red-700 sm:text-sm">
                          Failed to load Social Calendar Lives
                        </p>

                        <p className="mt-1 break-words text-xs leading-5 text-red-600 sm:text-sm">
                          {liveError}
                        </p>
                      </div>

                    </div>

                    <button
                      type="button"
                      onClick={handleRefresh}
                      disabled={isLoading || isLiveLoading}
                      className="inline-flex h-9 w-fit shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-all duration-200 hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RefreshCw
                        size={14}
                        className={
                          isLiveLoading ? "animate-spin" : ""
                        }
                      />
                      Try Again
                    </button>
                  </div>
                )}

                {shootScheduleError && (
  <div
    role="alert"
    className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4"
  >
    <div className="flex items-start gap-3">
      <AlertCircle
        size={20}
        className="shrink-0 text-red-600"
      />

      <div>
        <p className="text-sm font-bold text-red-700">
          Failed to load Shoot Schedules
        </p>

        <p className="mt-1 text-xs text-red-600">
          {shootScheduleError}
        </p>
      </div>
    </div>

    <button
      type="button"
      onClick={handleRefresh}
      disabled={isShootScheduleLoading}
      className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700"
    >
      Try Again
    </button>
  </div>
)}

              </div>
            </motion.section>
          )}

          {/* =================================================
              MAIN CONTENT
          ================================================= */}

          <main className="w-full min-w-0 px-4 pb-8 pt-5 sm:px-5 sm:pt-6 lg:px-7 lg:pt-6">

            {/* =================================================
                TOOLBAR
            ================================================= */}

            <motion.div
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              className="mb-5"
            >
              <SocialCalendarToolbar
                currentDate={currentDate}
                onPreviousMonth={handlePreviousMonth}
                onNextMonth={handleNextMonth}
                onToday={handleToday}
                onCreatePost={handleCreate}
                onCreateLive={() => handleCreateLive()}
                onCreateShootSchedule={() => handleAddShootSchedule()}
              />
            </motion.div>

            {/* =================================================
                CALENDAR WORKSPACE
            ================================================= */}

            {isInitialLoading ? (
              <SocialCalendarSkeleton />
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full"
              >

                <div className="grid w-full grid-cols-1 items-start gap-5 xl:grid-cols-[230px_minmax(0,1fr)_330px] 2xl:grid-cols-[250px_minmax(0,1fr)_370px] xl:items-stretch xl:gap-5">

                  {/* =========================================
                      LEFT - FILTERS
                  ========================================= */}

                  <motion.aside
                    variants={itemVariants}
                    className="h-full min-w-0"
                  >
                    <div className="h-full min-w-0">
                      <SocialCalendarFilters
                        clients={clients}
                        employees={employees}
                        currentDate={currentDate}
                        onDateChange={setCurrentDate}
                        clientId={clientId}
                        employeeId={liveEmployeeId}
                        platform={platform}
                        status={status}
                        contentType={contentType}
                        onClientChange={setClientId}
                        onEmployeeChange={setLiveEmployeeId}
                        onPlatformChange={setPlatform}
                        onStatusChange={setStatus}
                        onContentTypeChange={setContentType}
                        onReset={handleResetFilters}
                        shootStatus={shootStatus}
                        onShootStatusChange={setShootStatus}
                      />
                    </div>
                  </motion.aside>

                  {/* =========================================
                      CENTER - CALENDAR
                  ========================================= */}

                  <motion.section
                    variants={itemVariants}
                    className="flex min-h-0 min-w-0 flex-col"
                  >
                    <div className="flex min-h-0 min-w-0 flex-1 flex-col transition-all duration-200 xl:hover:-translate-y-0.5">

                      <SocialCalendarCalendar
                        currentDate={currentDate}

                        posts={posts}
                        lives={lives}
                        shootSchedules={filteredShootSchedules}

                        onAddPost={handleCreate}
                        onAddLive={handleCreateLive}
                        onAddShootSchedule={handleAddShootSchedule}

                        onViewPost={handleView}
                        onEditPost={handleEdit}
                        onDeletePost={handleDelete}

                        onViewLive={handleViewLive}
                        onEditLive={handleEditLive}
                        onDeleteLive={handleDeleteLive}

                        onViewShootSchedule={handleViewShootSchedule}
                        onEditShootSchedule={handleEditShootSchedule}
                        onDeleteShootSchedule={handleDeleteShootSchedule}
                      />

                    </div>
                  </motion.section>

                  {/* =========================================
                      RIGHT - INSTAGRAM PREVIEW
                  ========================================= */}

                  <motion.aside
                    variants={itemVariants}
                    className="h-full min-w-0"
                  >
                    <div className="h-full min-w-0">
                      <SocialCalendarInstagramPreview
                        posts={posts}
                        accounts={instagramAccounts}
                        clients={clients}
                        selectedClientId={instagramPreviewClientId}
                      />
                    </div>
                  </motion.aside>

                </div>

              </motion.div>
            )}

          </main>
        </div>

        {/* =================================================
            SOCIAL POST MODALS
        ================================================= */}

        {/* CREATE / EDIT POST MODAL */}

        <SocialCalendarPostModal
          open={isPostModalOpen}
          onClose={handleClosePostModal}
          title={
            isEditMode
              ? "Edit Social Post"
              : "Create Social Post"
          }
          isLoading={isLoading}
        >
          <SocialCalendarForm
            mode={isEditMode ? "edit" : "create"}
            post={selectedPost}
            clients={clients}
            isLoading={isLoading}
            defaultPostDate={selectedPostDate}
            onSubmit={handleSubmit}
            onCancel={handleClosePostModal}
          />
        </SocialCalendarPostModal>

        {/* POST DETAILS MODAL */}

        <SocialCalendarPostModal
          open={isDetailsOpen}
          onClose={handleCloseDetails}
          title="Social Post Details"
          isLoading={isLoading}
        >
          {selectedPost && (
            <SocialCalendarDetails
              post={selectedPost}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSchedule={handleSchedule}
              onPublish={handlePublish}
              isLoading={isLoading}
            />
          )}
        </SocialCalendarPostModal>

        {/* SCHEDULE POST MODAL */}

<SocialCalendarPostModal
  open={isScheduleModalOpen}
  onClose={handleCloseScheduleModal}
  title="Schedule Social Post"
  isLoading={isLoading}
>
  <div className="space-y-6">

    <SocialCalendarDateTimePicker
      value={scheduledAt}
      onChange={setScheduledAt}
      disabled={isLoading}
    />

    <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">

      <button
        type="button"
        onClick={handleCloseScheduleModal}
        disabled={isLoading}
        className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Cancel
      </button>

      <button
        type="button"
        onClick={handleScheduleSubmit}
        disabled={
          isLoading ||
          !scheduledAt ||
          new Date(scheduledAt).getTime() <= Date.now()
        }
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2E3192] to-[#4549BD] px-6 text-sm font-semibold text-white shadow-md shadow-indigo-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-900/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
      >
        {isLoading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Scheduling...
          </>
        ) : (
          <>
            <CalendarDays className="h-4 w-4" />
            Schedule Post
          </>
        )}
      </button>

    </div>
  </div>
</SocialCalendarPostModal>

        {/* PUBLISH CONFIRMATION MODAL */}

        <SocialCalendarPublishModal
          open={isPublishModalOpen}
          post={postToPublish}
          isLoading={isLoading}
          onClose={handleClosePublishModal}
          onConfirm={handleConfirmPublish}
        />

        {/* =================================================
            SOCIAL CALENDAR LIVE MODALS
        ================================================= */}

        {/* CREATE / EDIT LIVE MODAL */}

        <SocialCalendarPostModal
          open={isLiveFormOpen}
          onClose={handleCloseLiveForm}
          title="Ads Social Calendar Live"
          isLoading={isLiveLoading}
        >
          <SocialCalendarLiveForm
            mode={isLiveEditMode ? "edit" : "create"}
            live={selectedLive}
            employees={employees}
            isLoading={isLiveLoading}
            defaultLiveDate={selectedLiveDate}
            onSubmit={handleLiveSubmit}
            onCancel={handleCloseLiveForm}
          />
        </SocialCalendarPostModal>

        {/* LIVE DETAILS MODAL */}

        <SocialCalendarPostModal
          open={isLiveDetailsOpen}
          onClose={handleCloseLiveDetails}
          title="Social Calendar Live Details"
          isLoading={isLiveLoading}
        >
          {selectedLive && (
            <SocialCalendarLiveDetails
              live={selectedLive}
              onEdit={handleEditLive}
              onDelete={handleDeleteLive}
              onStatusUpdate={handleLiveStatusUpdate}
              isLoading={isLiveLoading}
            />
          )}
        </SocialCalendarPostModal>

<SocialCalendarShootScheduleManager
  mode={shootScheduleMode}
  schedule={selectedShootSchedule}
  clients={clients}
  employees={shootScheduleEmployees}
  defaultDate={shootScheduleDefaultDate}
  isLoading={isShootScheduleLoading}
  onClose={handleCloseShootSchedule}
  onSubmit={handleSubmitShootSchedule}
  onEdit={handleEditShootSchedule}
  onAction={handleShootScheduleAction}
/>

      </div>
    </ProtectedRoute>
  );
}