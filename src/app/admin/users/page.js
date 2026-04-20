"use client";

import React, { useState, useEffect } from "react";
import styles from "../admin.module.css";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    phone: "",
    userType: "CONSULTANT", // Default to manager
    password: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  // Helper function to convert user type enum to display name
  const getUserTypeDisplayName = (userType) => {
    const typeMap = {
      'CUSTOMER': 'Client',
      'CONSULTANT': 'Manager',
      'CONTRACTOR': 'Contractor',
      'VENDOR': 'Vendor',
      'ADMIN': 'Admin'
    };
    return typeMap[userType] || userType;
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/users");
      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }
      const data = await response.json();
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (error) {
      setError(error.message);
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm),
      });

      if (!response.ok) {
        throw new Error("Failed to add user");
      }

      setShowAddUser(false);
      setUserForm({
        name: "",
        email: "",
        phone: "",
        userType: "CONSULTANT",
        password: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
      });
      fetchUsers();
    } catch (error) {
      setError(error.message);
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedUser.id,
          ...userForm,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update user");
      }

      setShowEditUser(false);
      setSelectedUser(null);
      setUserForm({
        name: "",
        email: "",
        phone: "",
        userType: "CONSULTANT",
        password: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
      });
      fetchUsers();
    } catch (error) {
      setError(error.message);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      const response = await fetch(`/api/users?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete user");
      }

      fetchUsers();
    } catch (error) {
      setError(error.message);
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    const formData = {
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      userType: user.userType || "CONSULTANT",
      password: "",
      address: user.address || "",
      city: user.city || "",
      state: user.state || "",
      pincode: user.pincode || "",
    };
    setUserForm(formData);
    setShowEditUser(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserForm((prev) => ({
      ...prev,
      [name]: value || "", // Ensure value is never null
    }));
  };

  if (isLoading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Team Management</h1>
        <p className={styles.pageDescription}>Add and manage managers, contractors, and vendors</p>
        <button
          className={styles.addButton}
          onClick={() => setShowAddUser(true)}
        >
          Add Team Member
        </button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>User Type</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(Array.isArray(users) ? users : []).map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone}</td>
                <td>{getUserTypeDisplayName(user.userType)}</td>
                <td>
                  {user.created_at
                    ? new Date(user.created_at).toLocaleString()
                    : ""}
                </td>
                <td>
                  <button
                    className={styles.editButton}
                    onClick={() => openEditModal(user)}
                  >
                    Edit
                  </button>
                  <button
                    className={styles.deleteButton}
                    onClick={() => handleDeleteUser(user.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddUser && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Add Team Member</h2>
            <form onSubmit={handleAddUser}>
              <div className={styles.formGroup}>
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={userForm.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={userForm.email}
                  onChange={handleInputChange}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={userForm.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>User Type</label>
                <select
                  name="userType"
                  value={userForm.userType}
                  onChange={handleInputChange}
                  required
                >
                  <option value="CONSULTANT">Manager</option>
                  <option value="CONTRACTOR">Contractor</option>
                  <option value="VENDOR">Vendor</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={userForm.password}
                  onChange={handleInputChange}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={userForm.address}
                  onChange={handleInputChange}
                />
              </div>
              <div className={styles.formGroup}>
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={userForm.city}
                  onChange={handleInputChange}
                />
              </div>
              <div className={styles.formGroup}>
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  value={userForm.state}
                  onChange={handleInputChange}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  value={userForm.pincode}
                  onChange={handleInputChange}
                />
              </div>
              <div className={styles.formActions}>
                <button type="submit" className={styles.submitButton}>
                  Add Team Member
                </button>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setShowAddUser(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditUser && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Edit User</h2>
            <form onSubmit={handleEditUser}>
              <div className={styles.formGroup}>
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={userForm.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={userForm.email}
                  onChange={handleInputChange}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={userForm.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>User Type</label>
                <select
                  name="userType"
                  value={userForm.userType}
                  onChange={handleInputChange}
                  required
                >
                  <option value="CONSULTANT">Manager</option>
                  <option value="CONTRACTOR">Contractor</option>
                  <option value="VENDOR">Vendor</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Password (leave blank to keep current)</label>
                <input
                  type="password"
                  name="password"
                  value={userForm.password}
                  onChange={handleInputChange}
                />
              </div>
              <div className={styles.formActions}>
                <button type="submit" className={styles.submitButton}>
                  Update User
                </button>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => {
                    setShowEditUser(false);
                    setSelectedUser(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
