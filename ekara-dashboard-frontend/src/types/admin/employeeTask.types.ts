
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
  uuid: string;
  employee_code: string;

  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;

  department: string | null;
  designation: string | null;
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
  due_date: string;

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

  createdAt: string;
  updatedAt: string;

  employee: EmployeeTaskEmployee;
}

/* ========================= Employee Task Overdue Review Payload ========================= */

export interface ReviewEmployeeTaskOverdueReasonPayload {
  review_status: "VALID" | "INVALID";
  admin_remark?: string | null;
}

/* ========================= Employee Task List Query ========================= */

export interface EmployeeTaskListQuery {
  page?: number;
  limit?: number;
  search?: string;

  employee_id?: number;

  status?: EmployeeTaskStatus;
  priority?: EmployeeTaskPriority;
  category?: string;

  start_date?: string;
  end_date?: string;

  due_start_date?: string;
  due_end_date?: string;
}

/* ========================= Employee Task Stats ========================= */

export interface EmployeeTaskStatsData {
  totalTasks: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
}

/* ========================= Employee Task List Response Data ========================= */

export interface EmployeeTaskListResponseData {
  count: number;
  rows: EmployeeTask[];

  page: number;
  limit: number;
  totalPages: number;

  stats: EmployeeTaskStatsData;
}

/* ========================= Generic API Response ========================= */

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  errors: unknown;
  timestamp: string;
}

/* ========================= API Responses ========================= */

export type GetEmployeeTasksResponse =
  ApiResponse<EmployeeTaskListResponseData>;

export type GetEmployeeTaskResponse =
  ApiResponse<EmployeeTask>;

  export type ReviewEmployeeTaskOverdueReasonResponse =
  ApiResponse<EmployeeTask>;