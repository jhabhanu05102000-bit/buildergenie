"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
// import { motion } from "framer-motion";
import Navbar from "@/components/shared/navbar/Navbar";
import Footer from "@/components/shared/footer/Footer";
import styles from "./page.module.css";
import { FaShoppingCart, FaStar, FaArrowLeft } from "react-icons/fa";
import { useCart } from "@/context/CartContext";

const CategoryPage = () => {
	const params = useParams();
	const router = useRouter();
	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [sortBy, setSortBy] = useState("featured");
	const [expandedProduct, setExpandedProduct] = useState(null);
	const [quantity, setQuantity] = useState(1);
	const [selectedFilters, setSelectedFilters] = useState({
		priceRange: null,
		rating: null,
		delivery: null,
	});
	const [wishlist, setWishlist] = useState([]);
	const [categoryName, setCategoryName] = useState("");
	const [subcategoryName, setSubcategoryName] = useState("");
	const [notification, setNotification] = useState({
		show: false,
		message: '',
		type: 'info' // 'success', 'error', 'warning', 'info'
	});

	// Show notification function
	const showNotification = (message, type = 'info') => {
		setNotification({
			show: true,
			message,
			type
		});
		// Auto-hide after 4 seconds
		setTimeout(() => {
			setNotification(prev => ({ ...prev, show: false }));
		}, 4000);
	};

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
		const fetchProducts = async () => {
			setLoading(true);
			try {
				const res = await fetch(
					`/api/products?categoryId=${params.categoryId}&subcategoryId=${params.subcategoryId}`
				);
				const data = await res.json();
				setProducts(data.products || []);
				if (data.products && data.products.length > 0) {
					setSubcategoryName(data.products[0].subcategory_name || "");
					setCategoryName(data.products[0].category_name || "");
				} else {
					setSubcategoryName("");
					setCategoryName("");
				}
			} catch (err) {
				setProducts([]);
				setSubcategoryName("");
				setCategoryName("");
			}
			setLoading(false);
		};
		fetchProducts();
	}, [params.categoryId, params.subcategoryId]);

	const handleSort = (value) => {
		setSortBy(value);
		const sortedProducts = [...products];
		switch (value) {
			case "price-low":
				sortedProducts.sort((a, b) => a.price - b.price);
				break;
			case "price-high":
				sortedProducts.sort((a, b) => b.price - a.price);
				break;
			case "rating":
				sortedProducts.sort((a, b) => b.rating - a.rating);
				break;
			default:
				// featured (default order)
				break;
		}
		setProducts(sortedProducts);
	};

	const handleQuantityChange = (value) => {
		setQuantity(Math.max(1, Math.min(10, value)));
	};

	const handleFilterChange = (filterType, value) => {
		setSelectedFilters((prev) => ({
			...prev,
			[filterType]: value,
		}));
	};

	const toggleWishlist = (productId) => {
		setWishlist((prev) =>
			prev.includes(productId)
				? prev.filter((id) => id !== productId)
				: [...prev, productId]
		);
	};

	const { addToCart: addToCartGlobal } = useCart();

	const addToCart = (e, product) => {
		if (e) {
			e.preventDefault();
			e.stopPropagation();
		}
		
		if (!product) return;
		
		// Use the global addToCart from CartContext with category metadata
		addToCartGlobal(product, subcategoryName, categoryName);
		
		// Trigger the success notification
		showNotification(`${product.name} added to cart`, "success");
		console.log("SUCCESS: Added to cart:", product.name);
	};

	const getRelatedProducts = (currentProduct) => {
		const allProducts = Object.values(PRODUCTS).flat();
		return allProducts
			.filter(
				(product) =>
					product.id !== currentProduct.id &&
					(product.category === currentProduct.category ||
						(product.price >= currentProduct.price * 0.7 &&
							product.price <= currentProduct.price * 1.3))
			)
			.slice(0, 4);
	};

	const getDynamicFilters = (products) => {
		// Price Ranges
		const prices = products.map((p) => p.price).sort((a, b) => a - b);
		const min = prices[0] || 0;
		const max = prices[prices.length - 1] || 0;
		const priceRanges = [];
		if (min < 1000)
			priceRanges.push({
				label: "Under ₹1000",
				value: "under-1000",
				min: 0,
				max: 999,
			});
		if (max > 1000 && max < 2000)
			priceRanges.push({
				label: "₹1000 - ₹2000",
				value: "1000-2000",
				min: 1000,
				max: 2000,
			});
		if (max > 2000)
			priceRanges.push({
				label: "Over ₹2000",
				value: "over-2000",
				min: 2001,
				max: max,
			});

		// Ratings
		const ratings = [4, 3];

		// Delivery (example: if product has delivery property)
		const deliveryOptions = [];
		if (
			products.some(
				(p) => p.delivery && p.delivery.toLowerCase().includes("free")
			)
		)
			deliveryOptions.push({ label: "Free Shipping", value: "free" });
		if (
			products.some(
				(p) => p.delivery && p.delivery.toLowerCase().includes("fast")
			)
		)
			deliveryOptions.push({ label: "Fast Delivery", value: "fast" });

		return { priceRanges, ratings, deliveryOptions };
	};

	const filters = getDynamicFilters(products);

	const handleBackClick = (e) => {
		e.preventDefault();
		router.push("/#products");
	};

	if (loading) {
		return (
			<div className={styles.loadingContainer}>
				<div className={styles.loader}></div>
				<p>Loading products...</p>
			</div>
		);
	}

	return (
		<>
			<Navbar />
			<div className={styles.pageWrapper}>
				<div className={styles.pageContainer}>
					<div className={styles.header}>
						{/* Mobile back button */}
						<button
							onClick={handleBackClick}
							className={styles.mobileBackButton}>
							<FaArrowLeft />
							<span className={styles.btnText}>Back</span>
						</button>
						<div className={styles.title}>
							{subcategoryName ||
								params.subcategoryId
									.split("-")
									.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
									.join(" ")}
						</div>
						<p className={styles.breadcrumb}>
							{/* Desktop back button */}
							<button
								onClick={handleBackClick}
								className={styles.desktopBackButton}>
								<FaArrowLeft />
								<span className={styles.btnText}>Back</span>
							</button>
							{categoryName ||
								params.categoryId
									.split("-")
									.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
									.join(" ")}{" "}
							/{" "}
							{subcategoryName ||
								params.subcategoryId
									.split("-")
									.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
									.join(" ")}
						</p>
					</div>

					<div className={styles.mainContent}>
						{/* <div className={styles.filtersSidebar}>
              <div className={styles.filterSection}>
                <h3>Price Range</h3>
                <div className={styles.filterOptions}>
                  {filters.priceRanges.map((range) => (
                    <label key={range.value}>
                      <input
                        type="radio"
                        name="priceRange"
                        onChange={() =>
                          handleFilterChange("priceRange", range.value)
                        }
                      />
                      {range.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.filterSection}>
                <h3>Customer Rating</h3>
                <div className={styles.filterOptions}>
                  {filters.ratings.map((rating) => (
                    <label key={rating}>
                      <input
                        type="radio"
                        name="rating"
                        onChange={() =>
                          handleFilterChange("rating", rating.toString())
                        }
                      />
                      {rating}★ & Up
                    </label>
                  ))}
                </div>
              </div>

              {filters.deliveryOptions.length > 0 && (
                <div className={styles.filterSection}>
                  <h3>Delivery Options</h3>
                  <div className={styles.filterOptions}>
                    {filters.deliveryOptions.map((option) => (
                      <label key={option.value}>
                        <input
                          type="checkbox"
                          onChange={() =>
                            handleFilterChange("delivery", option.value)
                          }
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div> */}

						<div className={styles.productsSection}>
							<div className={styles.productsHeader}>
								<div className={styles.resultsCount}>
									{products.length} products found
								</div>
								<select
									value={sortBy}
									onChange={(e) => handleSort(e.target.value)}
									className={styles.sortSelect}>
									<option value="featured">Featured</option>
									<option value="price-low">Price: Low to High</option>
									<option value="price-high">Price: High to Low</option>
									<option value="rating">Top Rated</option>
								</select>
							</div>

							{products.length === 0 ? (
								<div className={styles.noProducts}>
									<h2>No products found</h2>
									<p>
										We&apos;re currently updating our collection. Please check
										back later.
									</p>
								</div>
							) : (
								<div className={styles.productsGrid}>
									{products.map((product, index) => {
										const imageSrc =
											product.imageUrl || product.image_url || "";
										const hasDiscount =
											product.discount && Number(product.discount) > 0;
										const originalPrice = parseFloat(product.price) || 0;
										const discount = hasDiscount ? Number(product.discount) : 0;
										const finalPrice = hasDiscount
											? (
													originalPrice -
													(originalPrice * discount) / 100
											  ).toFixed(2)
											: originalPrice.toFixed(2);
										return (
											<div key={product.id} className={styles.productCard}>
												<div className={styles.productInfoLeft}>
													<h3 className={styles.productName}>{product.name}</h3>
													
													<div className={styles.productRating}>
														<FaStar className={styles.starIcon} />
														<span className={styles.ratingValue}>
															{(product.rating || (4.5 + (parseInt(product.id.slice(0, 8), 16) % 5) / 10)).toFixed(1)}
														</span>
														<span className={styles.reviewCount}>
															({(product.reviewCount || (100 + (parseInt(product.id.slice(0, 8), 16) % 900)))} reviews)
														</span>
													</div>

													<div className={styles.priceSection}>
														{(product.buildingMaterial || product.labourCost) ? (
															<div className={styles.designPriceRow}>
																<div className={styles.designPriceContainer}>
																	{product.discount && parseFloat(product.discount) > 0 ? (
																		<>
																			<span className={styles.designPriceDiscounted}>₹{calculateDiscountedDesignPrice(product)}</span>
																			<span className={styles.designPriceMRP}>₹{calculateDesignMRP(product)}</span>
																		</>
																	) : (
																		<span className={styles.designPriceDiscounted}>₹{calculateDesignMRP(product)}</span>
																	)}
																</div>
															</div>
														) : (
															<div className={styles.standardPriceRow}>
																<span className={styles.finalPrice}>₹{finalPrice}</span>
																{hasDiscount && (
																	<span className={styles.originalPrice}>₹{originalPrice.toFixed(2)}</span>
																)}
															</div>
														)}
													</div>

													<div className={styles.productDivider}></div>

													<ul className={styles.productBulletPoints}>
														{product.description.split('.').filter(s => s.trim().length > 0).slice(0, 3).map((point, i) => (
															<li key={i}>{point.trim()}</li>
														))}
													</ul>

													<Link href={`/product/${product.slug}`} legacyBehavior>
														<a className={styles.viewDetailsLink}>View details</a>
													</Link>
												</div>

												<div className={styles.productImageRight}>
													<div className={styles.imageContainer}>
														<Image
															src={imageSrc}
															alt={product.name}
															width={120}
															height={120}
															className={styles.image}
														/>
														<button
															onClick={(e) => addToCart(e, product)}
															className={styles.addBtnOverlay}
															aria-label={`Add ${product.name} to cart`}>
															Add
														</button>
													</div>
												</div>
											</div>
										);
									})}
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
			{/* Notification Toast */}
			{notification.show && (
				<div 
					style={{
						position: 'fixed',
						top: '20px',
						right: '20px',
						zIndex: 9999,
						backgroundColor: notification.type === 'success' ? '#10b981' : '#3b82f6',
						color: 'white',
						padding: '12px 24px',
						borderRadius: '8px',
						boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
						fontWeight: '600',
						animation: 'slideIn 0.3s ease-out'
					}}
				>
					{notification.message}
				</div>
			)}
			<Footer />
			<style jsx>{`
				@keyframes slideIn {
					from { transform: translateX(100%); opacity: 0; }
					to { transform: translateX(0); opacity: 1; }
				}
			`}</style>
		</>
	);
};

export default CategoryPage;
