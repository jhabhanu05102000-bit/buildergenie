"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";

// Styles
import styles from "./Navbar.module.css";

// Custom Hooks
import useMediaQuery from "@/hooks/useMediaQuery";

// Components
import { useContext } from "react";
import { BuilderGenieContext } from "@/context/context";
import LocationInput from "../locationInput/LocationInput";
import AuthPopup from "../../auth/AuthPopup";
import MobileMenuOverlay from "./mobileMenuOverlay/MobileMenuOverlay";
import { useCart } from "@/context/CartContext";

// Icons
import {
	FaShoppingCartIcon,
	FaUserIcon,
	MdAddHomeWorkIcon,
	AiFillProductIcon,
	FaUserShieldIcon,
} from "../icons/Icons";
import { HiMenu } from "react-icons/hi";
import { IoClose } from "react-icons/io5";

const Navbar = () => {
	const isDesktop = useMediaQuery("(min-width: 1024px)");
	const globalContext = useContext(BuilderGenieContext);
	const { data } = globalContext;
	const { navbarData } = data;
	const { dekstopNavbarData } = navbarData;
	const [showAuthPopup, setShowAuthPopup] = useState(false);
	const [user, setUser] = useState(null);
	const [showProfileDropdown, setShowProfileDropdown] = useState(false);
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const router = useRouter();
	const pathname = usePathname();
	const dropdownRef = useRef(null);
	const { cart } = useCart();
	const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

	useEffect(() => {
		// Load user from localStorage on mount
		const storedUser = localStorage.getItem("user");
		if (storedUser) {
			try {
				setUser(JSON.parse(storedUser));
			} catch (error) {
				console.error("Error parsing user data:", error);
			}
		}
	}, []);

	// Listen for storage changes (logout from another tab)
	useEffect(() => {
		const handleStorageChange = () => {
			const storedUser = localStorage.getItem("user");
			if (storedUser) {
				try {
					setUser(JSON.parse(storedUser));
				} catch (error) {
					setUser(null);
				}
			} else {
				setUser(null);
			}
		};

		window.addEventListener("storage", handleStorageChange);
		return () => window.removeEventListener("storage", handleStorageChange);
	}, []);

	const handleIconClick = (e, url) => {
		e.stopPropagation();
		if (pathname === '/') {
			const section = document.getElementById(url);
			if (section) {
				section.scrollIntoView({ behavior: "smooth", block: "start" });
			}
		} else {
			router.push(`/#${url}`);
		}
		setMobileMenuOpen(false);
	};

	const handleLogoClick = (e) => {
		e.preventDefault();
		if (pathname === '/') {
			window.scrollTo({ top: 0, behavior: 'smooth' });
		} else {
			router.push('/');
		}
		setMobileMenuOpen(false);
	};

	const handleProductsClick = (e, url) => {
		e.stopPropagation();
		if (pathname === '/') {
			const section = document.getElementById(url);
			if (section) {
				section.scrollIntoView({ behavior: "smooth", block: "start" });
			}
		} else {
			router.push(`/#${url}`);
		}
		setMobileMenuOpen(false);
	};

	const handleLogout = () => {
		localStorage.removeItem("user");
		setUser(null);
		setShowProfileDropdown(false);
		setMobileMenuOpen(false);
		router.push('/');
	};

	const handleDeleteAccount = async () => {
		if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
			try {
				const response = await fetch(`/api/users?id=${user.id}`, {
					method: 'DELETE',
				});
				if (response.ok) {
					handleLogout();
				} else {
					alert("Failed to delete account. Please try again.");
				}
			} catch (error) {
				console.error("Error deleting account:", error);
				alert("An error occurred. Please try again.");
			}
		}
	};

	// Close dropdown when clicking outside
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setShowProfileDropdown(false);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);
		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, []);

	// Close mobile menu when clicking outside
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

	const handleLoginSuccess = (userData) => {
		setUser(userData);
		localStorage.setItem("user", JSON.stringify(userData));
		setShowAuthPopup(false);
		setMobileMenuOpen(false);
	};

	const toggleMobileMenu = () => {
		setMobileMenuOpen(!mobileMenuOpen);
	};

	const getDashboardLink = () => {
		if (!user) return null;

		switch (user.userType) {
			case "CUSTOMER":
				return "/dashboard";
			case "CONSULTANT":
				return "/manager-dashboard";
			case "CONTRACTOR":
				return "/contractor-dashboard";
			case "ADMIN":
			case "VENDOR":
				return "/admin";
			default:
				return "/dashboard";
		}
	};

	const getDashboardName = () => {
		if (!user) return "Dashboard";

		switch (user.userType) {
			case "CUSTOMER":
				return "Dashboard";
			case "CONSULTANT":
				return "Manager Dashboard";
			case "CONTRACTOR":
				return "Contractor Dashboard";
			case "ADMIN":
			case "VENDOR":
				return "Admin Portal";
			default:
				return "Dashboard";
		}
	};

	return (
		<>
			<nav className={styles.navbarWrapper}>
				{isDesktop ? (
					// Desktop Navbar
					<div className={styles.desktopNavbarWrapper}>
						<div className={styles.desktopNavbarContainer}>
							{/* Left Section: Logo + Menu Items */}
							<div className={styles.desktopLeft}>
								<div onClick={handleLogoClick} className={styles.logoContainer}>
									<Image
										src="/images/navbar/logo.png"
										width={100}
										height={35}
										alt="Builder Genie"
										priority
										quality={100}
										className={styles.logo}
									/>
								</div>

								<div className={styles.desktopNavItems}>
									{dekstopNavbarData.map((data) => (
										<div
											key={data.id}
											onClick={(e) => data.url === 'products' ? handleProductsClick(e, data.url) : handleIconClick(e, data.url)}
											className={styles.desktopNavItem}
										>
											<span className={styles.desktopNavName}>{data.name}</span>
										</div>
									))}
								</div>
							</div>

							{/* Right Section: Location, Cart, User */}
							<div className={styles.desktopRight}>
								<LocationInput />

								<Link href="/cart" className={styles.cartLink}>
									<div className={styles.iconButton}>
										<FaShoppingCartIcon />
										{cartItemsCount > 0 && <span className={styles.cartBadge}>{cartItemsCount}</span>}
									</div>
								</Link>

								<div className={styles.authSection} ref={dropdownRef}>
									{user ? (
										<div className={styles.userMenuContainer}>
											<button
												className={styles.userButton}
												onClick={() => setShowProfileDropdown(!showProfileDropdown)}
												aria-label="User menu"
											>
												<div className={styles.userAvatar}>
													{user.name ? user.name.charAt(0).toUpperCase() : <FaUserIcon />}
												</div>
											</button>

											{showProfileDropdown && (
												<div className={styles.profileDropdown}>
													<div className={styles.dropdownHeader}>
														<div className={styles.dropdownUserInfo}>
															<div className={styles.dropdownAvatar}>
																{user.name ? user.name.charAt(0).toUpperCase() : <FaUserIcon />}
															</div>
															<div className={styles.dropdownUserDetails}>
																<div className={styles.dropdownUserName}>{user.name || "User"}</div>
																{user.email && (
																	<div className={styles.dropdownUserEmail}>{user.email}</div>
																)}
															</div>
														</div>
													</div>
													<div className={styles.dropdownDivider}></div>


													<Link
														href={getDashboardLink()}
														className={styles.dropdownItem}
														onClick={() => setShowProfileDropdown(false)}
													>
														<FaUserShieldIcon />
														<span>{getDashboardName()}</span>
													</Link>


												</div>
											)}
										</div>
									) : (
										<button
											className={styles.accountButton}
											onClick={() => setShowAuthPopup(true)}
										>
											Login/SignUp
										</button>
									)}
								</div>
							</div>
						</div>
					</div>
				) : (
					// Mobile Navbar
					<div className={styles.mobileNavbarWrapper}>
						<div className={styles.mobileNavbarContainer}>
							{/* Logo - Left */}
							<div onClick={handleLogoClick} className={styles.mobileLogoContainer}>
								<Image
									src="/images/navbar/logo.png"
									width={100}
									height={35}
									alt="Builder Genie"
									priority
									quality={100}
									className={styles.mobileLogo}
								/>
							</div>

							{/* Right Icons: Hamburger */}
							<div className={styles.mobileRightIcons}>
								{/* Hamburger Menu Button */}
								<button
									className={styles.hamburgerButton}
									onClick={toggleMobileMenu}
									aria-label="Toggle menu"
								>
									{mobileMenuOpen ? (
										<IoClose className={styles.hamburgerIcon} />
									) : (
										<HiMenu className={styles.hamburgerIcon} />
									)}
								</button>
							</div>
						</div>
					</div>
				)}

				{/* Auth Popup */}
				{showAuthPopup && (
					<AuthPopup
						onClose={() => setShowAuthPopup(false)}
						onLoginSuccess={handleLoginSuccess}
					/>
				)}
			</nav>

			{/* Mobile Menu Overlay */}
			<MobileMenuOverlay
				mobileMenuOpen={mobileMenuOpen}
				mobileMenuHandler={toggleMobileMenu}
				user={user}
				onLogout={handleLogout}
				onLoginClick={() => {
					setShowAuthPopup(true);
					setMobileMenuOpen(false);
				}}
				getDashboardLink={getDashboardLink}
				getDashboardName={getDashboardName}
				handleIconClick={handleIconClick}
				handleProductsClick={handleProductsClick}
				dekstopNavbarData={dekstopNavbarData}
				onDeleteAccount={handleDeleteAccount}
			/>
		</>
	);
};

export default Navbar;
