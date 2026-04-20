"use client";

import React from 'react'
import styles from './Screen.module.css'

const stats = [
  { label: "Total Services", value: 0, icon: "🛠️" },
  { label: "Total Categories", value: 0, icon: "📂" },
  { label: "Total Products", value: 0, icon: "📦" },
  { label: "Total Subcategories", value: 0, icon: "🗂️" },
  { label: "Total Bookings", value: 0, icon: "📅" },
  { label: "Total Customers", value: 0, icon: "👤" },
];

const Screen = () => {
  return (
    <div className={styles.dashboardContainer}>
      <div className={styles.headerSection}>
        <h1 className={styles.headerTitle}>🏠 Admin Dashboard</h1>
        <p className={styles.subHeader}>
          Heres a quick overview of your platform performance.
        </p>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((stat) => (
          <div className={styles.statCard} key={stat.label}>
            <div className={styles.statIcon}>{stat.icon}</div>
            <div className={styles.statInfo}>
              <span className={styles.statLabel}>{stat.label}</span>
              <span className={styles.statValue}>{stat.value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Screen;
