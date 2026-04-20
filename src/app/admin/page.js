"use client";

import React, { useState, useEffect } from "react";
import styles from "./admin.module.css";

const stats = [
  { label: "Total Services", value: 0, icon: "🛠️" },
  { label: "Total Categories", value: 0, icon: "📂" },
  { label: "Total Products", value: 0, icon: "📦" },
  { label: "Total Subcategories", value: 0, icon: "🗂️" },
  { label: "Total Bookings", value: 0, icon: "📅" },
  { label: "Total Customers", value: 0, icon: "👤" },
];

export default function AdminDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [statsData, setStatsData] = useState(stats);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          servicesRes,
          categoriesRes,
          productsRes,
          subcategoriesRes,
          bookingsRes,
          customersRes,
        ] = await Promise.all([
          fetch("/api/services"),
          fetch("/api/categories"),
          fetch("/api/products"),
          fetch("/api/subcategories"),
          fetch("/api/bookings"),
          fetch("/api/customers"),
        ]);

        // Check if any response is not OK
        const responses = [
          servicesRes,
          categoriesRes,
          productsRes,
          subcategoriesRes,
          bookingsRes,
          customersRes,
        ];
        for (const res of responses) {
          if (!res.ok) {
            throw new Error(
              `Failed to fetch data: ${res.status} ${res.statusText}`
            );
          }
        }

        const [
          services,
          categories,
          products,
          subcategories,
          bookings,
          customers,
        ] = await Promise.all([
          servicesRes.json(),
          categoriesRes.json(),
          productsRes.json(),
          subcategoriesRes.json(),
          bookingsRes.json(),
          customersRes.json(),
        ]);

        setStatsData([
          {
            label: "Total Services",
            value: services.services?.length || 0,
            icon: "🛠️",
          },
          {
            label: "Total Categories",
            value: categories.categories?.length || 0,
            icon: "📂",
          },
          {
            label: "Total Products",
            value: products.products?.length || 0,
            icon: "📦",
          },
          {
            label: "Total Subcategories",
            value: subcategories.subcategories?.length || 0,
            icon: "🗂️",
          },
          {
            label: "Total Bookings",
            value: bookings.bookings?.length || 0,
            icon: "📅",
          },
          {
            label: "Total Customers",
            value: customers.customers?.length || 0,
            icon: "👤",
          },
        ]);
      } catch (error) {
        console.error("Error fetching stats:", error);
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.dashboardContainer}>
      <h1 className={styles.dashboardTitle}>Admin Dashboard</h1>
      <div className={styles.statsGrid}>
        {statsData.map((stat, index) => (
          <div key={index} className={styles.statCard}>
            <div className={styles.statIcon}>{stat.icon}</div>
            <div className={styles.statContent}>
              <h3 className={styles.statValue}>{stat.value}</h3>
              <p className={styles.statLabel}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
