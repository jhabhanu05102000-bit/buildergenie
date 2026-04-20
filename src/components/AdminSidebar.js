import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import styles from '../app/admin/admin.module.css';

const links = [
  { href: '/admin/services', label: 'Services', icon: '🛠️' },
  { href: '/admin/categories', label: 'Categories', icon: '📂' },
  { href: '/admin/subcategories', label: 'Subcategories', icon: '🗂️' },
  { href: '/admin/products', label: 'Products', icon: '📦' },
  { href: '/admin/bookings', label: 'Bookings', icon: '📅' },
  { href: '/admin/customers', label: 'Customers', icon: '👤' },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className={styles.sidebarModernFixed}>
      <div className={styles.sidebarHeaderModern}>
        <span className={styles.logoModern}>🧑‍💼</span>
        <span className={styles.logoTextModern}>Admin Panel</span>
      </div>
      <nav>
        <ul className={styles.sidebarNavListModern}>
          {links.map(link => (
            <li key={link.href}>
              <a
                href={link.href}
                className={
                  pathname === link.href ? styles.activeSidebarLinkModern : styles.sidebarLinkModern
                }
              >
                <span className={styles.sidebarIconModern}>{link.icon}</span>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
} 