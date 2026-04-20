"use client";

import React, { useState, useEffect, useMemo } from "react";
import styles from "../admin.module.css";
import ImageUpload from "@/components/ImageUpload";
import SearchBar from "@/components/admin/SearchBar";
import Pagination from "@/components/admin/Pagination";
import SortableTable from "@/components/admin/SortableTable";

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");
}

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    image_url: "",
    status: true,
  });
  
  // Search, sort, and pagination state
  const [searchTerm, setSearchTerm] = useState("");
  const [sortColumn, setSortColumn] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (error) {
      setError("Failed to fetch categories");
      console.error("Error fetching categories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter and sort categories
  const filteredAndSortedCategories = useMemo(() => {
    let filtered = categories.filter((cat) =>
      cat.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cat.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      const aVal = a[sortColumn] || "";
      const bVal = b[sortColumn] || "";
      const comparison = aVal.toString().localeCompare(bVal.toString());
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [categories, searchTerm, sortColumn, sortDirection]);

  // Paginate categories
  const paginatedCategories = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredAndSortedCategories.slice(start, end);
  }, [filteredAndSortedCategories, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredAndSortedCategories.length / itemsPerPage);

  const handleSearch = (term) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleSort = (column, direction) => {
    setSortColumn(column);
    setSortDirection(direction);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const tableColumns = [
    { key: "name", label: "Name", sortable: true },
    { key: "slug", label: "Slug", sortable: true },
    { key: "description", label: "Description", sortable: false },
    { key: "image", label: "Image", sortable: false },
    { key: "status", label: "Status", sortable: true },
    { key: "actions", label: "Actions", sortable: false },
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "name" && !editingCategory ? { slug: slugify(value) } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingCategory
        ? `/api/categories/${editingCategory.id}`
        : "/api/categories";
      const method = editingCategory ? "PUT" : "POST";
      const payload = { ...formData };
      // status should be boolean
      payload.status = !!payload.status;
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error("Failed to save category");
      }
      await fetchCategories();
      handleCloseModal();
    } catch (error) {
      setError("Failed to save category");
      console.error("Error saving category:", error);
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description,
      image_url: category.image_url || category.imageUrl || "",
      status: category.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete category");
      }
      await fetchCategories();
    } catch (error) {
      setError("Failed to delete category");
      console.error("Error deleting category:", error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
    setFormData({
      name: "",
      slug: "",
      description: "",
      image_url: "",
      status: true,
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
        <h1 className={styles.pageTitle}>Categories Management</h1>
        <button
          className={styles.addButton}
          onClick={() => setIsModalOpen(true)}
        >
          Add New Category
        </button>
      </div>
      <SearchBar 
        onSearch={handleSearch} 
        placeholder="Search categories by name or description..." 
      />

      <SortableTable
        data={paginatedCategories}
        columns={tableColumns}
        onSort={handleSort}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        renderRow={(category) => (
          <tr key={category.id}>
            <td>{category.name}</td>
            <td>{category.slug}</td>
            <td>{category.description}</td>
            <td>
              {category.image_url || category.imageUrl ? (
                <img
                  src={category.image_url || category.imageUrl}
                  alt={category.name}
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
            <td>{category.status ? "Active" : "Inactive"}</td>
            <td className={styles.tableActions}>
              <button
                className={`${styles.actionButton} ${styles.editButton}`}
                onClick={() => handleEdit(category)}
              >
                Edit
              </button>
              <button
                className={`${styles.actionButton} ${styles.deleteButton}`}
                onClick={() => handleDelete(category.id)}
              >
                Delete
              </button>
            </td>
          </tr>
        )}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        itemsPerPage={itemsPerPage}
        totalItems={filteredAndSortedCategories.length}
      />
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalModern}>
            <h2 className={styles.modalTitle}>
              {editingCategory ? "Edit Category" : "Add New Category"}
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
                  <label className={styles.formLabel}>Image</label>
                  <ImageUpload
                    onImageUploaded={handleImageUploaded}
                    onImageDeleted={handleImageDeleted}
                    currentImageUrl={formData.image_url}
                    folder="categories"
                    isEditing={!!editingCategory}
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
                  {editingCategory ? "Update Category" : "Add Category"}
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
};

export default CategoriesPage;
