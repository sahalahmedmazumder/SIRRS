import type { Issue, IssueStatus } from "../types/issue";
import type { Role } from "../types/user";

import DashboardOverview from "../components/dashboard/DashboardOverview";
import DashboardStats from "../components/dashboard/DashboardStats";
import IssueDetailsModal from "../components/issues/IssueDetailsModal";

import { useState } from "react";

interface DashboardPageProps {
  role: Role;
  userName: string;
  currentUserId: string;
  issues: Issue[];
  onNavigateToIssues: () => void;
  onEditIssue: (issue: Issue) => void;
  onDeleteIssue: (issue: Issue) => void;
  onStatusChange: (
    issueId: string,
    status: IssueStatus
  ) => Promise<void>;
}

function DashboardPage({
  role,
  userName,
  currentUserId,
  issues,
  onNavigateToIssues,
  onEditIssue,
  onDeleteIssue,
  onStatusChange,
}: DashboardPageProps) {
  const [selectedIssue, setSelectedIssue] =
    useState<Issue | null>(null);

  return (
    <div className="dashboard-page">
      <DashboardStats
        issues={issues}
        role={role}
      />

      <DashboardOverview
        role={role}
        userName={userName}
        issues={issues}
        currentUserId={currentUserId}
        onViewIssue={setSelectedIssue}
        onNavigateToIssues={onNavigateToIssues}
        onEditIssue={onEditIssue}
        onDeleteIssue={onDeleteIssue}
        onStatusChange={onStatusChange}
      />

      <IssueDetailsModal
        issue={selectedIssue}
        onClose={() => setSelectedIssue(null)}
      />
    </div>
  );
}

export default DashboardPage;