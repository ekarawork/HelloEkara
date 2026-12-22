
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import ProtectedRoute from "@/src/components/admin/auth/ProtectedRoute";
import AdminNavbar from "@/src/components/admin/AdminNavbar";

import SocialCalendarToolbar from "@/src/components/admin/social-calendar/SocialCalendarToolbar";
import SocialCalendarFilters from "@/src/components/admin/social-calendar/SocialCalendarFilters";
import SocialCalendarCalendar from "@/src/components/admin/social-calendar/SocialCalendarCalendar";
import SocialCalendarPostModal from "@/src/components/admin/social-calendar/SocialCalendarPostModal";
import SocialCalendarDetails from "@/src/components/admin/social-calendar/SocialCalendarDetails";
import SocialCalendarSkeleton from "@/src/components/admin/social-calendar/SocialCalendarSkeleton";
import SocialCalendarForm from "@/src/components/admin/social-calendar/SocialCalendarForm";
import SocialCalendarPublishModal from "@/src/components/admin/social-calendar/SocialCalendarPublishModal";
import SocialCalendarLiveForm from "@/src/components/admin/social-calendar/SocialCalendarLiveForm";
import SocialCalendarLiveDetails from "@/src/components/admin/social-calendar/SocialCalendarLiveDetails";
import SocialCalendarInstagramPreview from "@/src/components/admin/social-calendar/SocialCalendarInstagramPreview";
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
  SocialCalendarPostMedia,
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

/* ========================= SOCIAL CALENDAR UPLOAD MEDIA ========================= */

interface SocialCalendarUploadMedia {
  thumbnail?: File | null;
  video?: File | null;
  images?: File[];
}

/* ========================= HELPERS ========================= */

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

/* ========================= COMPONENT ========================= */

export default function SocialCalendarPage() {
  /* ========================= SOCIAL CALENDAR HOOK ========================= */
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

  /* ========================= SOCIAL CALENDAR LIVE HOOK ========================= */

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

  /* ========================= CLIENT HOOK ========================= */

  const { getClients } = useClient();

  /* ========================= EMPLOYEE HOOK ========================= */

  const { getEmployees } = useEmployee();

  /* ========================= CALENDAR STATE ========================= */

  const [currentDate, setCurrentDate] = useState<Date>(
    getMonthStart(new Date())
  );

  /* ========================= DATA STATE ========================= */

  const [posts, setPosts] = useState<SocialCalendarPost[]>([]);

  const [lives, setLives] = useState<SocialCalendarLive[]>([]);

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

  /* ========================= POST FILTER STATE ========================= */

  const [clientId, setClientId] = useState<string>("");

const [status, setStatus] = useState<
  SocialCalendarStatus | SocialCalendarLiveStatus | ""
>("");

  const [contentType, setContentType] = useState<
    SocialCalendarContentType | ""
  >("");

  /* ========================= LIVE FILTER STATE ========================= */

  const [liveEmployeeId, setLiveEmployeeId] =
    useState<string>("");

const [platform, setPlatform] = useState<
  SocialCalendarPlatform | SocialCalendarLivePlatform | ""
>("");

  /* ========================= POST MODAL STATE ========================= */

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

  /* ========================= SCHEDULE MODAL STATE ========================= */

  const [isScheduleModalOpen, setIsScheduleModalOpen] =
    useState<boolean>(false);

  const [postToSchedule, setPostToSchedule] =
    useState<SocialCalendarPost | null>(null);

  const [scheduledAt, setScheduledAt] =
    useState<string>("");

  /* ========================= PUBLISH MODAL STATE ========================= */

  const [isPublishModalOpen, setIsPublishModalOpen] =
    useState<boolean>(false);

  const [postToPublish, setPostToPublish] =
    useState<SocialCalendarPost | null>(null);

  /* ========================= LIVE MODAL STATE ========================= */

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

  /* ========================= LOAD CLIENTS ========================= */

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

/* ========================= LOAD INSTAGRAM PREVIEW ACCOUNTS ========================= */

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

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  /* ========================= LOAD EMPLOYEES ========================= */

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

  /* ========================= LOAD POSTS ========================= */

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

    /* CLIENT FILTER */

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

    /* CONTENT TYPE FILTER */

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

  /* ========================= LOAD LIVES ========================= */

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

    /* EMPLOYEE FILTER */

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

  /* ========================= MONTH NAVIGATION ========================= */

  const handlePreviousMonth = useCallback(() => {
    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() - 1,
        1
      );
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() + 1,
        1
      );
    });
  }, []);

  const handleToday = useCallback(() => {
    setCurrentDate(
      getMonthStart(new Date())
    );
  }, []);

