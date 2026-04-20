"use client";

import { useState, useEffect } from "react";
import styles from "./addons.module.css";
import ImageUpload from "@/components/ImageUpload";

const AddonsPage = () => {
  const [addons, setAddons] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: "",
    imageUrl: "",
    imageKey: "",
    imageFileName: "",
    imageFileType: "",
    imageFileSize: "",
  });

  useEffect(() => {
    fetchAddons();
    fetchCategories();
  }, []);

  const fetchAddons = async () => {
    try {
      const response = await fetch('/api/addons');
      if (!response.ok) throw new Error('Failed to fetch addons');
      const data = await response.json();
      setAddons(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate required fields
      if (!formData.name || !formData.name.trim()) {
        setError("Name is required");
        return;
      }
      if (!formData.categoryId) {
        setError("Category is required");
        return;
      }
      
      setError(null);
      const method = formData.id ? 'PUT' : 'POST';
      const url = '/api/addons';
      
      const requestBody = {
        name: formData.name.trim(),
        description: formData.description?.trim() || "",
        categoryId: formData.categoryId,
        imageUrl: formData.imageUrl || "",
        imageKey: formData.imageKey || "",
        imageFileName: formData.imageFileName || "",
        imageFileType: formData.imageFileType || "",
        imageFileSize: formData.imageFileSize || "",
      };
      
      // Include ID in body for PUT requests
      if (formData.id) {
        requestBody.id = formData.id;
      }
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to save addon');
      }
      
      await fetchAddons();
      resetForm();
      setShowModal(false);
      setError(null);
    } catch (err) {
      console.error("Error saving addon:", err);
      setError(err.message || "Failed to save addon. Please try again.");
    }
  };

  const handleEdit = (addon) => {
    setFormData({
      id: addon.id || null,
      name: addon.name || "",
      description: addon.description || "",
      categoryId: addon.categoryId || "",
      imageUrl: addon.imageUrl || "",
      imageKey: addon.imageKey || "",
      imageFileName: addon.imageFileName || "",
      imageFileType: addon.imageFileType || "",
      imageFileSize: addon.imageFileSize || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this addon?')) return;
    
    try {
      const response = await fetch(`/api/addons?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete addon');
      
      await fetchAddons();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      categoryId: "",
      imageUrl: "",
      imageKey: "",
      imageFileName: "",
      imageFileType: "",
      imageFileSize: "",
    });
  };

  const handleImageUploaded = (imageData) => {
    setFormData(prev => ({
      ...prev,
      imageUrl: imageData.url,
      imageKey: imageData.key,
      imageFileName: imageData.fileName,
      imageFileType: imageData.fileType,
      imageFileSize: imageData.fileSize,
    }));
  };

  const handleImageDeleted = () => {
    setFormData(prev => ({
      ...prev,
      imageUrl: "",
      imageKey: "",
      imageFileName: "",
      imageFileType: "",
      imageFileSize: "",
    }));
  };

  if (loading) return <div className={styles.loading}>Loading...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Addons</h1>
        <button className={styles.addButton} onClick={() => setShowModal(true)}>
          Add Addon
        </button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Description</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {addons.map((addon) => (
              <tr key={addon.id}>
                <td>
                  {addon.imageUrl && (
                    <img
                      src={addon.imageUrl}
                      alt={addon.name}
                      style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6 }}
                    />
                  )}
                </td>
                <td>{addon.name}</td>
                <td>{addon.description}</td>
                <td>{addon.category?.name || 'Uncategorized'}</td>
                <td>
                  <button
                    className={styles.editButton}
                    onClick={() => handleEdit(addon)}
                  >
                    Edit
                  </button>
                  <button
                    className={styles.deleteButton}
                    onClick={() => handleDelete(addon.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>{formData.id ? 'Edit Addon' : 'Add New Addon'}</h2>
            {error && (
              <div style={{ 
                padding: '12px', 
                marginBottom: '16px', 
                background: '#fee', 
                color: '#c33', 
                borderRadius: '6px',
                border: '1px solid #fcc'
              }}>
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  value={formData.categoryId}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                  required
                >
                  <option value="">Select a category</option>
                  {Array.isArray(categories) && categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Image</label>
                <ImageUpload
                  onImageUploaded={handleImageUploaded}
                  onImageDeleted={handleImageDeleted}
                  currentImageUrl={formData.imageUrl}
                  folder="addons"
                  isEditing={!!formData.id}
                />
              </div>

              </div>
              <div className={styles.modalFooter}>
                <div className={styles.formActions}>
                  <button type="submit" className={styles.submitButton}>
                    {formData.id ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddonsPage; 