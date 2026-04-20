"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import styles from "./MobileMenuOverlay.module.css";
import { FaUserShieldIcon, FaUserIcon } from "../../icons/Icons";

const MobileMenuOverlay = ({ 
	mobileMenuOpen, 
	mobileMenuHandler,
	user,
	onLogout,
	onLoginClick,
	getDashboardLink,
	getDashboardName,
	handleIconClick,
	handleProductsClick,
	dekstopNavbarData,
	onDeleteAccount
}) => {
	const [targetElement, setTargetElement] = useState(null);
	const pathname = usePathname();

	useEffect(() => {
		setTargetElement(document.getElementById("mainBody") || document.body);
	}, []);

	useEffect(() => {
		if (mobileMenuOpen) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = 'unset';
		}
		return () => {
			document.body.style.overflow = 'unset';
		};
	}, [mobileMenuOpen]);

	if (!targetElement) return null;

	const handleNavClick = (e, url) => {
		if (url === 'products') {
			handleProductsClick(e, url);
		} else {
			handleIconClick(e, url);
		}
		mobileMenuHandler();
	};

	return createPortal(
		<div
			className={`${styles.overlay} ${
				mobileMenuOpen ? styles.overlayOpen : ""
			}`}
			onClick={mobileMenuHandler}
		>
			<div 
				className={`${styles.mobileMenu} ${mobileMenuOpen ? styles.mobileMenuOpen : ""}`}
				onClick={(e) => e.stopPropagation()}
			>
				{/* Close Button */}
				<button
					className={styles.closeBtn}
					onClick={mobileMenuHandler}
					aria-label="Close menu"
				>
					&times;
				</button>

				{/* User Section - Show if logged in */}
				{user && (
					<div className={styles.userSection}>
						<div className={styles.userInfo}>
							<div className={styles.userAvatar}>
								{user.name ? user.name.charAt(0).toUpperCase() : <FaUserIcon />}
							</div>
							<div className={styles.userDetails}>
								<div className={styles.userName}>{user.name || "User"}</div>
								{user.email && (
									<div className={styles.userEmail}>{user.email}</div>
								)}
							</div>
						</div>
					</div>
				)}

				{/* Navigation Items */}
				<ul className={styles.mobileNavItems}>
					{dekstopNavbarData && dekstopNavbarData.map((data) => (
						<li key={data.id}>
							<button
								onClick={(e) => handleNavClick(e, data.url)}
								className={styles.mobileNavLink}
							>
								{data.name}
							</button>
						</li>
					))}
					
					{/* Dashboard Link - Show if logged in */}
					{user && getDashboardLink() && (
						<li>
							<Link 
								href={getDashboardLink()} 
								className={styles.mobileNavLink}
								onClick={mobileMenuHandler}
							>
								<FaUserShieldIcon />
								<span>{getDashboardName()}</span>
							</Link>
						</li>
					)}
				</ul>

				{/* Auth Section */}
				<div className={styles.authSection}>
					{user ? (
						<div className={styles.authButtonsMobile}>



						</div>
					) : (
						<button
							onClick={() => {
								onLoginClick();
							}}
							className={styles.loginButton}
						>
							Login
						</button>
					)}
				</div>
			</div>
		</div>,
		targetElement
	);
};

export default MobileMenuOverlay;
