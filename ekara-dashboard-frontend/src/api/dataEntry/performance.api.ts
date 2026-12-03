
import axiosInstance from "@/src/lib/axios";

import {
  CreateClientPerformancePayload,
  CreateClientPerformanceResponse,
  GetClientPerformanceResponse,
  GetClientPerformancesResponse,
  GetTrashClientPerformancesResponse,
  UpdateClientPerformancePayload,
  UpdateClientPerformanceResponse,
  DeleteClientPerformanceResponse,
  RestoreClientPerformanceResponse,
  ForceDeleteClientPerformanceResponse,
  ClientPerformanceListQuery,
  ClientPerformanceDashboardQuery,
  GetClientPerformanceDashboardResponse,
} from "@/src/types/admin/clientPerformance.types";

// Create Data Entry Performance
const createPerformance = async (
  payload: CreateClientPerformancePayload
): Promise<CreateClientPerformanceResponse> => {
  const response =
    await axiosInstance.post<CreateClientPerformanceResponse>(
      "/data-entry/performance/create",
      payload
    );

  return response.data;
};

// Get All Performance List
const getPerformances = async (
  query: ClientPerformanceListQuery = {}
): Promise<GetClientPerformancesResponse> => {
  const response =
    await axiosInstance.get<GetClientPerformancesResponse>(
      "/data-entry/performance/list",
      {
        params: query,
      }
    );

  return response.data;
};

// Get Single Performance
const getPerformance = async (
  performanceUuid: string
): Promise<GetClientPerformanceResponse> => {
  const response =
    await axiosInstance.get<GetClientPerformanceResponse>(
      `/data-entry/performance/details/${performanceUuid}`
    );

  return response.data;
};

// Update Performance
const updatePerformance = async (
  performanceUuid: string,
  payload: UpdateClientPerformancePayload
): Promise<UpdateClientPerformanceResponse> => {
  const response =
    await axiosInstance.patch<UpdateClientPerformanceResponse>(
      `/data-entry/performance/update/${performanceUuid}`,
      payload
    );

  return response.data;
};

// Soft Delete Performance
const deletePerformance = async (
  performanceUuid: string
): Promise<DeleteClientPerformanceResponse> => {
  const response =
    await axiosInstance.delete<DeleteClientPerformanceResponse>(
      `/data-entry/performance/trash/${performanceUuid}`
    );

  return response.data;
};

// Get Trash Performances
const getTrashPerformances = async (
  query: ClientPerformanceListQuery = {}
): Promise<GetTrashClientPerformancesResponse> => {
  const response =
    await axiosInstance.get<GetTrashClientPerformancesResponse>(
      "/data-entry/performance/trash",
      {
        params: query,
      }
    );

  return response.data;
};

// Restore Performance
const restorePerformance = async (
  performanceUuid: string
): Promise<RestoreClientPerformanceResponse> => {
  const response =
    await axiosInstance.patch<RestoreClientPerformanceResponse>(
      `/data-entry/performance/restore/${performanceUuid}`
    );

  return response.data;
};

// Force Delete Performance
const forceDeletePerformance = async (
  performanceUuid: string
): Promise<ForceDeleteClientPerformanceResponse> => {
  const response =
    await axiosInstance.delete<ForceDeleteClientPerformanceResponse>(
      `/data-entry/performance/force-delete/${performanceUuid}`
    );

  return response.data;
};

// Get Performance Dashboard
const getDashboardPerformance = async (
  query: ClientPerformanceDashboardQuery = {}
): Promise<GetClientPerformanceDashboardResponse> => {
  const response =
    await axiosInstance.get<GetClientPerformanceDashboardResponse>(
      "/data-entry/performance/dashboard",
      {
        params: query,
      }
    );

  return response.data;
};

// Export
export const dataEntryPerformanceApi = {
  createPerformance,
  getPerformances,
  getPerformance,
  updatePerformance,
  deletePerformance,
  getTrashPerformances,
  restorePerformance,
  forceDeletePerformance,
  getDashboardPerformance,
};
