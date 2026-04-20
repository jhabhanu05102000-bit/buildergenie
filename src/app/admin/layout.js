"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import styles from "./admin.module.css";

const menuItems = [
  { name: "Dashboard", path: "/admin" },
  { name: "Categories", path: "/admin/categories" },
  { name: "Category Order", path: "/admin/category-order" },
  { name: "Subcategories", path: "/admin/subcategories" },
  { name: "Products", path: "/admin/products" },
  { name: "Featured Products", path: "/admin/featured-products" },
  { name: "Addons", path: "/admin/addons" },
  { name: "Addon Products", path: "/admin/addon-products" },
  { name: "Models", path: "/admin/models" },
  { name: "Users", path: "/admin/users" },
  { name: "Bookings", path: "/admin/bookings" },
  { name: "Services", path: "/admin/services" },
  { name: "Projects", path: "/admin/projects" },
  { name: "Estimates", path: "/admin/estimates" },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside className={styles.sidebarModernFixed}>
        <div className={styles.sidebarHeaderModern}>
          <span className={styles.logoModern}>🛠️</span>
          <span className={styles.logoTextModern}>Admin Panel</span>
        </div>
        <nav className={styles.sidebarNavContainer}>
          <ul className={styles.sidebarNavListModern}>
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={
                    pathname === item.path
                      ? `${styles.sidebarLinkModern} ${styles.activeSidebarLinkModern}`
                      : styles.sidebarLinkModern
                  }
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.sidebarFooter}>
          <button onClick={handleLogout} className={styles.sidebarLogoutButton}>
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <main className={styles.mainContent}>{children}</main>
    </div>
  );
}
