"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./vendor.module.css";

export default function VendorLayout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in and is a vendor
    const checkAuth = () => {
      try {
        const userData = JSON.parse(localStorage.getItem("user"));
        if (!userData || userData.type !== "vendor") {
          router.push("/login");
          return;
        }
        setUser(userData);
      } catch (error) {
        console.error("Error checking auth:", error);
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  if (isLoading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  return (
    <div className={styles.layout}>
      <nav className={styles.nav}>
        <div className={styles.navHeader}>
          <h1 className={styles.navTitle}>Vendor Dashboard</h1>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user?.name}</span>
            <button
              className={styles.logoutButton}
              onClick={() => {
                localStorage.removeItem("user");
                router.push("/login");
              }}
            >
              Logout
            </button>
          </div>
        </div>
        <div className={styles.navLinks}>
          <Link href="/vendor/products" className={styles.navLink}>
            Products
          </Link>
          <Link href="/vendor/orders" className={styles.navLink}>
            Orders
          </Link>
          <Link href="/vendor/profile" className={styles.navLink}>
            Profile
          </Link>
        </div>
      </nav>
      <main className={styles.main}>{children}</main>
    </div>
  );
} 