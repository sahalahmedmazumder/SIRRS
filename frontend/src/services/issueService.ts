
import { apiRequest } from "./api";

import type {
    IssueApiResponse,
    IssueFormData,
    IssueStatusUpdate,
} from "../types/issue";


export async function getAllIssues(
  token: string
): Promise<IssueApiResponse[]> {
  return apiRequest<IssueApiResponse[]>(
    "/api/issues/",
    token
  );
}


export async function createIssue(
  token: string,
  issueData: IssueFormData
): Promise<IssueApiResponse> {
  return apiRequest<IssueApiResponse>(
    "/api/issues/",
    token,
    {
      method: "POST",
      body: JSON.stringify(issueData),
    }
  );
}


export async function editIssue(
  token: string,
  issueId: string,
  issueData: Partial<IssueFormData>
): Promise<IssueApiResponse> {
  return apiRequest<IssueApiResponse>(
    `/api/issues/${encodeURIComponent(issueId)}`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify(issueData),
    }
  );
}


export async function deleteIssue(
  token: string,
  issueId: string
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/api/issues/${encodeURIComponent(issueId)}`,
    token,
    {
      method: "DELETE",
    }
  );
}


export async function updateIssueStatus(
  token: string,
  issueId: string,
  statusData: IssueStatusUpdate
): Promise<IssueApiResponse> {
  return apiRequest<IssueApiResponse>(
    `/api/issues/${encodeURIComponent(issueId)}/status`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify(statusData),
    }
  );
}


export async function assignIssue(
  token: string,
  issueId: string,
  staffId: string
): Promise<IssueApiResponse> {
  return apiRequest<IssueApiResponse>(
    `/api/admin/issues/${encodeURIComponent(issueId)}/assign`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify({
        staff_id: staffId,
      }),
    }
  );
}
