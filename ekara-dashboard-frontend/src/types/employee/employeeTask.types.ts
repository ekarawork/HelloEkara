
/* ========================= Employee Task Status ========================= */

export type EmployeeTaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "OVERDUE"
  | "CANCELLED";

  /* ========================= Employee Task Overdue Review Status ========================= */

export type EmployeeTaskOverdueReviewStatus =
  | "PENDING"
  | "VALID"
  | "INVALID";

/* ========================= Employee Task Priority ========================= */

export type EmployeeTaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

/* ========================= Employee Task Employee ========================= */

export interface EmployeeTaskEmployee {
  id: number;

  uuid?: string;

  first_name?: string;

  last_name?: string;

  name?: string;

  email?: string | null;

  employee_code?: string | null;

  department?: string | null;

  designation?: string | null;

  profile_image?: string | null;

  status?: string;
}

/* ========================= Employee Task User ========================= */

export interface EmployeeTaskUser {
  id: number;

  uuid?: string;

  first_name?: string;

  last_name?: string;

  name?: string;

  email?: string;

  profile_image?: string | null;
}

/* ========================= Employee Task ========================= */

export interface EmployeeTask {
  id: number;

  uuid: string;

  employee_id: number;

  title: string;

  description: string | null;

  category: string | null;

  priority: EmployeeTaskPriority;

  status: EmployeeTaskStatus;

  task_date: string;

  due_date: string | null;

  reminder_at: string | null;

  completed_at: string | null;

  notes: string | null;

    /* Overdue Reason Review */

  overdue_reason: string | null;

  overdue_reason_submitted_at: string | null;

  overdue_review_status: EmployeeTaskOverdueReviewStatus | null;

  overdue_admin_remark: string | null;

  overdue_reviewed_by: number | null;

  overdue_reviewed_at: string | null;

  created_by: number | null;

  updated_by: number | null;

  deleted_at?: string | null;

  createdAt: string;

  updatedAt: string;

  employee?: EmployeeTaskEmployee | null;

  createdBy?: EmployeeTaskUser | null;

  updatedBy?: EmployeeTaskUser | null;
}

/* ========================= Employee Task List Item ========================= */

export interface EmployeeTaskListItem {
  id: number;

  uuid: string;

  employee_id: number;

  title: string;

  description?: string | null;

  category?: string | null;

  priority: EmployeeTaskPriority;

  status: EmployeeTaskStatus;

  task_date: string;

  due_date: string | null;

  reminder_at?: string | null;

  completed_at: string | null;

  notes?: string | null;

    /* Overdue Reason Review */

  overdue_reason?: string | null;

  overdue_reason_submitted_at?: string | null;

  overdue_review_status?: EmployeeTaskOverdueReviewStatus | null;

  overdue_admin_remark?: string | null;

  overdue_reviewed_by?: number | null;

  overdue_reviewed_at?: string | null;

  createdAt: string;

  updatedAt: string;
}

/* ========================= Create Employee Task Payload ========================= */

export interface CreateEmployeeTaskPayload {
  title: string;

  description?: string | null;

  category?: string | null;

  priority?: EmployeeTaskPriority;

  status?: Exclude<
    EmployeeTaskStatus,
    "OVERDUE" | "CANCELLED"
  >;

  task_date: string;

  due_date?: string | null;

  reminder_at?: string | null;

  notes?: string | null;
}

/* ========================= Update Employee Task Payload ========================= */

export interface UpdateEmployeeTaskPayload {
  title?: string;

  description?: string | null;

  category?: string | null;

  priority?: EmployeeTaskPriority;

  task_date?: string;

  due_date?: string | null;

  reminder_at?: string | null;

  notes?: string | null;
}

/* ========================= Employee Task Status Payload ========================= */

export interface EmployeeTaskStatusPayload {
  status: EmployeeTaskStatus;
}

/* ========================= Complete Employee Task Payload ========================= */

export interface CompleteEmployeeTaskPayload {
  notes?: string | null;
}

/* ========================= Submit Overdue Reason Payload ========================= */

export interface SubmitEmployeeTaskOverdueReasonPayload {
  reason: string;
}

/* ========================= Employee Task Filters ========================= */

export interface EmployeeTaskFilters {
  search: string;

  status: EmployeeTaskStatus | "";

  priority: EmployeeTaskPriority | "";

  task_date: string;

  due_date: string;
}

/* ========================= Default Employee Task Filters ========================= */

export const DEFAULT_EMPLOYEE_TASK_FILTERS: EmployeeTaskFilters = {
  search: "",

  status: "",

  priority: "",

  task_date: "",

  due_date: "",
};

