import { useEffect, useMemo, useState } from "react";

interface User {
  user_id: string;
  name: string;
  email: string;
  role: "Reporter" | "Staff" | "Admin";
  is_flagged: boolean;
  created_at?: string;
}

const API_BASE_URL = "http://127.0.0.1:8001";

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingUser, setUpdatingUser] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  async function loadUsers() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${API_BASE_URL}/api/admin/users/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load users.");
      }

      setUsers(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return users;

    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search)
    );
  }, [users, searchTerm]);

  async function changeRole(
    userId: string,
    role: "Reporter" | "Staff"
  ) {
    try {
      setUpdatingUser(userId);
      setError("");

      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${API_BASE_URL}/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to change user role.");
      }

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.user_id === userId ? data : user
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingUser(null);
    }
  }

  async function toggleFlag(userId: string, isFlagged: boolean) {
    try {
      setUpdatingUser(userId);
      setError("");

      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `${API_BASE_URL}/api/admin/users/${userId}/flag`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ is_flagged: isFlagged }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to update account status.");
      }

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.user_id === userId ? data : user
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingUser(null);
    }
  }

  if (loading) {
    return <div>Loading users...</div>;
  }

  return (
    <div className="user-management-page">
      <h1>User Management</h1>

      <p>Manage registered SIRRS accounts and user permissions.</p>

      {error && <p className="auth-error">{error}</p>}

      <div className="user-management-toolbar">
        <input
          type="search"
          className="user-search-input"
          placeholder="Search users by name or email..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          aria-label="Search users by name or email"
        />

        <button type="button" onClick={loadUsers}>
          Refresh Users
        </button>
      </div>

      <p className="user-search-count">
        Showing {filteredUsers.length} of {users.length} users
      </p>

      <div className="user-management-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Account Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.user_id}>
                <td>{user.name}</td>

                <td>{user.email}</td>

                <td>{user.role}</td>

                <td>{user.is_flagged ? "Flagged" : "Active"}</td>

                <td>
                  {user.role !== "Admin" && (
                    <>
                      <select
                        value={user.role}
                        disabled={updatingUser === user.user_id}
                        onChange={(event) =>
                          changeRole(
                            user.user_id,
                            event.target.value as "Reporter" | "Staff"
                          )
                        }
                      >
                        <option value="Reporter">Reporter</option>
                        <option value="Staff">Staff</option>
                      </select>

                      <button
                        type="button"
                        disabled={updatingUser === user.user_id}
                        onClick={() =>
                          toggleFlag(user.user_id, !user.is_flagged)
                        }
                      >
                        {user.is_flagged ? "Unflag User" : "Flag User"}
                      </button>
                    </>
                  )}

                  {user.role === "Admin" && "Administrator"}
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5}>
                  {searchTerm
                    ? "No users match your search."
                    : "No users found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}