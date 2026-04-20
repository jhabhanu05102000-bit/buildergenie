"use client";

import React, { useState } from "react";
import { useService } from "@/context/ServiceContext";
import ProviderModal from "@/components/ProviderModal";
import styles from "../admin.module.css";

export default function ProvidersManagement() {
  const { providers, addProvider, updateProvider, deleteProvider } =
    useService();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);

  const handleAddProvider = () => {
    setSelectedProvider(null);
    setIsModalOpen(true);
  };

  const handleEditProvider = (provider) => {
    setSelectedProvider(provider);
    setIsModalOpen(true);
  };

  const handleSaveProvider = (providerData) => {
    if (selectedProvider) {
      updateProvider({ ...providerData, id: selectedProvider.id });
    } else {
      addProvider(providerData);
    }
  };

  const handleDeleteProvider = (providerId) => {
    if (window.confirm("Are you sure you want to delete this provider?")) {
      deleteProvider(providerId);
    }
  };

  return (
    <div className={styles.adminContainer}>
      <header className={styles.header}>
        <h1>Providers Management</h1>
      </header>

      <div className={styles.dashboardGrid}>
        <div className={styles.sidebar}>
          <nav>
            <ul>
              <li>
                <a href="/admin/services">Services</a>
              </li>
              <li>
                <a href="/admin/providers">Providers</a>
              </li>
              <li>
                <a href="/admin/customers">Customers</a>
              </li>
              <li>
                <a href="/admin/bookings">Bookings</a>
              </li>
              <li>
                <a href="/admin/analytics">Analytics</a>
              </li>
            </ul>
          </nav>
        </div>

        <main className={styles.mainContent}>
          <div className={styles.actionBar}>
            <button className={styles.addButton} onClick={handleAddProvider}>
              Add New Provider
            </button>
          </div>

          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Services</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {providers.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center" }}>
                      No providers added yet
                    </td>
                  </tr>
                ) : (
                  providers.map((provider) => (
                    <tr key={provider.id}>
                      <td>{provider.name}</td>
                      <td>{provider.email}</td>
                      <td>{provider.phone}</td>
                      <td>{provider.services?.join(", ") || "-"}</td>
                      <td>{provider.status || "Active"}</td>
                      <td>
                        <button
                          onClick={() => handleEditProvider(provider)}
                          className={styles.editButton}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProvider(provider.id)}
                          className={styles.deleteButton}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <ProviderModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSave={handleSaveProvider}
            provider={selectedProvider}
          />
        </main>
      </div>
    </div>
  );
}
