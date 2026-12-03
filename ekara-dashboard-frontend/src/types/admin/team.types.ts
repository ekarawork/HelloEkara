
/* ========================= Team Status ========================= */

export type TeamStatus = "ACTIVE" | "INACTIVE";

/* ========================= Team Member Employee ========================= */

export interface TeamEmployee {
  id: number;
  uuid: string;
  user_id: number;

  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;

  employee_code: string;
  department: string | null;
  designation: string | null;
  joining_date: string | null;

  employment_type:
    | "FULL_TIME"
    | "PART_TIME"
    | "INTERN"
    | "FREELANCER";

  role: string;

  profile_image: string | null;

  status: "ACTIVE" | "INACTIVE";

  createdAt: string;
  updatedAt: string;
}

/* ========================= Team Creator / Updater ========================= */

export interface TeamUser {
  id: number;
  uuid: string;
  email: string;
  role: string;
}

/* ========================= Team Member ========================= */

export interface TeamMember {
  id: number;

  team_id: number;
  employee_id: number;

  added_by: number | null;

  createdAt: string;
  updatedAt: string;

  employee?: TeamEmployee;
  addedBy?: TeamUser | null;
}

/* ========================= Team ========================= */

export interface Team {
  id: number;
  uuid: string;

  name: string;
  description: string | null;

  status: TeamStatus;

  created_by: number | null;
  updated_by: number | null;

  createdAt: string;
  updatedAt: string;

  createdBy?: TeamUser | null;
  updatedBy?: TeamUser | null;

  teamMembers?: TeamMember[];

  members?: TeamEmployee[];

  member_count?: number;
}

/* ========================= Create Team Payload ========================= */

export interface CreateTeamPayload {
  name: string;
  description?: string | null;

  status?: TeamStatus;

  employee_ids?: number[];
}

/* ========================= Update Team Payload ========================= */

export interface UpdateTeamPayload {
  name?: string;
  description?: string | null;

  status?: TeamStatus;

  employee_ids?: number[];
}

/* ========================= Team List Query ========================= */

export interface TeamListQuery {
  page?: number;
  limit?: number;
  search?: string;

  status?: TeamStatus;

  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

/* ========================= Team List Response Data ========================= */

export interface TeamListResponseData {
  count: number;
  rows: Team[];
  page: number;
  limit: number;
  totalPages: number;
}

/* ========================= Update Team Status ========================= */

export interface UpdateTeamStatusPayload {
  status: TeamStatus;
}

/* ========================= Add Team Members Payload ========================= */

export interface AddTeamMembersPayload {
  employee_ids: number[];
}

/* ========================= Remove Team Member Payload ========================= */

export interface RemoveTeamMemberPayload {
  employee_id: number;
}

/* ========================= Replace Team Members Payload ========================= */

export interface ReplaceTeamMembersPayload {
  employee_ids: number[];
}

/* ========================= Team Members Response Data ========================= */

export interface TeamMembersResponseData {
  count: number;
  rows: TeamMember[];
}

/* ========================= Employee Teams Response Data ========================= */

export interface EmployeeTeamsResponseData {
  employee: TeamEmployee;
  teams: Team[];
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

export type CreateTeamResponse =
  ApiResponse<Team>;

export type GetTeamResponse =
  ApiResponse<Team>;

export type GetTeamsResponse =
  ApiResponse<TeamListResponseData>;

export type UpdateTeamResponse =
  ApiResponse<Team>;

export type UpdateTeamStatusResponse =
  ApiResponse<Team>;

export type DeleteTeamResponse =
  ApiResponse<null>;

export type AddTeamMembersResponse =
  ApiResponse<Team>;

export type GetTeamMembersResponse =
  ApiResponse<TeamMember[]>;

export type RemoveTeamMemberResponse =
  ApiResponse<Team>;

export type ReplaceTeamMembersResponse =
  ApiResponse<Team>;

export type GetEmployeeTeamsResponse =
  ApiResponse<Team[]>;
