import { useEffect, useState, type FormEvent } from "react";

import {
    getMyProfile,
    updateMyProfile,
    type UserProfile as UserProfileType,
} from "../services/user_service";

export default function UserProfile() {
  const [user, setUser] = useState<UserProfileType | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const profile = await getMyProfile();

      setUser(profile);
      setName(profile.name);
      setEmail(profile.email);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updatedUser = await updateMyProfile({
        name,
        email,
      });

      setUser(updatedUser);
      setName(updatedUser.name);
      setEmail(updatedUser.email);

      setEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="profile-container">Loading profile...</div>;
  }

  if (!user) {
    return (
      <div className="profile-container">
        <p className="auth-error">{error || "Profile not found."}</p>
        <button type="button" onClick={loadProfile}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <h2>My Profile</h2>
      <p>View and manage your account information.</p>

      {error && <div className="auth-error">{error}</div>}
      {success && <div className="auth-success">{success}</div>}

      <div className="profile-details">
        <p>
          <strong>User ID:</strong> {user.user_id}
        </p>

        <p>
          <strong>Account Role:</strong> {user.role}
        </p>

        <p>
          <strong>Account Status:</strong>{" "}
          {user.is_flagged ? "Flagged" : "Active"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="profile-form">
        <label htmlFor="profile-name">Full Name</label>
        <input
          id="profile-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={!editing}
          required
          minLength={2}
          maxLength={100}
        />

        <label htmlFor="profile-email">Email Address</label>
        <input
          id="profile-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={!editing}
          required
        />

        {editing ? (
          <div className="profile-actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => {
                setName(user.name);
                setEmail(user.email);
                setEditing(false);
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setSuccess("");
              setEditing(true);
            }}
          >
            Edit Profile
          </button>
        )}
      </form>
    </div>
  );
}