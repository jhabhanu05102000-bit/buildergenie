"use client";

import React, { useState, useEffect } from "react";
import styles from "../admin.module.css";
import ImageUpload from "@/components/ImageUpload";

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");
}

export default function SubcategoriesPage() {
  const [subcategories, setSubcategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    image_url: "",
    status: true,
    category_id: "",
  });

  useEffect(() => {
    fetchSubcategories();
    fetchCategories();
  }, []);

  const fetchSubcategories = async () => {
    try {
      const response = await fetch("/api/subcategories");
      const data = await response.json();
      setSubcategories(data.subcategories || []);
    } catch (error) {
      setError("Failed to fetch subcategories");
      console.error("Error fetching subcategories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (error) {
      setError("Failed to fetch categories");
      console.error("Error fetching categories:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "name" && !editingSubcategory ? { slug: slugify(value) } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingSubcategory
        ? `/api/subcategories/${editingSubcategory.id}`
        : "/api/subcategories";
      const method = editingSubcategory ? "PUT" : "POST";
      const payload = { ...formData };
      payload.status = !!payload.status;
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error("Failed to save subcategory");
      }
      await fetchSubcategories();
      handleCloseModal();
    } catch (error) {
      setError("Failed to save subcategory");
      console.error("Error saving subcategory:", error);
    }
  };

  const handleEdit = (subcategory) => {
    setEditingSubcategory(subcategory);
    setFormData({
      name: subcategory.name,
      slug: subcategory.slug,
      description: subcategory.description,
      image_url: subcategory.image_url || subcategory.imageUrl || "",
      status: subcategory.status,
      category_id: subcategory.category_id || subcategory.categoryId || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this subcategory?")) return;
    try {
      const response = await fetch(`/api/subcategories/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete subcategory");
      }
      await fetchSubcategories();
    } catch (error) {
      setError("Failed to delete subcategory");
      console.error("Error deleting subcategory:", error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSubcategory(null);
    setFormData({
      name: "",
      slug: "",
      description: "",
      image_url: "",
      status: true,
      category_id: "",
    });
  };

  const handleImageUploaded = (imageData) => {
    setFormData((prev) => ({
      ...prev,
      image_url: imageData.url,
    }));
  };

  const handleImageDeleted = () => {
    setFormData((prev) => ({
      ...prev,
      image_url: "",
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
        <h1 className={styles.pageTitle}>Subcategories Management</h1>
        <button
          className={styles.addButton}
          onClick={() => setIsModalOpen(true)}
        >
          Add New Subcategory
        </button>
      </div>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Description</th>
              <th>Category</th>
              <th>Image</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {subcategories.map((subcategory) => (
              <tr key={subcategory.id}>
                <td>{subcategory.name}</td>
                <td>{subcategory.slug}</td>
                <td>{subcategory.description}</td>
                <td>{subcategory.category_name || "-"}</td>
                <td>
                  {subcategory.image_url ? (
                    <img
                      src={subcategory.image_url}
                      alt={subcategory.name}
                      style={{
                        width: 40,
                        height: 40,
                        objectFit: "cover",
                        borderRadius: 4,
                      }}
                    />
                  ) : (
                    "-"
                  )}
                </td>
                <td>{subcategory.status ? "Active" : "Inactive"}</td>
                <td className={styles.tableActions}>
                  <button
                    className={`${styles.actionButton} ${styles.editButton}`}
                    onClick={() => handleEdit(subcategory)}
                  >
                    Edit
                  </button>
                  <button
                    className={`${styles.actionButton} ${styles.deleteButton}`}
                    onClick={() => handleDelete(subcategory.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalModern}>
            <h2 className={styles.modalTitle}>
              {editingSubcategory ? "Edit Subcategory" : "Add New Subcategory"}
            </h2>
            <form
              onSubmit={handleSubmit}
              className={styles.formContainer}
              autoComplete="off"
            >
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Slug</label>
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className={styles.formTextarea}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Category</label>
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleInputChange}
                    className={styles.formInput}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Image</label>
                  <ImageUpload
                    onImageUploaded={handleImageUploaded}
                    onImageDeleted={handleImageDeleted}
                    currentImageUrl={formData.image_url}
                    folder="subcategories"
                    isEditing={!!editingSubcategory}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Status</label>
                  <input
                    type="checkbox"
                    name="status"
                    checked={formData.status}
                    onChange={handleInputChange}
                  />{" "}
                  Active
                </div>
              </div>
              <div className={styles.formActions}>
                <button type="submit" className={styles.formButton}>
                  {editingSubcategory ? "Update Subcategory" : "Add Subcategory"}
                </button>
                <button
                  type="button"
                  className={`${styles.formButton} ${styles.cancelButton}`}
                  onClick={handleCloseModal}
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