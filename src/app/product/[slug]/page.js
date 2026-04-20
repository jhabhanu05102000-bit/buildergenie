"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/shared/navbar/Navbar";
import Footer from "@/components/shared/footer/Footer";
import styles from "./page.module.css";
import { FaShoppingCart, FaStar, FaArrowLeft, FaHeart } from "react-icons/fa";
import { useCart } from "@/context/CartContext";

const ProductDetailPage = () => {
	const params = useParams();
	const router = useRouter();
	const [product, setProduct] = useState(null);
	const [loading, setLoading] = useState(true);
	const [quantity, setQuantity] = useState(1);
	const [selectedImage, setSelectedImage] = useState(0);
	const [isInWishlist, setIsInWishlist] = useState(false);
	const { addToCart: addToCartGlobal } = useCart();
	const [notification, setNotification] = useState({
		show: false,
		message: '',
		type: 'success'
	});

	const showNotification = (message, type = 'success') => {
		setNotification({ show: true, message, type });
		setTimeout(() => setNotification(prev => ({ ...prev, show: false })), 4000);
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
		const fetchProduct = async () => {
			setLoading(true);
			try {
				const res = await fetch(`/api/products?slug=${params.slug}`);
				const data = await res.json();
				if (data.products && data.products.length > 0) {
					setProduct(data.products[0]);
				} else {
					// Product not found, redirect to 404 or home
					router.push('/');
				}
			} catch (err) {
				console.error('Error fetching product:', err);
				router.push('/');
			}
			setLoading(false);
		};
		fetchProduct();
	}, [params.slug, router]);

	const handleQuantityChange = (value) => {
		setQuantity(Math.max(1, Math.min(10, value)));
	};

	const toggleWishlist = () => {
		setIsInWishlist(!isInWishlist);
	};

	const addToCart = () => {
		if (!product) return;
		
		addToCartGlobal(
			product, 
			product.subcategory?.name || product.subcategory_name, 
			product.category?.name || product.category_name,
			quantity
		);
		
		showNotification(`${product.name} added to cart!`, "success");
		console.log("SUCCESS: Added to cart:", product.name, "Qty:", quantity);
	};

	const handleBackClick = (e) => {
		e.preventDefault();
		router.back();
	};

	if (loading) {
		return (
			<div className={styles.loadingContainer}>
				<div className={styles.loader}></div>
				<p>Loading product...</p>
			</div>
		);
	}

	if (!product) {
		return (
			<div className={styles.errorContainer}>
				<h2>Product not found</h2>
				<p>The product you're looking for doesn't exist.</p>
				<button onClick={handleBackClick} className={styles.backButton}>
					<FaArrowLeft />
					Go Back
				</button>
			</div>
		);
	}

	const hasDiscount = product.discount && Number(product.discount) > 0;
	const imageSrc = product.imageUrl || product.image_url || "/images/placeholder.png";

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
							{product.name}
						</div>
						<p className={styles.breadcrumb}>
							{/* Desktop back button */}
							<button
								onClick={handleBackClick}
								className={styles.desktopBackButton}>
								<FaArrowLeft />
								<span className={styles.btnText}>Back</span>
							</button>
							{product.category?.name || "Category"} / {product.subcategory?.name || "Subcategory"} / {product.name}
						</p>
					</div>

					<div className={styles.mainContent}>
						<div className={styles.productDetail}>
							<div className={styles.productImages}>
								<div className={styles.mainImage}>
									<Image
										src={imageSrc}
										alt={product.name}
										width={500}
										height={400}
										className={styles.image}
									/>
									{hasDiscount && (
										<span className={styles.discountBadge}>
											{product.discount}% OFF
										</span>
									)}
								</div>
							</div>

							<div className={styles.productInfo}>
								<div className={styles.productHeader}>
									<h1 className={styles.productName}>{product.name}</h1>
									<button
										onClick={toggleWishlist}
										className={`${styles.wishlistButton} ${isInWishlist ? styles.active : ''}`}>
										<FaHeart />
									</button>
								</div>

								<p className={styles.productDescription}>
									{product.description}
								</p>

								<div className={styles.priceSection}>
									{(product.buildingMaterial || product.labourCost) ? (
										<div className={styles.designPriceRow}>
											<span className={styles.designPriceLabel}>MRP:</span>
											<div className={styles.designPriceContainer}>
												{product.discount && parseFloat(product.discount) > 0 ? (
													<>
														<span className={styles.designPriceMRP}>₹{calculateDesignMRP(product)}</span>
														<span className={styles.designPriceDiscounted}>₹{calculateDiscountedDesignPrice(product)}</span>
													</>
												) : (
													<span className={styles.designPriceDiscounted}>₹{calculateDesignMRP(product)}</span>
												)}
											</div>
										</div>
									) : (
										<div className={styles.priceRow}>
											{hasDiscount && (
												<span className={styles.originalPrice}>
													MRP: ₹{parseFloat(product.price).toFixed(2)}
												</span>
											)}
											<span className={styles.finalPrice}>
												₹{hasDiscount ? (parseFloat(product.price) * (1 - product.discount / 100)).toFixed(2) : parseFloat(product.price).toFixed(2)}
											</span>
											<span className={styles.priceType}>
												{(product.priceType || product.price_type)
													?.split("_")
													.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
													.join(" ")}
											</span>
										</div>
									)}
								</div>


								<div className={styles.quantitySection}>
									<label className={styles.quantityLabel}>Quantity:</label>
									<div className={styles.quantityControls}>
										<button
											onClick={() => handleQuantityChange(quantity - 1)}
											className={styles.quantityButton}
											disabled={quantity <= 1}>
											-
										</button>
										<span className={styles.quantityValue}>{quantity}</span>
										<button
											onClick={() => handleQuantityChange(quantity + 1)}
											className={styles.quantityButton}
											disabled={quantity >= 10}>
											+
										</button>
									</div>
								</div>

								<div className={styles.actionButtons}>
									<button
										onClick={addToCart}
										className={styles.addToCartButton}>
										<FaShoppingCart />
										Add to Cart
									</button>
									<button
										onClick={() => router.push('/estimate')}
										className={styles.getEstimateButton}>
										Get Estimate
									</button>
								</div>
							</div>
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

export default ProductDetailPage;
