
import { dataEntryPerformanceApi } from "@/src/api/dataEntry/performance.api";

import {
  CreateClientPerformancePayload,
  ClientPerformance,
  ClientPerformanceListQuery,
  ClientPerformanceListResponseData,
  UpdateClientPerformancePayload,
  ClientPerformanceDashboardQuery,
  ClientPerformanceDashboardData,
} from "@/src/types/admin/clientPerformance.types";

// Create Performance
const createPerformance = async (
  payload: CreateClientPerformancePayload
): Promise<ClientPerformance> => {
  const response =
    await dataEntryPerformanceApi.createPerformance(payload);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Performance creation failed."
    );
  }

  return response.data;
};

// Get Performance List
const getPerformances = async (
  query?: ClientPerformanceListQuery
): Promise<ClientPerformanceListResponseData> => {
  const response =
    await dataEntryPerformanceApi.getPerformances(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch performances."
    );
  }

  return response.data;
};

// Get Performance Details
const getPerformance = async (
  performanceUuid: string
): Promise<ClientPerformance> => {
  const response =
    await dataEntryPerformanceApi.getPerformance(performanceUuid);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch performance details."
    );
  }

  return response.data;
};

// Update Performance
const updatePerformance = async (
  performanceUuid: string,
  payload: UpdateClientPerformancePayload
): Promise<ClientPerformance> => {
  const response =
    await dataEntryPerformanceApi.updatePerformance(
      performanceUuid,
      payload
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Performance update failed."
    );
  }

  return response.data;
};

// Soft Delete Performance
const deletePerformance = async (
  performanceUuid: string
): Promise<boolean> => {
  const response =
    await dataEntryPerformanceApi.deletePerformance(performanceUuid);

  if (!response.success) {
    throw new Error(
      response.message || "Performance deletion failed."
    );
  }

  return true;
};

// Get Trash Performances
const getTrashPerformances = async (
  query?: ClientPerformanceListQuery
): Promise<ClientPerformanceListResponseData> => {
  const response =
    await dataEntryPerformanceApi.getTrashPerformances(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch deleted performances."
    );
  }

  return response.data;
};

// Restore Performance
const restorePerformance = async (
  performanceUuid: string
): Promise<ClientPerformance> => {
  const response =
    await dataEntryPerformanceApi.restorePerformance(
      performanceUuid
    );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Performance restore failed."
    );
  }

  return response.data;
};

// Force Delete Performance
const forceDeletePerformance = async (
  performanceUuid: string
): Promise<boolean> => {
  const response =
    await dataEntryPerformanceApi.forceDeletePerformance(
      performanceUuid
    );

  if (!response.success) {
    throw new Error(
      response.message || "Permanent performance deletion failed."
    );
  }

  return true;
};

// Get Performance Dashboard
const getDashboardPerformance = async (
  query?: ClientPerformanceDashboardQuery
): Promise<ClientPerformanceDashboardData> => {
  const response =
    await dataEntryPerformanceApi.getDashboardPerformance(query);

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch performance dashboard."
    );
  }

  return response.data;
};

export const dataEntryPerformanceService = {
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
