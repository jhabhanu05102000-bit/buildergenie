"use client";

import { useState, useEffect } from "react";
import styles from "../addons/addons.module.css";

const ModelsPage = () => {
  const [models, setModels] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    description: "",
    categoryId: "",
    subcategoryId: "",
    productIds: [],
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchModels();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (formData.categoryId) {
      fetchSubcategories(formData.categoryId);
    } else {
      setSubcategories([]);
    }
    // Only reset subcategory and products if we're NOT editing and category changed
    if (!isEditing && formData.categoryId) {
      setFormData((prev) => ({ ...prev, subcategoryId: "", productIds: [] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.categoryId, isEditing]);

  useEffect(() => {
    if (formData.subcategoryId) {
      fetchProducts(formData.subcategoryId);
    } else {
      setProducts([]);
    }
    // Only reset products if we're NOT editing and subcategory changed
    if (!isEditing && formData.subcategoryId) {
      setFormData((prev) => ({ ...prev, productIds: [] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.subcategoryId, isEditing]);

  const fetchModels = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/models");
      if (!res.ok) throw new Error("Failed to fetch models");
      const data = await res.json();
      setModels(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (!res.ok) throw new Error("Failed to fetch categories");
      const data = await res.json();
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchSubcategories = async (categoryId) => {
    try {
      const res = await fetch(`/api/subcategories?category_id=${categoryId}`);
      if (!res.ok) throw new Error("Failed to fetch subcategories");
      const data = await res.json();
      console.log(data);
      setSubcategories(data.subcategories);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchProducts = async (subcategoryId) => {
    try {
      const res = await fetch(`/api/products?subcategory_id=${subcategoryId}`);
      if (!res.ok) throw new Error("Failed to fetch products");
      const data = await res.json();
      console.log(data);
      setProducts(data.products);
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
      if (!formData.subcategoryId) {
        setError("Subcategory is required");
        return;
      }
      
      setError(null);
      const method = formData.id ? "PUT" : "POST";
      const url = formData.id ? `/api/models?id=${formData.id}` : "/api/models";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          description: formData.description?.trim() || "",
          categoryId: formData.categoryId,
          subcategoryId: formData.subcategoryId,
          productIds: Array.isArray(formData.productIds) ? formData.productIds : [],
        }),
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to save model");
      }
      
      await fetchModels();
      setShowModal(false);
      setIsEditing(false);
      resetForm();
      setError(null);
    } catch (err) {
      console.error("Error saving model:", err);
      setError(err.message || "Failed to save model. Please try again.");
    }
  };

  const handleEdit = async (model) => {
    console.log("Editing model:", model);
    console.log("Model categoryId:", model.categoryId, "category?.id:", model.category?.id);
    console.log("Model subcategoryId:", model.subcategoryId, "subcategory?.id:", model.subcategory?.id);
    
    const productIds = model.modelProducts?.map((mp) => mp.product?.id).filter(Boolean) || [];
    const categoryId = model.categoryId || model.category?.id || "";
    const subcategoryId = model.subcategoryId || model.subcategory?.id || "";
    
    console.log("Extracted categoryId:", categoryId, "subcategoryId:", subcategoryId);
    
    // Set isEditing FIRST to prevent useEffect from resetting values
    setIsEditing(true);
    
    // Fetch subcategories and products BEFORE setting formData
    if (categoryId) {
      await fetchSubcategories(categoryId);
    }
    if (subcategoryId) {
      await fetchProducts(subcategoryId);
    }
    
    // Now set formData with all values after fetching is complete
    setFormData({
      id: model.id,
      name: model.name || "",
      description: model.description || "",
      categoryId: categoryId,
      subcategoryId: subcategoryId,
      productIds: productIds,
    });
    
    console.log("FormData set:", {
      categoryId: categoryId,
      subcategoryId: subcategoryId,
      productIds: productIds
    });
    
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this model?")) return;
    try {
      const res = await fetch(`/api/models?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete model");
      await fetchModels();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setFormData({
      id: null,
      name: "",
      description: "",
      categoryId: "",
      subcategoryId: "",
      productIds: [],
    });
    setSubcategories([]);
    setProducts([]);
  };

  const handleProductAdd = (productId) => {
    if (!formData.productIds.includes(productId)) {
      setFormData((prev) => ({
        ...prev,
        productIds: [...prev.productIds, productId],
      }));
    }
  };

  const handleProductRemove = (productId) => {
    setFormData((prev) => ({
      ...prev,
      productIds: prev.productIds.filter((id) => id !== productId),
    }));
  };

  if (loading) return <div className={styles.loading}>Loading...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Models</h1>
        <button className={styles.addButton} onClick={() => { setShowModal(true); resetForm(); }}>
          Add Model
        </button>
      </div>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Subcategory</th>
              <th>Products</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {models.map((model) => (
              <tr key={model.id}>
                <td>{model.name}</td>
                <td>{model.category?.name || "-"}</td>
                <td>{model.subcategory?.name || "-"}</td>
                <td>{model.modelProducts?.length || 0}</td>
                <td>
                  <button className={styles.editButton} onClick={() => handleEdit(model)}>Edit</button>
                  <button className={styles.deleteButton} onClick={() => handleDelete(model.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>{formData.id ? "Edit Model" : "Add New Model"}</h2>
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
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="subcategory">Subcategory</label>
                <select
                  id="subcategory"
                  value={formData.subcategoryId}
                  onChange={(e) => setFormData({ ...formData, subcategoryId: e.target.value })}
                  required
                  disabled={!formData.categoryId}
                >
                  <option value="">Select a subcategory</option>
                  {Array.isArray(subcategories) && subcategories.map((sub) => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Products</label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) handleProductAdd(e.target.value);
                  }}
                  disabled={products.length === 0}
                >
                  <option value="">Select a product</option>
                  {products.filter((p) => !formData.productIds.includes(p.id)).map((product) => (
                    <option key={product.id} value={product.id}>{product.name}</option>
                  ))}
                </select>
                <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  {formData.productIds.map((id) => {
                    const product = products.find((p) => p.id === id);
                    if (!product) return null;
                    return (
                      <div
                        key={id}
                        style={{
                          position: 'relative',
                          width: 130,
                          textAlign: 'center',
                          border: '1px solid #eee',
                          borderRadius: 12,
                          padding: 10,
                          background: '#fafbfc',
                          minHeight: 150,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleProductRemove(id)}
                          style={{
                            position: 'absolute',
                            top: 6,
                            right: 6,
                            background: 'rgba(0,0,0,0.6)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '50%',
                            width: 24,
                            height: 24,
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: 16,
                            lineHeight: '22px',
                            zIndex: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
                          }}
                          aria-label="Remove product"
                        >
                          ×
                        </button>
                        {product.imageUrl && (
                          <img src={product.imageUrl} alt={product.name} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 6, marginBottom: 6 }} />
                        )}
                        <div style={{ fontSize: 13, color: '#333', wordBreak: 'break-word' }}>{product.name}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
              </div>
              <div className={styles.modalFooter}>
                <div className={styles.formActions}>
                  <button type="submit" className={styles.submitButton}>
                    {formData.id ? "Update" : "Create"}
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

export default ModelsPage; 