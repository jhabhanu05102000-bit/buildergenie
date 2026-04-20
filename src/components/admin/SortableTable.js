"use client";

import { useState } from "react";
import styles from "./AdminComponents.module.css";

const SortableTable = ({ 
  data, 
  columns, 
  onSort, 
  sortColumn, 
  sortDirection,
  renderRow 
}) => {
  const handleSort = (column) => {
    const direction = 
      sortColumn === column && sortDirection === "asc" ? "desc" : "asc";
    onSort(column, direction);
  };

  return (
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable && handleSort(col.key)}
                className={col.sortable ? styles.sortableHeader : ""}
              >
                {col.label}
                {col.sortable && sortColumn === col.key && (
                  <span className={styles.sortIndicator}>
                    {sortDirection === "asc" ? " ↑" : " ↓"}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className={styles.noData}>
                No data available
              </td>
            </tr>
          ) : (
            data.map((row, index) => renderRow(row, index))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SortableTable;

