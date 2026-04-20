"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "./Sidebar.module.css";

const allLinks = [
  {
    href: "/admin/services",
    label: "Services",
    icon: "🛠️",
    roles: ["SUPER_ADMIN", "Admin"],
  },
  {
    href: "/admin/categories",
    label: "Categories",
    icon: "📂",
    roles: ["SUPER_ADMIN", "Admin"],
  },
  {
    href: "/admin/subcategories",
    label: "Subcategories",
    icon: "🗂️",
    roles: ["SUPER_ADMIN", "Admin"],
  },
  {
    href: "/admin/products",
    label: "Products",
    icon: "📦",
    roles: ["SUPER_ADMIN", "Admin", "Vendor"],
  },
  {
    href: "/admin/featured-products",
    label: "Featured Products",
    icon: "⭐",
    roles: ["SUPER_ADMIN", "Admin"],
  },
  {
    href: "/admin/addons",
    label: "Addons",
    icon: "➕",
    roles: ["SUPER_ADMIN", "Admin"],
  },
  {
    href: "/admin/bookings",
    label: "Bookings",
    icon: "📅",
    roles: ["SUPER_ADMIN", "Admin", "Vendor", "Customer"],
  },
  {
    href: "/admin/users",
    label: "Users",
    icon: "👥",
    roles: ["SUPER_ADMIN", "Admin"],
  },
];

export default function Sidebar({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsClient(true);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    router.push("/");
  };

  // Fix: Super Admin sees all links, regardless of roles array
  const isSUPER_ADMIN =
    user &&
    (user.userType === "SUPER_ADMIN" || user.userType === "SUPER_ADMIN");

  const filteredLinks = user
    ? isSUPER_ADMIN
      ? allLinks // show all links for super admin
      : allLinks.filter(
          (link) =>
            Array.isArray(link.roles) &&
            typeof user.userType === "string" &&
            link.roles
              .map((r) => (typeof r === "string" ? r.toLowerCase() : ""))
              .includes((user.userType || "").toLowerCase())
        )
    : [];

  if (!isClient) return null;

  return (
    <div className={styles.adminContainer}>
      <div className={styles.dashboardGrid}>
        {/* Hamburger Button */}
        <button
          className={styles.hamburgerButton}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        {/* Sidebar */}
        <aside
          className={`${styles.sidebarModernFixed} ${
            menuOpen ? styles.open : ""
          }`}
        >
          <div className={styles.sidebarHeaderModern}>
            <span className={styles.logoModern}>🧑‍💼</span>
            <span className={styles.logoTextModern}>Admin Panel</span>
          </div>
          <nav>
            <ul className={styles.sidebarNavListModern}>
              {filteredLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={
                      pathname === link.href
                        ? styles.activeSidebarLinkModern
                        : styles.sidebarLinkModern
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className={styles.sidebarIconModern}>
                      {link.icon}
                    </span>
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  onClick={handleLogout}
                  className={styles.sidebarLinkModern}
                >
                  <span className={styles.sidebarIconModern}>🚪</span>
                  Logout
                </button>
              </li>
            </ul>
          </nav>
          <div className={styles.sidebarFooterModern}>© 2025 Admin</div>
        </aside>

        {/* Main Content */}
        <main className={styles.mainContent}>{children}</main>
      </div>
    </div>
  );
}
