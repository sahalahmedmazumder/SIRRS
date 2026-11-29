
import type { Issue } from "../../types/issue";

interface IssueDetailsModalProps {
  issue: Issue | null;
  onClose: () => void;
}

function IssueDetailsModal({
  issue,
  onClose,
}: IssueDetailsModalProps) {
  if (!issue) {
    return null;
  }

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-content issue-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="issue-details-title"
      >
        <div className="modal-header">
          <div>
            <span className="modal-eyebrow">
              ISSUE DETAILS
            </span>

            <h2 id="issue-details-title">
              {issue.title}
            </h2>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="issue-details-grid">
          <div className="detail-item">
            <span>Category</span>
            <strong>{issue.category}</strong>
          </div>

          <div className="detail-item">
            <span>Priority</span>
            <strong>{issue.priority}</strong>
          </div>

          <div className="detail-item">
            <span>Status</span>
            <strong>{issue.status}</strong>
          </div>

          <div className="detail-item">
            <span>Location</span>
            <strong>{issue.location}</strong>
          </div>

          <div className="detail-item">
            <span>Submitted Date</span>
            <strong>{issue.date}</strong>
          </div>

          <div className="detail-item">
            <span>Issue ID</span>
            <strong className="issue-id">
              {issue.id}
            </strong>
          </div>
        </div>

        <div className="issue-details-description">
          <span>Description</span>

          <p>{issue.description}</p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default IssueDetailsModal;
