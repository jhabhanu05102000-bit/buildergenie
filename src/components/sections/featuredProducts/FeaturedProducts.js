"use client";

import { useState, useEffect } from "react";
import styles from "./FeaturedProducts.module.css";
import Image from "next/image";
import { FaStar } from "react-icons/fa";

const FeaturedProducts = () => {
	const [featuredProducts, setFeaturedProducts] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [visibleCount, setVisibleCount] = useState(4); // ✅ NEW

	useEffect(() => {
		fetchFeaturedProducts();
	}, []);

	const fetchFeaturedProducts = async () => {
		try {
			const response = await fetch("/api/featured-products");
			const data = await response.json();
			if (data.success && data.featuredProducts) {
				setFeaturedProducts(data.featuredProducts);
			}
		} catch (error) {
			console.error("Error fetching featured products:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const getPriceDisplay = (product) => {
		if (!product) return { current: "N/A", original: null };

		const price = parseFloat(product.price) || 0;
		const discount = parseFloat(product.discount) || 0;
		const buildingMaterial = parseFloat(product.buildingMaterial) || 0;
		const labourCost = parseFloat(product.labourCost) || 0;
		const profitMargin = parseFloat(product.profitMargin) || 0;
		const shippingCost = parseFloat(product.shippingCost) || 0;

		if (buildingMaterial || labourCost) {
			const subtotal = buildingMaterial + labourCost;
			const shipping = subtotal * (shippingCost / 100);
			const profit = subtotal * (profitMargin / 100);
			const mrp = subtotal + shipping + profit;
			const discountedPrice = discount > 0 ? mrp * (1 - discount / 100) : mrp;

			return {
				current: `INR ${Math.round(discountedPrice)}`,
				original: discount > 0 ? `INR ${Math.round(mrp)}` : null,
			};
		}

		const finalPrice = discount > 0 ? price * (1 - discount / 100) : price;
		const originalPrice = discount > 0 ? price : null;

		return {
			current: `INR ${Math.round(finalPrice)}`,
			original: originalPrice ? `INR ${Math.round(originalPrice)}` : null,
		};
	};

	if (isLoading) {
		return (
			<section className={styles.featuredSection}>
				<div className={styles.loading}>Loading featured products...</div>
			</section>
		);
	}

	if (featuredProducts.length === 0) return null;

	return (
		<section className={styles.featuredSection}>
			<div className={styles.header}>
				<div className={styles.exclusiveBadge}>
					<FaStar className={styles.starIcon} />
					<span>EXCLUSIVE COLLECTION</span>
				</div>
				<h2 className={styles.title}>Featured Product</h2>
				<p className={styles.description}>
					From concept to completion, we transform your space with meticulous attention to detail
				</p>
			</div>

			<div className={styles.gridContainer}>
				{featuredProducts
					.slice(0, visibleCount) // ✅ IMPORTANT
					.map((featuredProduct) => {
						const product = featuredProduct.product;
						if (!product) return null;

						const prices = getPriceDisplay(product);

						return (
							<div key={featuredProduct.id} className={styles.productCard}>
								<div className={styles.imageContainer}>
									{product.imageUrl ? (
										<Image
											src={product.imageUrl}
											alt={product.name}
											width={425}
											height={400}
											className={styles.productImage}
										/>
									) : (
										<div className={styles.imagePlaceholder}>No Image</div>
									)}
									{featuredProduct.isPremium && (
										<div className={styles.premiumBadge}>Premium</div>
									)}
								</div>

								<div className={styles.productInfo}>
									<h3 className={styles.productTitle}>{product.name}</h3>
									<p className={styles.productCollection}>
										{featuredProduct.collection || "DESIGNER COLLECTION"}
									</p>
									<div className={styles.priceContainer}>
										<span className={styles.currentPrice}>{prices.current}</span>
										{prices.original && (
											<span className={styles.originalPrice}>
												{prices.original}
											</span>
										)}
									</div>
								</div>
							</div>
						);
					})}
			</div>

			{/* ✅ VIEW MORE BUTTON (NO CSS CHANGE) */}
			{visibleCount < featuredProducts.length && (
				<div style={{ marginTop: "24px", textAlign: "center" }}>
					<button
						onClick={() => setVisibleCount((prev) => prev + 4)}
						style={{
							background: "#1a202c",
							color: "#fff",
							border: "none",
							padding: "10px 20px",
							borderRadius: "6px",
							cursor: "pointer",
							fontWeight: "bold",
						}}
					>
						View More
					</button>
				</div>
			)}
		</section>
	);
};

export default FeaturedProducts;