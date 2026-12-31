"use client";

/* ========================= Task Status ========================= */

export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED"
  | "OVERDUE";

  /* ========================= Overdue Review Status ========================= */

export type OverdueReviewStatus =
  | "PENDING"
  | "VALID"
  | "INVALID";

/* ========================= Task Employee Status ========================= */

export type TaskEmployeeStatus =
  | "ACTIVE"
  | "INACTIVE";

/* ========================= Task Priority ========================= */

export type TaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "URGENT";

/* ========================= Task Message Sender Type ========================= */

export type TaskMessageSenderType =
  | "ADMIN"
  | "EMPLOYEE";

/* ========================= Task Message Type ========================= */

export type TaskMessageType =
  | "TEXT"
  | "TASK"
  | "SYSTEM"
  | "ATTACHMENT";

/* ========================= Task Attachment Resource Type ========================= */

export type TaskAttachmentResourceType =
  | "image"
  | "raw"
  | "video";

/* ========================= Task Client ========================= */
export interface TaskClient {
  id: number;
  uuid: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  profile_photo?: string | null;
}

/* ========================= Task Employee ========================= */

export interface TaskEmployee {
  id: number;

  uuid?: string;

  first_name?: string;

  last_name?: string;

  name: string;

  email?: string | null;

  phone?: string | null;

  employee_code?: string | null;

  department?: string | null;

  designation?: string | null;

  profile_image?: string | null;

  status?: TaskEmployeeStatus;
}

/* ========================= Task User ========================= */

export interface TaskUser {
  id: number;

  uuid?: string;

  first_name?: string;

  last_name?: string;

  name?: string;

  email: string;

  role?: string;

  status?: string;

  profile_image?: string | null;
}

/* ========================= Task Assignment ========================= */
export interface TaskAssignment {
  id: number;

  uuid: string;

  task_id: number;

  employee_id: number;

  assigned_by: number | null;

  assigned_at: string;

  // Individual Assignment Status
  status: TaskStatus;

  // Individual Assignment Progress
  progress: number;

  // Individual Completion
  completed_at: string | null;

  createdAt: string;

  updatedAt: string;

  // Overdue Reason
  overdue_reason?: string | null;

  overdue_reason_submitted_at?: string | null;

  overdue_review_status?: OverdueReviewStatus | null;

  overdue_admin_remark?: string | null;

  overdue_reviewed_by?: number | null;

  overdue_reviewed_at?: string | null;

  employee?: TaskEmployee;

  assignedBy?: TaskUser | null;

  overdueReviewedBy?: TaskUser | null;
}

/* ========================= Task Message Attachment ========================= */

export interface TaskMessageAttachment {
  id: number;

  uuid: string;

  task_id: number;

  message_id: number | null;

  uploaded_by: number;

  file_url: string;

  file_name: string;

  file_type: string;

  file_size: number | null;

  resource_type: TaskAttachmentResourceType | string | null;

  createdAt: string;

  updatedAt: string;

  uploadedBy?: TaskUser | null;
}

/* ========================= Task Message ========================= */

export interface TaskMessage {
  id: number;

  uuid: string;

  task_id: number;

  sender_id: number;

  sender_type: TaskMessageSenderType;

  message: string;

  message_type: TaskMessageType;

  createdAt: string;

  updatedAt: string;

  sender?: TaskUser | null;

  attachments?: TaskMessageAttachment[];
}

/* ========================= Task Attachment ========================= */

export interface TaskAttachment {
  id: number;

  uuid: string;

  task_id: number;

  message_id: number | null;

  uploaded_by: number;

  file_url: string;

  file_name: string;

  file_type: string;

  file_size: number | null;

  resource_type: TaskAttachmentResourceType | string | null;

  createdAt: string;

  updatedAt: string;

  message?: TaskMessage | null;

  uploadedBy?: TaskUser | null;
}

/* ========================= Task ========================= */

export interface Task {
  id: number;

  uuid: string;

  task_code: string;

  title: string;

  description: string | null;

  client_id: number;

  priority: TaskPriority;

  status: TaskStatus;

  start_date: string | null;

  due_date: string | null;

  estimated_hours: number | null;

  progress: number;

  completed_at: string | null;

  created_by: number | null;

  updated_by: number | null;

  deleted_at?: string | null;

  createdAt: string;

  updatedAt: string;

  client?: TaskClient | null;

  createdBy?: TaskUser | null;

  updatedBy?: TaskUser | null;

  assignments?: TaskAssignment[];

  messages?: TaskMessage[];

  attachments?: TaskAttachment[];
}

/* ========================= Task List Item ========================= */

export interface TaskListItem {
  id: number;

  uuid: string;

  task_code: string;

  title: string;

  client_id: number;

  client_name?: string | null;

  priority: TaskPriority;

  status: TaskStatus;

  due_date: string | null;

  progress: number;

  employee_id?: number | null;

  employee_name?: string | null;

  employee_designation?: string | null;

  employee_profile_image?: string | null;

  latest_message?: TaskMessage | null;

  unread_count?: number;

  createdAt: string;

  updatedAt: string;
}

/* ========================= Employee Task Status Payload ========================= */

export interface TaskStatusUpdatePayload {
  status: TaskStatus;
}

/* ========================= Employee Task Progress Payload ========================= */

export interface TaskProgressUpdatePayload {
  progress: number;
}