const handleResetFilters = useCallback(() => {
  setClientId("");
  setLiveEmployeeId("");
  setPlatform("");
  setStatus("");
  setContentType("");
}, []);

  /* =========================================================
     SOCIAL CALENDAR POST HANDLERS
  ========================================================= */

  /* ========================= CREATE POST ========================= */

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

  /* ========================= EDIT POST ========================= */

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

  /* ========================= VIEW POST DETAILS ========================= */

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

  /* ========================= DELETE POST ========================= */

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

  /* ========================= SCHEDULE POST ========================= */

  const handleSchedule = useCallback(
    (post: SocialCalendarPost) => {
      clearError();

      setPostToSchedule(post);
      setScheduledAt("");
      setIsScheduleModalOpen(true);
    },
    [clearError]
  );

  /* ========================= SUBMIT SCHEDULE ========================= */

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

  /* ========================= OPEN PUBLISH MODAL ========================= */

  const handlePublish = useCallback(
    (post: SocialCalendarPost) => {
      setPostToPublish(post);
      setIsPublishModalOpen(true);
    },
    []
  );

  /* ========================= CONFIRM PUBLISH ========================= */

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

  /* ========================= CLOSE PUBLISH MODAL ========================= */

  const handleClosePublishModal = useCallback(() => {
    if (isLoading) {
      return;
    }

    setIsPublishModalOpen(false);
    setPostToPublish(null);
  }, [isLoading]);

  /* ========================= CLOSE SCHEDULE MODAL ========================= */

  const handleCloseScheduleModal = useCallback(() => {
    if (isLoading) {
      return;
    }

    setIsScheduleModalOpen(false);
    setPostToSchedule(null);
    setScheduledAt("");
  }, [isLoading]);

/* ========================= SUBMIT POST FORM ========================= */

