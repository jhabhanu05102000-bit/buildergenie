"use client";

import { useState, useEffect } from "react";
import styles from "./addonProducts.module.css";
import ImageUpload from "@/components/ImageUpload";

const AddonProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [addons, setAddons] = useState([]);
  const [filteredAddons, setFilteredAddons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    categoryId: "",
    addonId: "",
    imageUrl: "",
    imageKey: "",
    imageFileName: "",
    imageFileType: "",
    imageFileSize: "",
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchAddons();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/addon-products');
      if (!response.ok) throw new Error('Failed to fetch products');
      const data = await response.json();
      setProducts(data);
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

  const fetchAddons = async () => {
    try {
      const response = await fetch('/api/addons');
      if (!response.ok) throw new Error('Failed to fetch addons');
      const data = await response.json();
      setAddons(data);
      setFilteredAddons(data);
    } catch (err) {
      setError(err.message);
    }
  };

  // Filter addons by selected category
  useEffect(() => {
    if (formData.categoryId) {
      const filtered = addons.filter(addon => addon.categoryId === formData.categoryId);
      setFilteredAddons(filtered);
      // If current addon is not in filtered list, reset addonId
      if (formData.addonId && !filtered.find(a => a.id === formData.addonId)) {
        setFormData(prev => ({ ...prev, addonId: "" }));
      }
    } else {
      setFilteredAddons(addons);
    }
  }, [formData.categoryId, addons]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Don't send categoryId - backend doesn't use it, only addonId
      const { categoryId, ...submitData } = formData;
      const url = formData.id 
        ? `/api/addon-products?id=${formData.id}`
        : '/api/addon-products';
      const method = formData.id ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save product');
      }
      
      await fetchProducts();
      resetForm();
      setShowModal(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (product) => {
    // Get categoryId from the addon relation since AddonProduct doesn't have categoryId directly
    const categoryId = product.addon?.categoryId || product.addon?.category?.id || "";
    
    setFormData({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      categoryId: categoryId,
      addonId: product.addonId,
      imageUrl: product.imageUrl,
      imageKey: product.imageKey,
      imageFileName: product.imageFileName,
      imageFileType: product.imageFileType,
      imageFileSize: product.imageFileSize,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const response = await fetch(`/api/addon-products?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete product');
      
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      categoryId: "",
      addonId: "",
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
        <h1>Addon Products</h1>
        <button className={styles.addButton} onClick={() => setShowModal(true)}>
          Add Product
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
              <th>Addon</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>
                  {product.imageUrl && (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6 }}
                    />
                  )}
                </td>
                <td>{product.name}</td>
                <td>{product.description}</td>
                <td>{product.category?.name || 'Uncategorized'}</td>
                <td>{product.addon?.name || '-'}</td>
                <td>{product.price}</td>
                <td>
                  <button
                    className={styles.editButton}
                    onClick={() => handleEdit(product)}
                  >
                    Edit
                  </button>
                  <button
                    className={styles.deleteButton}
                    onClick={() => handleDelete(product.id)}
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
            <h2>{formData.id ? 'Edit Product' : 'Add New Product'}</h2>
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
                <label htmlFor="addon">Addon</label>
                <select
                  id="addon"
                  value={formData.addonId}
                  onChange={(e) =>
                    setFormData({ ...formData, addonId: e.target.value })
                  }
                  required
                >
                  <option value="">Select an addon</option>
                  {Array.isArray(filteredAddons) && filteredAddons.map((addon) => (
                    <option key={addon.id} value={addon.id}>
                      {addon.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="price">Price</label>
                <input
                  type="number"
                  id="price"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Image</label>
                <ImageUpload
                  onImageUploaded={handleImageUploaded}
                  onImageDeleted={handleImageDeleted}
                  currentImageUrl={formData.imageUrl}
                  folder="addon-products"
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

export default AddonProductsPage; 