/* ========================= Overdue Reason Payload ========================= */

export interface OverdueReasonSubmitPayload {
  reason: string;
}

/* ========================= Overdue Reason Validation ========================= */

export interface OverdueReasonValidation {
  minLength: number;

  maxLength: number;
}

export const OVERDUE_REASON_VALIDATION: OverdueReasonValidation = {
  minLength: 5,

  maxLength: 5000,
};

/* ========================= Task Message Create Payload ========================= */

export interface TaskMessageCreatePayload {
  message?: string;

  message_type?: Exclude<TaskMessageType, "SYSTEM">;
}

/* ========================= Task Message Update Payload ========================= */

export interface TaskMessageUpdatePayload {
  message: string;
}

/* ========================= Task Filters ========================= */

export interface TaskFilters {
  search: string;

  status: TaskStatus | "";

  priority: TaskPriority | "";

  client_id: number | "";
}

/* ========================= Default Task Filters ========================= */

export const DEFAULT_TASK_FILTERS: TaskFilters = {
  search: "",

  status: "",

  priority: "",

  client_id: "",
};

/* ========================= Task Pagination ========================= */

export interface TaskPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}

/* ========================= Task List Query ========================= */

export interface TaskListQuery {
  page?: number;

  limit?: number;

  search?: string;

  status?: TaskStatus | "";

  priority?: TaskPriority | "";

  client_id?: number | "";

  start_date?: string;

  due_date?: string;
}

/* ========================= Task List Response Data ========================= */

export interface TaskListResponseData {
  count: number;

  rows: Task[];

  page: number;

  limit: number;

  totalPages: number;
}

/* ========================= Task Message List Query ========================= */

export interface TaskMessageListQuery {
  page?: number;

  limit?: number;

  search?: string;

  message_type?: TaskMessageType | "";
}

/* ========================= Task Message Pagination ========================= */

export interface TaskMessagePagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}

/* ========================= Task Message List Response Data ========================= */

export interface TaskMessageListResponseData {
  count: number;

  rows: TaskMessage[];

  page: number;

  limit: number;

  totalPages: number;
}

/* ========================= Task Attachment List Query ========================= */

export interface TaskAttachmentListQuery {
  page?: number;

  limit?: number;

  resource_type?: TaskAttachmentResourceType | "";
}

/* ========================= Task Attachment Pagination ========================= */

export interface TaskAttachmentPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}

/* ========================= Task Attachment List Response Data ========================= */

export interface TaskAttachmentListResponseData {
  count: number;

  rows: TaskAttachment[];

  page: number;

  limit: number;

  totalPages: number;
}

/* ========================= Task Attachment Upload Data ========================= */

export interface TaskAttachmentUploadData {
  taskUuid: string;

  message_uuid?: string | null;

  file: File;
}

/* ========================= Task Status Option ========================= */

export interface TaskStatusOption {
  value: TaskStatus;

  label: string;
}

/* ========================= Task Priority Option ========================= */

export interface TaskPriorityOption {
  value: TaskPriority;

  label: string;
}

/* ========================= Task Client Option ========================= */

export interface TaskClientOption {
  id: number;

  name: string;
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

/* ========================= Task API Responses ========================= */

export type GetTasksResponse =
  ApiResponse<TaskListResponseData>;

export type GetTaskResponse =
  ApiResponse<Task>;

export type UpdateTaskStatusResponse =
  ApiResponse<Task>;

export type UpdateTaskProgressResponse =
  ApiResponse<Task>;

export type GetLatestTaskMessageResponse =
  ApiResponse<TaskMessage | null>;

export type GetTaskMessageCountResponse =
  ApiResponse<number>;

  export type SubmitOverdueReasonResponse =
  ApiResponse<Task>;

/* ========================= Task Message API Responses ========================= */

export type CreateTaskMessageResponse =
  ApiResponse<TaskMessage>;

export type GetTaskMessagesResponse =
  ApiResponse<TaskMessageListResponseData>;

export type GetAllTaskMessagesResponse =
  ApiResponse<TaskMessage[]>;

export type GetTaskMessageResponse =
  ApiResponse<TaskMessage>;

export type UpdateTaskMessageResponse =
  ApiResponse<TaskMessage>;

export type DeleteTaskMessageResponse =
  ApiResponse<null>;

export type GetTaskMessageCountByTypeResponse =
  ApiResponse<Record<TaskMessageType, number>>;

/* ========================= Task Attachment API Responses ========================= */

export type UploadTaskAttachmentResponse =
  ApiResponse<TaskAttachment>;

export type GetTaskAttachmentsResponse =
  ApiResponse<TaskAttachmentListResponseData>;

export type GetDirectTaskAttachmentsResponse =
  ApiResponse<TaskAttachmentListResponseData>;

export type GetMessageAttachmentsResponse =
  ApiResponse<TaskAttachment[]>;

export type GetTaskAttachmentResponse =
  ApiResponse<TaskAttachment>;

export type GetLatestTaskAttachmentResponse =
  ApiResponse<TaskAttachment | null>;

export type GetTaskAttachmentIdsResponse =
  ApiResponse<
    Array<{
      id: number;

      uuid: string;
    }>
  >;

export type GetTaskAttachmentCountResponse =
  ApiResponse<number>;

export type GetMessageAttachmentCountResponse =
  ApiResponse<number>;

export type DeleteTaskAttachmentResponse =
  ApiResponse<null>;