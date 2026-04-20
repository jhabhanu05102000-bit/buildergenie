"use client";

import React from "react";
import { useService } from "@/context/ServiceContext";
import styles from "../admin.module.css";

export default function Analytics() {
  const { services, providers, bookings } = useService();

  const totalRevenue = bookings.reduce(
    (sum, booking) => sum + booking.price,
    0
  );
  const averageServicePrice =
    services.length > 0
      ? services.reduce((sum, service) => sum + service.price, 0) /
        services.length
      : 0;

  return (
    <div className={styles.adminContainer}>
      <header className={styles.header}>
        <h1>Analytics Dashboard</h1>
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
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <h3>Total Services</h3>
              <p>{services.length}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Active Providers</h3>
              <p>{providers.length}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Total Bookings</h3>
              <p>{bookings.length}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Total Revenue</h3>
              <p>${totalRevenue.toFixed(2)}</p>
            </div>
          </div>

          <div className={styles.analyticsGrid}>
            <div className={styles.analyticsCard}>
              <h3>Service Categories</h3>
              <div className={styles.chartPlaceholder}>
                {/* Placeholder for category distribution chart */}
                <p>Category distribution chart will be displayed here</p>
              </div>
            </div>

            <div className={styles.analyticsCard}>
              <h3>Booking Trends</h3>
              <div className={styles.chartPlaceholder}>
                {/* Placeholder for booking trends chart */}
                <p>Booking trends chart will be displayed here</p>
              </div>
            </div>

            <div className={styles.analyticsCard}>
              <h3>Provider Performance</h3>
              <div className={styles.chartPlaceholder}>
                {/* Placeholder for provider performance chart */}
                <p>Provider performance chart will be displayed here</p>
              </div>
            </div>

            <div className={styles.analyticsCard}>
              <h3>Revenue Analysis</h3>
              <div className={styles.chartPlaceholder}>
                {/* Placeholder for revenue analysis chart */}
                <p>Revenue analysis chart will be displayed here</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
