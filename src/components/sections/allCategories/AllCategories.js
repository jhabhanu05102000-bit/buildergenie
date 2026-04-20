"use client";

import React, { useState, useEffect, useContext } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./AllCategories.module.css";
import { FaArrowRight, FaSearch, FaShoppingCart, FaChevronDown, FaStar, FaHeart, FaRegHeart } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { BuilderGenieContext } from "@/context/context";
import useMediaQuery from "@/hooks/useMediaQuery";

const ProductCard = ({ product, subcategory, selectedCategory, calculateDiscountedDesignPrice, calculateDesignMRP }) => {
	const [currentImageIndex, setCurrentImageIndex] = useState(0);
	const [isFavourite, setIsFavourite] = useState(false);

	// Carousel images - use product image + some fallbacks for effect
	const images = [
		product.imageUrl,
		"/images/products/product1.webp",
		"/images/products/product2.webp",
		"/images/products/product3.webp"
	].filter(Boolean);

	useEffect(() => {
		if (images.length <= 1) return;

		const interval = setInterval(() => {
			setCurrentImageIndex((prev) => (prev + 1) % images.length);
		}, 2500); // 2.5 seconds

		return () => clearInterval(interval);
	}, [images.length]);

	return (
		<div className={styles.productCard}>
			<div className={styles.productImageWrapper}>
				{images.map((img, idx) => (
					<Image
						key={idx}
						src={img}
						alt={product.name}
						fill
						className={`${styles.carouselSlide} ${idx === currentImageIndex ? styles.carouselSlideActive : ""}`}
						style={{ objectFit: "cover" }}
						priority={idx === 0}
					/>
				))}
				
				<button 
					className={`${styles.favouriteButton} ${isFavourite ? styles.favouriteButtonActive : ""}`}
					onClick={(e) => {
						e.preventDefault();
						e.stopPropagation();
						setIsFavourite(!isFavourite);
					}}
				>
					{isFavourite ? <FaHeart /> : <FaRegHeart />}
				</button>

				{product.discount && parseFloat(product.discount) > 0 && (
					<div className={styles.discountBadge}>{product.discount}% OFF</div>
				)}
			</div>
			
			<div className={styles.productInfo}>
				<p className={styles.productSubtitle}>
					{subcategory.name || selectedCategory.name}
				</p>
				<h3 className={styles.productTitle}>{product.name}</h3>
				
				<div className={styles.productPrice}>
					{(product.buildingMaterial || product.labourCost) ? (
						<>
							{product.discount && parseFloat(product.discount) > 0 ? (
								<>
									<span className={styles.currentPrice}>
										₹{Math.round(parseFloat(calculateDiscountedDesignPrice(product)))}
									</span>
									<span className={styles.originalPrice}>
										₹{Math.round(parseFloat(calculateDesignMRP(product)))}
									</span>
								</>
							) : (
								<span className={styles.currentPrice}>
									₹{Math.round(parseFloat(calculateDesignMRP(product)))}
								</span>
							)}
						</>
					) : product.price ? (
						<>
							<span className={styles.currentPrice}>₹{product.price}</span>
							{product.discount && parseFloat(product.discount) > 0 && (
								<span className={styles.originalPrice}>
									₹{Math.round(parseFloat(product.price) / (1 - parseFloat(product.discount) / 100))}
								</span>
							)}
						</>
					) : null}
				</div>
				
				<Link
					href={`/category/${selectedCategory.slug || selectedCategory.id}/${subcategory.slug || subcategory.id}`}
					className={styles.viewDetailsButton}
				>
					View Details
				</Link>
			</div>
		</div>
	);
};

