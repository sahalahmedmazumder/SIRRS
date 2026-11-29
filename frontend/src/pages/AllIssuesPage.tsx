
import { useState } from "react";

import type {
    Issue,
    IssueFormData,
    IssueStatus,
} from "../types/issue";

import type { Role, User } from "../types/user";

import IssueCard from "../components/issues/IssueCard";
import IssueDetailsModal from "../components/issues/IssueDetailsModal";
import IssueForm from "../components/issues/IssueForm";

import {
    deleteIssue,
    editIssue,
    updateIssueStatus,
} from "../services/issueService";

interface AllIssuesPageProps {
  token: string;
  role: Role;
  currentUserId: string;
  issues: Issue[];
  staffUsers: User[];
  onAssignIssue: (
    issueId: string,
    staffId: string
  ) => Promise<void>;
  onRefresh: () => Promise<void>;
}

function AllIssuesPage({
  token,
  role,
  currentUserId,
  issues,
  staffUsers,
  onAssignIssue,
  onRefresh,
}: AllIssuesPageProps) {
  const [selectedIssue, setSelectedIssue] =
    useState<Issue | null>(null);

  const [editingIssue, setEditingIssue] =
    useState<Issue | null>(null);

  const [searchTerm, setSearchTerm] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");

  const [priorityFilter, setPriorityFilter] = useState("All");

  const [selectedStaff, setSelectedStaff] =
    useState<Record<string, string>>({});

  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");

  const filteredIssues = issues.filter((issue) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      issue.title.toLowerCase().includes(search) ||
      issue.category.toLowerCase().includes(search) ||
      issue.location.toLowerCase().includes(search) ||
      issue.description.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      issue.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" ||
      issue.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  async function handleEdit(data: IssueFormData) {
    if (!editingIssue) return;

    setActionLoading(true);
    setError("");

    try {
      await editIssue(token, editingIssue.id, data);
      setEditingIssue(null);
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update issue."
      );
      throw err;
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete(issue: Issue) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${issue.title}"?`
    );

    if (!confirmed) return;

    setError("");
    setActionLoading(true);

    try {
      await deleteIssue(token, issue.id);

      if (selectedIssue?.id === issue.id) {
        setSelectedIssue(null);
      }

      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete issue."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleStatusChange(
    issueId: string,
    status: IssueStatus
  ) {
    if (
      status !== "In Progress" &&
      status !== "Resolved"
    ) {
      return;
    }

    setError("");
    setActionLoading(true);

    try {
      await updateIssueStatus(token, issueId, { status });
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update issue status."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleAssignment(issueId: string) {
    const staffId = selectedStaff[issueId];

    if (!staffId) {
      setError("Please select a staff member first.");
      return;
    }

    setError("");
    setActionLoading(true);

    try {
      await onAssignIssue(issueId, staffId);

      setSelectedStaff((previous) => ({
        ...previous,
        [issueId]: "",
      }));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to assign issue."
      );
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="all-issues-page">
      <section className="page-heading">
        <div>
          <span className="eyebrow">
            ISSUE MANAGEMENT
          </span>

          <h2>All Issues</h2>

          <p>
            {role === "Admin"
              ? "Monitor, manage, and assign all reported issues."
              : role === "Staff"
                ? "Review and resolve your assigned issues."
                : "View and manage your submitted issues."}
          </p>
        </div>

        <span className="issue-count">
          {filteredIssues.length} Issues
        </span>
      </section>

      <section className="issue-filters">
        <input
          type="search"
          value={searchTerm}
          onChange={(event) =>
            setSearchTerm(event.target.value)
          }
          placeholder="Search issues..."
          aria-label="Search issues"
        />

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(event) =>
            setPriorityFilter(event.target.value)
          }
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </section>

      {error && (
        <div className="form-error">
          {error}
        </div>
      )}

      {actionLoading && (
        <p className="loading-text">
          Processing your request...
        </p>
      )}

      {role === "Admin" && staffUsers.length === 0 && (
        <div className="empty-state">
          <h3>No Staff Accounts Available</h3>
          <p>
            Create a Staff account in User Management before
            assigning issues.
          </p>
        </div>
      )}

      {filteredIssues.length > 0 ? (
        <div className="issues-grid">
          {filteredIssues.map((issue) => (
            <div className="issue-list-item" key={issue.id}>
              <IssueCard
                issue={issue}
                role={role}
                currentUserId={currentUserId}
                onView={setSelectedIssue}
                onEdit={
                  role === "Reporter"
                    ? setEditingIssue
                    : undefined
                }
                onDelete={
                  role === "Reporter"
                    ? handleDelete
                    : undefined
                }
                onStatusChange={
                  role === "Staff"
                    ? handleStatusChange
                    : undefined
                }
              />

              {role === "Admin" && (
                <div className="admin-assignment">
                  <div className="admin-assignment-heading">
                    <strong>Assign to Staff</strong>
                    <span>Admin action</span>
                  </div>

                  <div className="admin-assignment-controls">
                    <select
                      value={selectedStaff[issue.id] || ""}
                      onChange={(event) =>
                        setSelectedStaff((previous) => ({
                          ...previous,
                          [issue.id]: event.target.value,
                        }))
                      }
                      disabled={
                        actionLoading || staffUsers.length === 0
                      }
                      aria-label={`Select staff for ${issue.title}`}
                    >
                      <option value="">
                        Select a staff member
                      </option>

                      {staffUsers.map((staff) => (
                        <option
                          key={staff.user_id}
                          value={staff.user_id}
                        >
                          {staff.name} ({staff.email})
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="btn-primary"
                      disabled={
                        actionLoading ||
                        !selectedStaff[issue.id] ||
                        staffUsers.length === 0
                      }
                      onClick={() =>
                        handleAssignment(issue.id)
                      }
                    >
                      Assign Issue
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">
            ▤
          </div>

          <h3>No Issues Found</h3>

          <p>
            No issues match your current search or filters.
          </p>
        </div>
      )}

      <IssueDetailsModal
        issue={selectedIssue}
        onClose={() => setSelectedIssue(null)}
      />

      {editingIssue && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">
                  REPORTER
                </span>

                <h2>Edit Issue</h2>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setEditingIssue(null)}
              >
                ×
              </button>
            </div>

            <IssueForm
              initialIssue={editingIssue}
              onSubmit={handleEdit}
              onCancel={() => setEditingIssue(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default AllIssuesPage;
