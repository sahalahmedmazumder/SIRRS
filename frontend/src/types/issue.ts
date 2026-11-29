
export type Priority = "High" | "Medium" | "Low";

export type IssueStatus =
  | "Open"
  | "In Progress"
  | "Resolved";

export interface Issue {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  priority: Priority;
  status: IssueStatus;
  reporter_id: string;
  assigned_to: string | null;
  createdAt: string;
  date: string;
}

export interface IssueFormData {
  title: string;
  category: string;
  description: string;
  location: string;
  priority: Priority;
}

export interface IssueApiResponse {
  issue_id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  priority: Priority;
  status: IssueStatus;
  reporter_id: string;
  assigned_to: string | null;
  created_at: string;
}

export interface IssueStatusUpdate {
  status: IssueStatus;
}

export interface IssueAssignment {
  staff_id: string;
}

export const emptyIssueForm: IssueFormData = {
  title: "",
  category: "IT & Equipment",
  description: "",
  location: "",
  priority: "Medium",
};
