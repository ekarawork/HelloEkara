
import axiosInstance from "@/src/lib/axios";

import {
  CreateSharedNotePayload,
  CreateSharedNoteResponse,
  GetAllSharedNotesResponse,
  GetSharedNoteByUuidResponse,
  DeleteSharedNoteResponse,
  SharedNoteFilters,
} from "@/src/types/common/sharedNote.types";

/* =========================================================
   CREATE SHARED NOTE
========================================================= */

const createSharedNote = async (
  payload: CreateSharedNotePayload
): Promise<CreateSharedNoteResponse> => {
  const response = await axiosInstance.post<CreateSharedNoteResponse>(
    "/common/shared-notes",
    payload
  );

  return response.data;
};

/* =========================================================
   GET ALL SHARED NOTES
========================================================= */

const getAllSharedNotes = async (
  filters?: SharedNoteFilters
): Promise<GetAllSharedNotesResponse> => {
  const response = await axiosInstance.get<GetAllSharedNotesResponse>(
    "/common/shared-notes",
    {
      params: filters,
    }
  );

  return response.data;
};

/* =========================================================
   GET SHARED NOTE BY UUID
========================================================= */

const getSharedNoteByUuid = async (
  uuid: string
): Promise<GetSharedNoteByUuidResponse> => {
  const response = await axiosInstance.get<GetSharedNoteByUuidResponse>(
    `/common/shared-notes/${uuid}`
  );

  return response.data;
};

/* =========================================================
   DELETE SHARED NOTE
========================================================= */

const deleteSharedNote = async (
  uuid: string
): Promise<DeleteSharedNoteResponse> => {
  const response = await axiosInstance.delete<DeleteSharedNoteResponse>(
    `/common/shared-notes/${uuid}`
  );

  return response.data;
};

/* =========================================================
   EXPORTS
========================================================= */

export const sharedNoteApi = {
  createSharedNote,
  getAllSharedNotes,
  getSharedNoteByUuid,
  deleteSharedNote,
};
