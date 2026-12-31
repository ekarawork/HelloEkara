
import type { ApiResponse } from "../admin/auth.types";

// =====================================================
// SHARED NOTE PRIORITY
// =====================================================

export type SharedNotePriority =
  | "HIGH"
  | "MEDIUM"
  | "LOW";


// =====================================================
// SHARED NOTE CREATOR
// =====================================================

export interface SharedNoteCreator {
  id: number;
  uuid: string;
  first_name: string;
  last_name: string | null;
  role: "SUPER_ADMIN" | "ADMIN" | "EMPLOYEE";
}


// =====================================================
// SHARED NOTE
// =====================================================

export interface SharedNote {
  id: number;
  uuid: string;
  title: string;
  description: string;
  priority: SharedNotePriority;
  created_by: number;
  creator?: SharedNoteCreator;
  createdAt: string;
  updatedAt: string;
}


// =====================================================
// CREATE SHARED NOTE PAYLOAD
// =====================================================

export interface CreateSharedNotePayload {
  title: string;
  description: string;
  priority: SharedNotePriority;
}


// =====================================================
// SHARED NOTE COUNTS
// =====================================================

export interface SharedNoteCounts {
  all: number;
  HIGH: number;
  MEDIUM: number;
  LOW: number;
}


// =====================================================
// GET ALL SHARED NOTES RESPONSE DATA
// =====================================================

export interface GetAllSharedNotesData {
  notes: SharedNote[];
  counts: SharedNoteCounts;
}


// =====================================================
// SHARED NOTE FILTERS
// =====================================================

export interface SharedNoteFilters {
  priority?: SharedNotePriority;
}


// =====================================================
// API RESPONSES
// =====================================================

export type CreateSharedNoteResponse =
  ApiResponse<SharedNote>;

export type GetAllSharedNotesResponse =
  ApiResponse<GetAllSharedNotesData>;

export type GetSharedNoteByUuidResponse =
  ApiResponse<SharedNote>;

export type DeleteSharedNoteResponse =
  ApiResponse<null>;
