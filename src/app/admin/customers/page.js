"use client";

import React from "react";
import { useService } from "@/context/ServiceContext";
import styles from "../admin.module.css";

export default function CustomersManagement() {
  const { bookings } = useService();

  // Extract unique customers from bookings
  const customers = [
    ...new Set(
      bookings.map((booking) => ({
        id: booking.customerId,
        name: booking.customerName,
        email: booking.customerEmail,
        phone: booking.customerPhone,
        totalBookings: bookings.filter(
          (b) => b.customerId === booking.customerId
        ).length,
        totalSpent: bookings
          .filter((b) => b.customerId === booking.customerId)
          .reduce((sum, b) => sum + b.price, 0),
      }))
    ),
  ];

  return (
    <div className={styles.adminContainer}>
      <header className={styles.header}>
        <h1>Customers Management</h1>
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
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Total Bookings</th>
                  <th>Total Spent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center" }}>
                      No customers found
                    </td>
                  </tr>
                ) : (
                  customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>{customer.name}</td>
                      <td>{customer.email}</td>
                      <td>{customer.phone}</td>
                      <td>{customer.totalBookings}</td>
                      <td>${customer.totalSpent.toFixed(2)}</td>
                      <td>
                        <button
                          onClick={() => {
                            /* Handle view details */
                          }}
                          className={styles.viewButton}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