/* ========================= Employee Task Pagination ========================= */

export interface EmployeeTaskPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}

/* ========================= Employee Task List Query ========================= */

export interface EmployeeTaskListQuery {
  page?: number;

  limit?: number;

  search?: string;

  status?: EmployeeTaskStatus | "";

  priority?: EmployeeTaskPriority | "";

  task_date?: string;

  due_date?: string;
}

/* ========================= Employee Task List Response Data ========================= */

export interface EmployeeTaskListResponseData {
  count: number;

  rows: EmployeeTask[];

  page: number;

  limit: number;

  totalPages: number;
}

/* ========================= Employee Task Priority Option ========================= */

export interface EmployeeTaskPriorityOption {
  value: EmployeeTaskPriority;

  label: string;
}

/* ========================= Employee Task Status Option ========================= */

export interface EmployeeTaskStatusOption {
  value: EmployeeTaskStatus;

  label: string;
}

/* ========================= Monthly Task Progress Query ========================= */

export interface MonthlyTaskProgressQuery {
  month: number;

  year: number;
}

/* ========================= Monthly Task Summary ========================= */

export interface MonthlyTaskSummary {
  total_tasks?: number;

  pending_tasks?: number;

  in_progress_tasks?: number;

  completed_tasks?: number;

  overdue_tasks?: number;

  cancelled_tasks?: number;

  completion_percentage?: number;

  [key: string]: unknown;
}

/* ========================= Monthly Completed Tasks ========================= */

export interface MonthlyCompletedTasks {
  count: number;

  tasks: EmployeeTask[];
}

/* ========================= Daily Task Progress ========================= */

export interface DailyTaskProgress {
  date: string;

  total_tasks?: number;

  completed_tasks?: number;

  pending_tasks?: number;

  [key: string]: unknown;
}

/* ========================= Weekly Task Progress ========================= */

export interface WeeklyTaskProgress {
  week?: number;

  week_start?: string;

  week_end?: string;

  total_tasks?: number;

  completed_tasks?: number;

  pending_tasks?: number;

  [key: string]: unknown;
}

/* ========================= Category Task Progress ========================= */

export interface CategoryTaskProgress {
  category: string;

  total_tasks?: number;

  completed_tasks?: number;

  pending_tasks?: number;

  [key: string]: unknown;
}

/* ========================= Monthly Task Progress Report ========================= */

export interface MonthlyTaskProgressReport {
  month: number;

  year: number;

  task_summary: MonthlyTaskSummary;

  completed_during_month: MonthlyCompletedTasks;

  daily_progress: DailyTaskProgress[];

  weekly_progress: WeeklyTaskProgress[];

  category_progress: CategoryTaskProgress[];
}

/* ========================= Generic API Response ========================= */

export interface EmployeeTaskApiResponse<T> {
  success: boolean;

  statusCode: number;

  message: string;

  data: T | null;

  errors: unknown;

  timestamp: string;
}

/* ========================= Employee Task API Responses ========================= */

export type GetEmployeeTasksResponse =
  EmployeeTaskApiResponse<EmployeeTaskListResponseData>;

export type GetEmployeeTaskResponse =
  EmployeeTaskApiResponse<EmployeeTask>;

export type CreateEmployeeTaskResponse =
  EmployeeTaskApiResponse<EmployeeTask>;

export type UpdateEmployeeTaskResponse =
  EmployeeTaskApiResponse<EmployeeTask>;

export type UpdateEmployeeTaskStatusResponse =
  EmployeeTaskApiResponse<EmployeeTask>;

export type CompleteEmployeeTaskResponse =
  EmployeeTaskApiResponse<EmployeeTask>;

  export type SubmitEmployeeTaskOverdueReasonResponse =
  EmployeeTaskApiResponse<EmployeeTask>;
  
export type DeleteEmployeeTaskResponse =
  EmployeeTaskApiResponse<null>;

export type RestoreEmployeeTaskResponse =
  EmployeeTaskApiResponse<EmployeeTask>;

export type ForceDeleteEmployeeTaskResponse =
  EmployeeTaskApiResponse<null>;

export type GetEmployeeTrashTasksResponse =
  EmployeeTaskApiResponse<EmployeeTaskListResponseData>;

export type GetOverdueEmployeeTasksResponse =
  EmployeeTaskApiResponse<EmployeeTask[]>;

export type RefreshEmployeeTasksResponse =
  EmployeeTaskApiResponse<EmployeeTaskListResponseData>;

export type GetMonthlyTaskProgressResponse =
  EmployeeTaskApiResponse<MonthlyTaskProgressReport>;
