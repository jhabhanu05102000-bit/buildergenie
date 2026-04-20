"use client";

import { useState, useEffect } from "react";
import styles from "../admin.module.css";

const CategoryOrderPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      const data = await response.json();
      const sortedCategories = (data.categories || []).sort(
        (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
      );
      setCategories(sortedCategories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setMessage("Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  const moveCategory = (index, direction) => {
    const newCategories = [...categories];
    const newIndex = direction === "up" ? index - 1 : index + 1;

    if (newIndex < 0 || newIndex >= newCategories.length) return;

    [newCategories[index], newCategories[newIndex]] = [
      newCategories[newIndex],
      newCategories[index],
    ];

    setCategories(newCategories);
  };

  const saveOrder = async () => {
    setSaving(true);
    setMessage("");

    try {
      const categoryOrders = categories.map((cat, index) => ({
        id: cat.id,
        displayOrder: index,
      }));

      const response = await fetch("/api/categories/order", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ categoryOrders }),
      });

      if (!response.ok) throw new Error("Failed to save order");

      setMessage("Category order saved successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Error saving order:", error);
      setMessage("Failed to save category order");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading categories...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Category Display Order</h1>
        <p>Drag or use arrows to reorder categories. They will appear in this order on the homepage.</p>
      </div>

      {message && (
        <div
          className={
            message.includes("success")
              ? styles.successMessage
              : styles.errorMessage
          }
        >
          {message}
        </div>
      )}

      <div className={styles.categoryOrderList}>
        {categories.map((category, index) => (
          <div key={category.id} className={styles.categoryOrderItem}>
            <div className={styles.categoryOrderInfo}>
              <span className={styles.orderNumber}>{index + 1}</span>
              {category.imageUrl && (
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  className={styles.categoryOrderImage}
                />
              )}
              <div>
                <h3>{category.name}</h3>
                <p className={styles.categorySlug}>{category.slug}</p>
              </div>
            </div>
            <div className={styles.categoryOrderActions}>
              <button
                onClick={() => moveCategory(index, "up")}
                disabled={index === 0}
                className={styles.orderButton}
                title="Move up"
              >
                ↑
              </button>
              <button
                onClick={() => moveCategory(index, "down")}
                disabled={index === categories.length - 1}
                className={styles.orderButton}
                title="Move down"
              >
                ↓
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <button
          onClick={saveOrder}
          disabled={saving}
          className={styles.primaryButton}
        >
          {saving ? "Saving..." : "Save Order"}
        </button>
      </div>
    </div>
  );
};

export default CategoryOrderPage;

