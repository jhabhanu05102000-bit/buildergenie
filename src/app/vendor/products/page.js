"use client";

import React, { useState, useEffect } from "react";
import styles from "../vendor.module.css";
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

const VendorProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  // Get logged-in user from localStorage (client-side)
  let loggedInUser = null;
  if (typeof window !== "undefined") {
    try {
      loggedInUser = JSON.parse(localStorage.getItem("user"));
    } catch (e) {}
  }
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    price: "",
    price_type: "per_unit",
    image_url: "",
    category_id: "",
    subcategory_id: "",
    kitchen_type: "",
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (formData.category_id) {
      fetchSubcategories(formData.category_id);
    } else {
      setSubcategories([]);
    }
  }, [formData.category_id]);

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products");
      const data = await response.json();
      // Filter products for the current vendor
      const vendorProducts = data.products.filter(
        (product) => product.vendor_id === loggedInUser?.id
      );
      setProducts(vendorProducts || []);
    } catch (error) {
      setError("Failed to fetch products");
      console.error("Error fetching products:", error);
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
      console.error("Error fetching categories:", error);
    }
  };

  const fetchSubcategories = async (categoryId) => {
    try {
      const response = await fetch(
        `/api/subcategories?category_id=${categoryId}`
      );
      const data = await response.json();
      setSubcategories(data.subcategories || []);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "name" && !editingProduct ? { slug: slugify(value) } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PUT" : "POST";
      
      // Ensure all required fields are present and properly formatted
      const payload = {
        ...formData,
        status: false, // Always set to false for vendor products
        price: formData.price ? parseFloat(formData.price) : null,
        category_id: formData.category_id || null,
        subcategory_id: formData.subcategory_id || null,
        vendor_id: loggedInUser?.id, // Always include vendor_id
      };

      console.log('Sending payload:', payload);

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save product");
      }

      await fetchProducts();
      handleCloseModal();
    } catch (error) {
      setError(error.message || "Failed to save product");
      console.error("Error saving product:", error);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price,
      price_type: product.price_type || "per_unit",
      image_url: product.image_url,
      category_id: product.category_id,
      subcategory_id: product.subcategory_id,
      kitchen_type: product.kitchen_type || product.kitchenType || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete product");
      }
      await fetchProducts();
    } catch (error) {
      setError("Failed to delete product");
      console.error("Error deleting product:", error);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData({
      name: "",
      slug: "",
      description: "",
      price: "",
      price_type: "per_unit",
      image_url: "",
      category_id: "",
      subcategory_id: "",
      kitchen_type: "",
    });
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find((cat) => cat.id === categoryId);
    return category ? category.name : "Unknown Category";
  };

  const getSubcategoryName = (subcategoryId, product) => {
    if (product.subcategory_name) {
      return product.subcategory_name;
    }
    const subcategory = subcategories.find((sub) => sub.id === subcategoryId);
    return subcategory ? subcategory.name : "Unknown Subcategory";
  };

  const handleImageUploaded = (imageData) => {
    setFormData((prev) => ({
      ...prev,
      image_url: imageData.url,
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
        <h1 className={styles.pageTitle}>My Products</h1>
        <button
          className={styles.addButton}
          onClick={() => setIsModalOpen(true)}
        >
          Add New Product
        </button>
      </div>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Description</th>
              <th>Price</th>
              <th>Image</th>
              <th>Category</th>
              <th>Subcategory</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{product.slug}</td>
                <td>{product.description}</td>
                <td>${product.price}</td>
                <td>
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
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
                <td>{getCategoryName(product.category_id)}</td>
                <td>{getSubcategoryName(product.subcategory_id, product)}</td>
                <td className={styles.tableActions}>
                  <button
                    className={`${styles.actionButton} ${styles.editButton}`}
                    onClick={() => handleEdit(product)}
                  >
                    Edit
                  </button>
                  <button
                    className={`${styles.actionButton} ${styles.deleteButton}`}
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
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalModern}>
            <h2 className={styles.modalTitle}>
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h2>
            <form
              onSubmit={handleSubmit}
              className={styles.formContainer}
              autoComplete="off"
            >
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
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
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className={styles.formTextarea}
                    required
                    rows="3"
                  />
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Price</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      className={styles.formInput}
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Price Type</label>
                    <select
                      name="price_type"
                      value={formData.price_type}
                      onChange={handleInputChange}
                      className={styles.formSelect}
                      required
                    >
                      <option value="per_unit">Per Unit</option>
                      <option value="per_sqft">Per Square Foot</option>
                    </select>
                  </div>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Image</label>
                  <ImageUpload
                    onImageUploaded={handleImageUploaded}
                    currentImageUrl={formData.image_url}
                    folder="products"
                  />
                </div>



                {/* Kitchen Type (for Kitchen category) */}
                {(() => {
                  const selectedCategory = categories.find(c => c.id === formData.category_id);
                  const isKitchen = selectedCategory?.name?.toLowerCase().includes('kitchen');
                  if (isKitchen) {
                    return (
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Kitchen Type</label>
                        <select
                          name="kitchen_type"
                          value={formData.kitchen_type}
                          onChange={handleInputChange}
                          className={styles.formSelect}>
                          <option value="">Select kitchen type</option>
                          <option value="Modern">Modern</option>
                          <option value="Normal Kitchen">Normal Kitchen</option>
                        </select>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
              <div className={styles.formActions}>
                <button type="submit" className={styles.formButton}>
                  {editingProduct ? "Update Product" : "Add Product"}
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

export default VendorProductsPage; 