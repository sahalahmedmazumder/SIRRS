import { useEffect, useState, type FormEvent } from "react";

import type {
    Issue,
    IssueFormData,
    Priority,
} from "../../types/issue";

import { emptyIssueForm } from "../../types/issue";

interface IssueFormProps {
  initialIssue?: Issue | null;
  onSubmit: (data: IssueFormData) => Promise<void>;
  onCancel: () => void;
}

function IssueForm({
  initialIssue = null,
  onSubmit,
  onCancel,
}: IssueFormProps) {
  const [formData, setFormData] =
    useState<IssueFormData>(emptyIssueForm);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialIssue) {
      setFormData({
        title: initialIssue.title,
        category: initialIssue.category,
        description: initialIssue.description,
        location: initialIssue.location,
        priority: initialIssue.priority,
      });
    } else {
      setFormData(emptyIssueForm);
    }
  }, [initialIssue]);

  function handleChange(
    field: keyof IssueFormData,
    value: string
  ) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (
      formData.title.trim().length < 3 ||
      formData.description.trim().length < 10 ||
      formData.location.trim().length < 2
    ) {
      setError(
        "Please check the required field lengths."
      );
      return;
    }

    setLoading(true);

    try {
      await onSubmit({
        ...formData,
        title: formData.title.trim(),
        category: formData.category.trim(),
        description: formData.description.trim(),
        location: formData.location.trim(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="issue-form"
      onSubmit={handleSubmit}
    >
      {error && (
        <div className="form-error">
          {error}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="issue-title">
          Issue Title
        </label>

        <input
          id="issue-title"
          type="text"
          value={formData.title}
          onChange={(event) =>
            handleChange("title", event.target.value)
          }
          placeholder="Enter issue title"
          minLength={3}
          maxLength={150}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="issue-category">
            Category
          </label>

          <select
            id="issue-category"
            value={formData.category}
            onChange={(event) =>
              handleChange("category", event.target.value)
            }
            required
          >
            <option value="IT & Equipment">
              IT & Equipment
            </option>

            <option value="Maintenance">
              Maintenance
            </option>

            <option value="Facilities">
              Facilities
            </option>

            <option value="Safety & Security">
              Safety & Security
            </option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="issue-priority">
            Priority
          </label>

          <select
            id="issue-priority"
            value={formData.priority}
            onChange={(event) =>
              handleChange(
                "priority",
                event.target.value as Priority
              )
            }
            required
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="issue-location">
          Location
        </label>

        <input
          id="issue-location"
          type="text"
          value={formData.location}
          onChange={(event) =>
            handleChange("location", event.target.value)
          }
          placeholder="Enter issue location"
          minLength={2}
          maxLength={200}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="issue-description">
          Description
        </label>

        <textarea
          id="issue-description"
          value={formData.description}
          onChange={(event) =>
            handleChange("description", event.target.value)
          }
          placeholder="Describe the issue in detail..."
          minLength={10}
          maxLength={2000}
          rows={6}
          required
        />
      </div>

      <div className="issue-form-actions">
        <button
          type="button"
          className="btn-secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : initialIssue
              ? "Save Changes"
              : "Submit Issue"}
        </button>
      </div>
    </form>
  );
}

export default IssueForm;