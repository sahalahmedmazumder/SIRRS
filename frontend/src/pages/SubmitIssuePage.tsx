import { useState } from "react";

import IssueForm from "../components/issues/IssueForm";

import { createIssue } from "../services/issueService";

import type { IssueFormData } from "../types/issue";

interface SubmitIssuePageProps {
  token: string;
  onCreated: () => Promise<void>;
  onCancel: () => void;
}

function SubmitIssuePage({
  token,
  onCreated,
  onCancel,
}: SubmitIssuePageProps) {
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(data: IssueFormData) {
    setSuccess("");
    setError("");

    try {
      await createIssue(token, data);

      await onCreated();

      setSuccess(
        "Your issue has been submitted successfully."
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to submit your issue.";

      setError(message);
      throw err;
    }
  }

  return (
    <div className="submit-issue-page">
      <section className="page-heading">
        <div>
          <span className="eyebrow">
            REPORT A PROBLEM
          </span>

          <h2>Submit New Issue</h2>

          <p>
            Provide the details below so the appropriate
            team can review and resolve your issue.
          </p>
        </div>
      </section>

      {success && (
        <div className="form-success">
          {success}
        </div>
      )}

      {error && (
        <div className="form-error">
          {error}
        </div>
      )}

      <section className="submit-issue-container">
        <div className="submit-issue-heading">
          <h3>Issue Information</h3>

          <p>
            Fields marked as required must be completed.
          </p>
        </div>

        <IssueForm
          onSubmit={handleSubmit}
          onCancel={onCancel}
        />
      </section>
    </div>
  );
}

export default SubmitIssuePage;