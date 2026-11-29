
import type {
    Issue,
    IssueApiResponse,
} from "../types/issue";


export function formatIssueDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}


export function mapApiIssue(
  data: IssueApiResponse
): Issue {
  return {
    id: data.issue_id,
    title: data.title,
    category: data.category,
    description: data.description,
    location: data.location,
    priority: data.priority,
    status: data.status,
    reporter_id: data.reporter_id,
    assigned_to: data.assigned_to ?? null,
    createdAt: data.created_at,
    date: formatIssueDate(data.created_at),
  };
}


export function mapApiIssues(
  data: IssueApiResponse[]
): Issue[] {
  return data.map(mapApiIssue);
}


export function getIssueCounts(issues: Issue[]) {
  const total = issues.length;

  const open = issues.filter(
    (issue) => issue.status === "Open"
  ).length;

  const inProgress = issues.filter(
    (issue) => issue.status === "In Progress"
  ).length;

  const resolved = issues.filter(
    (issue) => issue.status === "Resolved"
  ).length;

  const resolutionRate =
    total > 0
      ? Math.round((resolved / total) * 100)
      : 0;

  return {
    total,
    open,
    inProgress,
    resolved,
    resolutionRate,
  };
}