const handleSubmit = useCallback(
  async (
    payload: CreateSocialCalendarPostPayload,
    media: SocialCalendarUploadMedia
  ): Promise<void> => {

    /* UPDATE POST */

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

    /* CREATE POST */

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

  /* ========================= CLOSE POST MODAL ========================= */

  const handleClosePostModal = useCallback(() => {
    if (isLoading) {
      return;
    }

    setIsPostModalOpen(false);
    setSelectedPost(null);
    setIsEditMode(false);
    setSelectedPostDate("");
  }, [isLoading]);

  /* ========================= CLOSE POST DETAILS ========================= */

  const handleCloseDetails = useCallback(() => {
    if (isLoading) {
      return;
    }

    setIsDetailsOpen(false);
    setSelectedPost(null);
  }, [isLoading]);

  /* =========================================================
     SOCIAL CALENDAR LIVE HANDLERS
  ========================================================= */

  /* ========================= CREATE LIVE ========================= */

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

  /* ========================= EDIT LIVE ========================= */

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

  /* ========================= VIEW LIVE DETAILS ========================= */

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

  /* ========================= DELETE LIVE ========================= */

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

  /* ========================= UPDATE LIVE STATUS ========================= */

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

      /* Refresh full details after status update */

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

  /* ========================= SUBMIT LIVE FORM ========================= */

  const handleLiveSubmit = useCallback(
    async (
      payload: CreateSocialCalendarLivePayload
    ): Promise<void> => {
      /* UPDATE LIVE */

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

      /* CREATE LIVE */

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

  /* ========================= CLOSE LIVE FORM ========================= */

  const handleCloseLiveForm = useCallback(() => {
    if (isLiveLoading) {
      return;
    }

    setIsLiveFormOpen(false);
    setSelectedLive(null);
    setIsLiveEditMode(false);
    setSelectedLiveDate("");
  }, [isLiveLoading]);

  /* ========================= CLOSE LIVE DETAILS ========================= */

  const handleCloseLiveDetails = useCallback(() => {
    if (isLiveLoading) {
      return;
    }

    setIsLiveDetailsOpen(false);
    setSelectedLive(null);
  }, [isLiveLoading]);

  /* ========================= RENDER ========================= */

  return (
    <ProtectedRoute
      allowedRoles={["SUPER_ADMIN", "ADMIN"]}
    >
      <div className="min-h-screen bg-slate-50 text-slate-900">

        <AdminNavbar />

        <main className="w-full px-4 py-6 sm:px-6 lg:px-8">


{/* ========================= CALENDAR WORKSPACE ========================= */}

<div className="grid grid-cols-1 gap-4 xl:grid-cols-[210px_minmax(0,1fr)_340px] 2xl:grid-cols-[220px_minmax(0,1fr)_380px]">

  {/* ========================= LEFT: FILTERS ========================= */}

  <aside className="min-w-0">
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
    />
  </aside>

  {/* ========================= CENTER: CALENDAR ========================= */}

  <section className="min-w-0">

    {/* TOOLBAR */}

    <div className="mb-4">
      <SocialCalendarToolbar
        currentDate={currentDate}
        onPreviousMonth={handlePreviousMonth}
        onNextMonth={handleNextMonth}
        onToday={handleToday}
        onCreatePost={handleCreate}
        onCreateLive={() => handleCreateLive()}
      />
    </div>

    {/* POST ERROR */}

    {error && (
      <div
        role="alert"
        className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
      >
        {error}
      </div>
    )}

    {/* LIVE ERROR */}

    {liveError && (
      <div
        role="alert"
        className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
      >
        {liveError}
      </div>
    )}

    {/* CALENDAR */}

    {(isLoading || isLiveLoading) &&
    posts.length === 0 &&
    lives.length === 0 ? (
      <SocialCalendarSkeleton />
    ) : (
      <SocialCalendarCalendar
        currentDate={currentDate}
        posts={posts}
        lives={lives}
        onAddPost={handleCreate}
        onAddLive={handleCreateLive}
        onViewPost={handleView}
        onEditPost={handleEdit}
        onDeletePost={handleDelete}
        onViewLive={handleViewLive}
        onEditLive={handleEditLive}
        onDeleteLive={handleDeleteLive}
      />
    )}

  </section>

  {/* ========================= RIGHT: INSTAGRAM PREVIEW ========================= */}

  <aside className="min-w-0">
    <SocialCalendarInstagramPreview
  posts={posts}
  accounts={instagramAccounts}
  clients={clients}
  selectedClientId={instagramPreviewClientId}
  onClientChange={setInstagramPreviewClientId}
/>
  </aside>

</div>


        </main>

        {/* =========================================================
            SOCIAL POST MODALS
        ========================================================= */}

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
          <div className="space-y-5">

            <div>
              <label
                htmlFor="scheduled-at"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Select Schedule Date & Time
              </label>

              <input
                id="scheduled-at"
                type="datetime-local"
                value={scheduledAt}
                min={new Date(
                  Date.now() -
                  new Date().getTimezoneOffset() * 60000
                ).toISOString().slice(0, 16)}
                onChange={(event) =>
                  setScheduledAt(event.target.value)
                }
                disabled={isLoading}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <p className="mt-2 text-xs text-slate-500">
                Select a future date and time for this approved post.
              </p>
            </div>

            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={handleCloseScheduleModal}
                disabled={isLoading}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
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
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "Scheduling..." : "Schedule Post"}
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

        {/* =========================================================
            SOCIAL CALENDAR LIVE MODALS
        ========================================================= */}

        {/* CREATE / EDIT LIVE MODAL */}

        <SocialCalendarPostModal
          open={isLiveFormOpen}
          onClose={handleCloseLiveForm}
          title={
            isLiveEditMode
              ? "Ads Social Calendar Live"
              : "Ads Social Calendar Live"
          }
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

      </div>
    </ProtectedRoute>
  );
}