const AllCategories = () => {
	const { data } = useContext(BuilderGenieContext);
	const projectDetails = data?.projectDetails;
	const [categories, setCategories] = useState([]);
	const [selectedCategory, setSelectedCategory] = useState(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [filteredCategories, setFilteredCategories] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [loadingSubcategories, setLoadingSubcategories] = useState(false);
	const [loadingProducts, setLoadingProducts] = useState(false);
	const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);
	const isDesktop = useMediaQuery("(min-width: 1024px)");
	const router = useRouter();
	const { addToCart } = useCart();
	const [addedProductId, setAddedProductId] = useState(null);

	// Function to calculate MRP (design price without discount)
	const calculateDesignMRP = (product) => {
		// Parse all values as floats, defaulting to 0
		const labour_cost = parseFloat(product.labourCost) || 0;
		const building_material = parseFloat(product.buildingMaterial) || 0;
		const profit_margin_percent = parseFloat(product.profitMargin) || 0;
		const shipping_cost = parseFloat(product.shippingCost) || 0;

		// Subtotal without discount
		const subtotal = labour_cost + building_material;

		// Shipping cost: percentage of subtotal
		const shipping = subtotal * (shipping_cost / 100);

		// Profit margin: percentage of subtotal
		const profit = subtotal * (profit_margin_percent / 100);

		// MRP (without discount)
		const mrp = subtotal + shipping + profit;
		return mrp.toFixed(2);
	};

	// Function to calculate discounted design price
	const calculateDiscountedDesignPrice = (product) => {
		// Parse all values as floats, defaulting to 0
		const labour_cost = parseFloat(product.labourCost) || 0;
		const building_material = parseFloat(product.buildingMaterial) || 0;
		const profit_margin_percent = parseFloat(product.profitMargin) || 0;
		const discount_percent = parseFloat(product.discount) || 0;
		const shipping_cost = parseFloat(product.shippingCost) || 0;

		// Subtotal without discount
		const subtotal = labour_cost + building_material;

		// Shipping cost: percentage of subtotal
		const shipping = subtotal * (shipping_cost / 100);

		// Profit margin: percentage of subtotal
		const profit = subtotal * (profit_margin_percent / 100);

		// Apply discount to the total
		const total_without_discount = subtotal + shipping + profit;
		const discounted_price = total_without_discount * (1 - discount_percent / 100);

		return discounted_price.toFixed(2);
	};

	useEffect(() => {
		const fetchCategories = async () => {
			setLoading(true);
			setError(null);
			try {
				const response = await fetch("/api/categories/full");
				if (!response.ok) throw new Error("Failed to fetch categories");
				const data = await response.json();
				console.log("Fetched categories with subcategories:", data.categories);
				setCategories(data.categories || []);
				setFilteredCategories(data.categories || []);
				if (data.categories && data.categories.length > 0) {
					setSelectedCategory(data.categories[0]);
				}
			} catch (err) {
				console.error("Error fetching categories:", err);
				setError(err.message);
			} finally {
				setLoading(false);
			}
		};
		fetchCategories();
	}, []);

	useEffect(() => {
		const filtered = categories.filter((category) => {
			const searchLower = searchQuery.toLowerCase();
			const nameMatch = category.name.toLowerCase().includes(searchLower);
			const descriptionMatch = category.description
				? category.description.toLowerCase().includes(searchLower)
				: false;
			return nameMatch || descriptionMatch;
		});
		setFilteredCategories(filtered);
	}, [searchQuery, categories]);

	const handleCategorySelect = async (category) => {
		// Directly proceed with selection to show subcategories instead of popup
		proceedWithSelection(category);
	};

	const proceedWithSelection = async (category) => {
		setSelectedCategory(category);
		setLoadingSubcategories(true);
		try {
			// If the category doesn't have subcategories loaded yet
			if (!category.subcategories || category.subcategories.length === 0) {
				const response = await fetch(`/api/categories/${category.id}`);
				if (!response.ok) throw new Error("Failed to fetch subcategories");
				const data = await response.json();
				setSelectedCategory(data.category);
			}
		} catch (err) {
			console.error("Error fetching subcategories:", err);
			setError("Failed to load subcategories");
		} finally {
			setLoadingSubcategories(false);
		}
	};

	// Helper to gather all products from all subcategories
	const getAllProducts = (category) => {
		if (!category || !category.subcategories) return [];
		return category.subcategories.flatMap((subcat) => subcat.products || []);
	};

	if (loading) {
		return (
			<section className={styles.categoriesWrapper}>
				<div className={styles.categoriesContainer}>
					<div className={styles.loading}>Loading categories...</div>
				</div>
			</section>
		);
	}

	if (error) {
		return (
			<section className={styles.categoriesWrapper}>
				<div className={styles.categoriesContainer}>
					<div className={styles.error}>{error}</div>
				</div>
			</section>
		);
	}

	return (
		<section id="products" className={styles.categoriesWrapper}>
			<div className={styles.categoriesContainer}>
				<div className={styles.sectionHeader}>
					<div className={styles.headerText}>
						<h2 className={styles.sectionTitle}>Explore Our Categories</h2>
						<p className={styles.sectionDescription}>
							Browse our wide range of interior solutions
						</p>
					</div>
					<div className={styles.searchBar}>
						<FaSearch className={styles.searchIcon} />
						<input
							type="text"
							placeholder={isDesktop ? "Search Categories" : "Search products..."}
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className={styles.searchInput}
						/>
					</div>
				</div>
				<div className={styles.categoriesContent}>
					<div className={styles.categoryDropdown}>
						<button
							className={styles.dropdownButton}
							onClick={() => setIsMobileDropdownOpen(!isMobileDropdownOpen)}
						>
							{selectedCategory?.imageUrl ? (
								<img
									src={selectedCategory.imageUrl}
									alt={selectedCategory.name}
									className={styles.dropdownIcon}
								/>
							) : (
								<span className={styles.dropdownIconPlaceholder}>
									{selectedCategory?.name?.[0] || "C"}
								</span>
							)}
							<span className={styles.dropdownText}>
								{selectedCategory?.name || "Select Category"}
							</span>
							<FaChevronDown className={`${styles.dropdownChevron} ${isMobileDropdownOpen ? styles.chevronOpen : ""}`} />
						</button>
						{isMobileDropdownOpen && (
							<div className={styles.dropdownMenu}>
								{filteredCategories.map((category) => (
									<button
										key={category.id}
										className={`${styles.dropdownItem} ${selectedCategory?.id === category.id ? styles.dropdownItemActive : ""
											}`}
										onClick={() => {
											handleCategorySelect(category);
											setIsMobileDropdownOpen(false);
										}}
									>
										{category.imageUrl ? (
											<img
												src={category.imageUrl}
												alt={category.name}
												className={styles.dropdownItemIcon}
											/>
										) : (
											<span className={styles.dropdownItemIconPlaceholder}>
												{category.name[0]}
											</span>
										)}
										<span>{category.name}</span>
									</button>
								))}
							</div>
						)}
					</div>

					<div className={styles.categoryNav}>
						<div className={styles.sidebarHeader}>
							<h3>Categories</h3>
						</div>
						<div className={styles.sidebarItems}>
							{filteredCategories.map((category) => (
								<div
									key={category.id}
									className={`${styles.categoryItem} ${selectedCategory?.id === category.id
										? styles.activeCategory
										: ""
										}`}
									onClick={() => handleCategorySelect(category)}
								>
									{category.imageUrl ? (
										<img
											src={category.imageUrl}
											alt={category.name}
											className={styles.categoryMenuImage}
										/>
									) : (
										<span className={styles.categoryMenuFallback}>{category.name[0]}</span>
									)}
									<div className={styles.categoryInfo}>
										<span className={styles.categoryName}>{category.name}</span>
									</div>
									<FaArrowRight className={styles.arrowIcon} />
								</div>
							))}
						</div>
					</div>
					<div className={styles.categoryDetails}>
						{selectedCategory && (
							<div className={styles.selectedCategory}>
								<div className={styles.categoryHeader}>
									<h3>{selectedCategory.name}</h3>
									{/* <p>{selectedCategory.description}</p> */}
								</div>
								{loadingSubcategories ? (
									<div className={styles.loading}>Loading subcategories...</div>
								) : selectedCategory.subcategories &&
									selectedCategory.subcategories.length > 0 ? (
									<>
										{addedProductId && (() => {
											// Find the product name for the added product
											const addedProduct = selectedCategory.subcategories
												.flatMap(subcat => subcat.products || [])
												.find(p => p.id === addedProductId);
											return addedProduct ? (
												<div className={styles.addedMsg} style={{ marginBottom: '1rem', textAlign: 'center' }}>
													{addedProduct.name} added to cart!
												</div>
											) : null;
										})()}
										<div className={styles.subcategoriesGrid}>
											{selectedCategory.subcategories.map((subcategory) =>
												(subcategory.products || []).map((product) => (
													<ProductCard
														key={product.id}
														product={product}
														subcategory={subcategory}
														selectedCategory={selectedCategory}
														calculateDiscountedDesignPrice={calculateDiscountedDesignPrice}
														calculateDesignMRP={calculateDesignMRP}
													/>
												))
											)}
										</div>
									</>
								) : (
									<div className={styles.noSubcategoriesText}>
										No subcategories available for this category.
									</div>
								)}
							</div>
						)}
					</div>
				</div>
			</div>
		</section>
	);
};

export default AllCategories;
