
import type { Issue, IssueStatus } from "../../types/issue";
import type { Role } from "../../types/user";

interface IssueCardProps {
  issue: Issue;
  role: Role;
  currentUserId: string;
  onView: (issue: Issue) => void;
  onEdit?: (issue: Issue) => void;
  onDelete?: (issue: Issue) => void;
  onStatusChange?: (
    issueId: string,
    status: IssueStatus
  ) => void;
}

function IssueCard({
  issue,
  role,
  currentUserId,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
}: IssueCardProps) {
  const isOwner =
    role === "Reporter" &&
    issue.reporter_id === currentUserId;

  const canEdit = isOwner;

  const canDelete =
    isOwner && issue.status === "Resolved";

  const canUpdateStatus =
    role === "Staff" &&
    issue.assigned_to === currentUserId;

  return (
    <article className="issue-card">
      <div className="issue-card-top">
        <span className="issue-category">
          {issue.category}
        </span>

        <span
          className={`issue-status status-${issue.status
            .toLowerCase()
            .replace(/\s+/g, "-")}`}
        >
          {issue.status}
        </span>
      </div>

      <button
        type="button"
        className="issue-card-title"
        onClick={() => onView(issue)}
      >
        {issue.title}
      </button>

      <p className="issue-card-description">
        {issue.description}
      </p>

      <div className="issue-card-meta">
        <span>Location: {issue.location}</span>
        <span>Priority: {issue.priority}</span>
      </div>

      <div className="issue-card-date">
        Submitted: {issue.date}
      </div>

      <div className="issue-card-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onView(issue)}
        >
          View Details
        </button>

        {canEdit && onEdit && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => onEdit(issue)}
          >
            Edit
          </button>
        )}

        {canDelete && onDelete && (
          <button
            type="button"
            className="btn-danger"
            onClick={() => onDelete(issue)}
          >
            Delete
          </button>
        )}

        {canUpdateStatus && onStatusChange && (
          <>
            {issue.status === "Open" && (
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  onStatusChange(issue.id, "In Progress")
                }
              >
                Start Working
              </button>
            )}

            {issue.status === "In Progress" && (
              <button
                type="button"
                className="btn-success"
                onClick={() =>
                  onStatusChange(issue.id, "Resolved")
                }
              >
                Mark Resolved
              </button>
            )}

            {issue.status === "Resolved" && (
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  onStatusChange(issue.id, "In Progress")
                }
              >
                Reopen Issue
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}

export default IssueCard;
