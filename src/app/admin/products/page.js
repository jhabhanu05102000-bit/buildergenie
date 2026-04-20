"use client";

import React, { useState, useEffect } from "react";
import styles from "../admin.module.css";
import ImageUpload from "@/components/ImageUpload";

function slugify(text) {
	return text
		.toString()
		.toLowerCase()
		.trim()
		.replace(/\s+/g, "-")
		.replace(/[^a-z0-9-]/g, "")
		.replace(/-+/g, "-");
}

const ProductsPage = () => {
	const [products, setProducts] = useState([]);
	const [categories, setCategories] = useState([]);
	const [subcategories, setSubcategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingProduct, setEditingProduct] = useState(null);
	// Get logged-in user from localStorage (client-side)
	let loggedInUser = null;
	if (typeof window !== "undefined") {
		try {
			loggedInUser = JSON.parse(localStorage.getItem("user"));
		} catch (e) {}
	}

	console.log("loggedInUser", loggedInUser);

	const [formData, setFormData] = useState({
		name: "",
		slug: "",
		description: "",
		price: "",
		price_type: "PER_UNIT",
		labour_cost: "",
		building_material: "",
		shipping_cost: "",
		fixed_cost: "",
		profit_margin: "",
		discount: "",
		image_url: "",
		category_id: "",
		subcategory_id: "",
		status: true,
		kitchen_type: "",
	});

	useEffect(() => {
		fetchProducts();
		fetchCategories();
	}, []);

	useEffect(() => {
		if (formData.category_id) {
			fetchSubcategories(formData.category_id);
		} else {
			setSubcategories([]);
		}
	}, [formData.category_id]);

	const fetchProducts = async () => {
		try {
			const response = await fetch("/api/products");
			const data = await response.json();
			setProducts(data.products || []);
		} catch (error) {
			setError("Failed to fetch products");
			console.error("Error fetching products:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const fetchCategories = async () => {
		try {
			const response = await fetch("/api/categories");
			const data = await response.json();
			setCategories(data.categories || []);
		} catch (error) {
			console.error("Error fetching categories:", error);
		}
	};

	const fetchSubcategories = async (categoryId) => {
		try {
			const response = await fetch(
				`/api/subcategories?category_id=${categoryId}`
			);
			const data = await response.json();
			setSubcategories(data.subcategories || []);
		} catch (error) {
			console.error("Error fetching subcategories:", error);
		}
	};

	const handleInputChange = (e) => {
		const { name, value, type, checked } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: type === "checkbox" ? checked : value,
			...(name === "name" && !editingProduct ? { slug: slugify(value) } : {}),
		}));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		
		// Client-side validation
		if (!formData.category_id || formData.category_id === "") {
			setError("Please select a category");
			return;
		}
		
		if (!formData.subcategory_id || formData.subcategory_id === "") {
			setError("Please select a subcategory");
			return;
		}
		
		try {
			const url = editingProduct
				? `/api/products/${editingProduct.id}`
				: "/api/products";
			const method = editingProduct ? "PUT" : "POST";

			// Ensure all required fields are present and properly formatted
			const payload = {
				...formData,
				status: !!formData.status,
				price: formData.price ? parseFloat(formData.price) : null,
				labour_cost: formData.labour_cost
					? parseFloat(formData.labour_cost)
					: null,
				building_material: formData.building_material
					? parseFloat(formData.building_material)
					: null,
				shipping_cost: formData.shipping_cost
					? parseFloat(formData.shipping_cost)
					: null,
				fixed_cost: formData.fixed_cost
					? parseFloat(formData.fixed_cost)
					: null,
				profit_margin: formData.profit_margin
					? parseFloat(formData.profit_margin)
					: null,
				discount: formData.discount ? parseFloat(formData.discount) : null,
				category_id: formData.category_id || null,
				subcategory_id: formData.subcategory_id || null,
			};

			// Set vendor_id automatically if user is Vendor
			if (loggedInUser && loggedInUser.userType === "Vendor") {
				payload.vendor_id = loggedInUser.id;
			}

			console.log("Sending payload:", payload); // Debug log

			const response = await fetch(url, {
				method,
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(payload),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to save product");
			}

			await fetchProducts();
			handleCloseModal();
		} catch (error) {
			setError(error.message || "Failed to save product");
			console.error("Error saving product:", error);
		}
	};

	const handleEdit = (product) => {
		setEditingProduct(product);
		setFormData({
			name: product.name,
			slug: product.slug,
			description: product.description,
			price: product.price,
			price_type: product.price_type || "PER_UNIT",
			labour_cost: product.labour_cost || "",
			building_material: product.building_material || "",
			shipping_cost: product.shipping_cost || "",
			fixed_cost: product.fixed_cost || "",
			profit_margin: product.profit_margin || "",
			discount: product.discount || "",
			image_url: product.image_url,
			category_id: product.category_id,
			subcategory_id: product.subcategory_id,
			status: product.status,
			kitchen_type: product.kitchen_type || product.kitchenType || "",
		});
		setIsModalOpen(true);
	};

	const handleDelete = async (id) => {
		if (!confirm("Are you sure you want to delete this product?")) return;
		try {
			const response = await fetch(`/api/products/${id}`, {
				method: "DELETE",
			});
			if (!response.ok) {
				throw new Error("Failed to delete product");
			}
			await fetchProducts();
		} catch (error) {
			setError("Failed to delete product");
			console.error("Error deleting product:", error);
		}
	};

	const handleCloseModal = () => {
		setIsModalOpen(false);
		setEditingProduct(null);
		setFormData({
			name: "",
			slug: "",
			description: "",
			price: "",
			price_type: "PER_UNIT",
			labour_cost: "",
			building_material: "",
			shipping_cost: "",
			fixed_cost: "",
			profit_margin: "",
			discount: "",
			image_url: "",
			category_id: "",
			subcategory_id: "",
			status: true,
			kitchen_type: "",
		});
	};

	const getCategoryName = (categoryId) => {
		const category = categories.find((cat) => cat.id === categoryId);
		return category ? category.name : "Unknown Category";
	};

	const getSubcategoryName = (subcategoryId, product) => {
		if (product.subcategory_name) {
			return product.subcategory_name;
		}
		const subcategory = subcategories.find((sub) => sub.id === subcategoryId);
		return subcategory ? subcategory.name : "Unknown Subcategory";
	};

	const handleImageUploaded = (imageData) => {
		setFormData((prev) => ({
			...prev,
			image_url: imageData.url,
		}));
	};

	const handleImageDeleted = () => {
		setFormData((prev) => ({
			...prev,
			image_url: "",
		}));
	};

	// Product price -50/sqft
	// Labour cost -40 /sqft
	// Building material -30 /sqft
	// Shipping cost = 10% of above 3 i.e12/sqft
	// Fixed cost - xyz say 2000
	// Profit margin - 10% of above 4 excluding fixed cost ie 13.2/sqft
	// Design price - 50+40+30+12+13.2=145.2 / sqft

	// Add a function to calculate design price
	const calculateDesignPrice = () => {
		// Parse all values as floats, defaulting to 0
		const product_price = parseFloat(formData.price) || 0;//remove
		const labour_cost = parseFloat(formData.labour_cost) || 0;
		const building_material = parseFloat(formData.building_material) || 0;
		const fixed_cost = parseFloat(formData.fixed_cost) || 0;
		const profit_margin_percent = parseFloat(formData.profit_margin) || 0;
		const discount_percent = parseFloat(formData.discount) || 0;
		const shipping_cost = parseFloat(formData.shipping_cost) || 0;

		// Apply discount to each component
		const discounted_product = product_price * (1 - discount_percent / 100);
		const discounted_labour = labour_cost;// * (1 - discount_percent / 100);
		const discounted_material =
			building_material;// * (1 - discount_percent / 100);

		// Subtotal after discounts
		const subtotal =
			 discounted_labour + discounted_material;//discounted_product +

		// Shipping cost: 10% of subtotal
		const shipping = subtotal * (shipping_cost/100);

		// Profit margin: 10% of (subtotal + shipping)
		const profit = (subtotal ) * (profit_margin_percent/100);

		// Total per sqft
		const total_per_sqft = (subtotal*(1 - discount_percent / 100)) + shipping + profit;

		// Final design price (per sqft) + fixed cost (not per sqft)
		const design_price = total_per_sqft;// + fixed_cost;
		return design_price.toFixed(2);
	};

	if (isLoading) {
		return <div className={styles.loading}>Loading...</div>;
	}
	if (error) {
		return <div className={styles.error}>{error}</div>;
	}

	return (
		<div className={styles.pageContainer}>
			<div className={styles.pageHeader}>
				<h1 className={styles.pageTitle}>Products Management</h1>
				<button
					className={styles.addButton}
					onClick={() => setIsModalOpen(true)}>
					Add New Product
				</button>
			</div>
			<div className={styles.tableContainer}>
				<table className={styles.table}>
					<thead>
						<tr>
							<th>Name</th>
							<th>Slug</th>
							<th>Description</th>
							<th>Price</th>
							<th>Image</th>
							<th>Category</th>
							<th>Subcategory</th>
							<th>Status</th>
							<th>Actions</th>
						</tr>
					</thead>
					<tbody>
						{products.map((product) => (
							<tr key={product.id}>
								<td>{product.name}</td>
								<td>{product.slug}</td>
								<td>{product.description}</td>
								<td>₹{product.price}</td>
								<td>
									{product.image_url ? (
										<img
											src={product.image_url}
											alt={product.name}
											style={{
												width: 40,
												height: 40,
												objectFit: "cover",
												borderRadius: 4,
											}}
										/>
									) : (
										"-"
									)}
								</td>
								<td>{getCategoryName(product.category_id)}</td>
								<td>{getSubcategoryName(product.subcategory_id, product)}</td>
								<td>{product.status ? "Active" : "Inactive"}</td>
								<td className={styles.tableActions}>
									<button
										className={`${styles.actionButton} ${styles.editButton}`}
										onClick={() => handleEdit(product)}>
										Edit
									</button>
									<button
										className={`${styles.actionButton} ${styles.deleteButton}`}
										onClick={() => handleDelete(product.id)}>
										Delete
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{isModalOpen && (
				<div className={styles.modalOverlay}>
					<div className={styles.modalModern}>
						<h2 className={styles.modalTitle}>
							{editingProduct ? "Edit Product" : "Add New Product"}
						</h2>
						<form
							onSubmit={handleSubmit}
							className={styles.formContainer}
							autoComplete="off">
							<div className={styles.formGrid}>
								<div className={styles.formRow}>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Name</label>
										<input
											type="text"
											name="name"
											value={formData.name}
											onChange={handleInputChange}
											className={styles.formInput}
											required
										/>
									</div>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Slug</label>
										<input
											type="text"
											name="slug"
											value={formData.slug}
											onChange={handleInputChange}
											className={styles.formInput}
											required
										/>
									</div>
								</div>
								<div className={styles.formGroup}>
									<label className={styles.formLabel}>Description</label>
									<textarea
										name="description"
										value={formData.description}
										onChange={handleInputChange}
										className={styles.formTextarea}
										required
										rows="3"
									/>
								</div>
								<div className={styles.formRow}>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Price</label>
										<input
											type="number"
											name="price"
											value={formData.price}
											onChange={handleInputChange}
											className={styles.formInput}
											required
											min="0"
											step="0.01"
										/>
									</div>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Price Type</label>
										<select
											name="price_type"
											value={formData.price_type}
											onChange={handleInputChange}
											className={styles.formSelect}
											required>
											<option value="PER_UNIT">Per Unit</option>
											<option value="PER_SQ_FT">Per Square Foot</option>
											<option value="PER_SQ_YARD">Per Square Yard</option>
											<option value="PER_METER">Per Meter</option>
											<option value="FIXED">Fixed</option>
										</select>
									</div>
								</div>
								<div className={styles.formGroup}>
									<label className={styles.formLabel}>Image</label>
									<ImageUpload
										onImageUploaded={handleImageUploaded}
										onImageDeleted={handleImageDeleted}
										currentImageUrl={formData.image_url}
										folder="products"
										isEditing={!!editingProduct}
									/>
								</div>

								{/* Show category fields to all users */}
								<div className={styles.formRow}>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Category</label>
										<select
											name="category_id"
											value={formData.category_id}
											onChange={handleInputChange}
											className={styles.formSelect}
											required>
											<option value="">Select a category</option>
											{categories.map((category) => (
												<option key={category.id} value={category.id}>
													{category.name}
												</option>
											))}
										</select>
									</div>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Subcategory</label>
										<select
											name="subcategory_id"
											value={formData.subcategory_id}
											onChange={handleInputChange}
											className={styles.formSelect}
											required
											disabled={!formData.category_id}>
											<option value="">Select a subcategory</option>
											{subcategories.map((subcategory) => (
												<option key={subcategory.id} value={subcategory.id}>
													{subcategory.name}
												</option>
											))}
										</select>
									</div>
								</div>



								{/* Kitchen Type (for Kitchen category) */}
								{(() => {
									const selectedCategory = categories.find(c => c.id === formData.category_id);
									const isKitchen = selectedCategory?.name?.toLowerCase().includes('kitchen');
									if (isKitchen) {
										return (
											<div className={styles.formGroup}>
												<label className={styles.formLabel}>Kitchen Type</label>
												<select
													name="kitchen_type"
													value={formData.kitchen_type}
													onChange={handleInputChange}
													className={styles.formSelect}>
													<option value="">Select kitchen type</option>
													<option value="Modern">Modern</option>
													<option value="Normal Kitchen">Normal Kitchen</option>
												</select>
											</div>
										);
									}
									return null;
								})()}

								{/* Show cost fields to all users */}
								<div className={styles.formRow}>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Labour Cost</label>
										<input
											type="number"
											name="labour_cost"
											value={formData.labour_cost}
											onChange={handleInputChange}
											className={styles.formInput}
											min="0"
											step="0.01"
											placeholder="0.00"
										/>
									</div>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Building Material</label>
										<input
											type="number"
											name="building_material"
											value={formData.building_material}
											onChange={handleInputChange}
											className={styles.formInput}
											min="0"
											step="0.01"
											placeholder="0.00"
										/>
									</div>
								</div>
								<div className={styles.formRow}>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Shipping Cost (%)</label>
										<input
											type="number"
											name="shipping_cost"
											value={formData.shipping_cost}
											onChange={handleInputChange}
											className={styles.formInput}
											min="0"
											step="0.01"
											placeholder="0.00"
										/>
									</div>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Fixed Cost</label>
										<input
											type="number"
											name="fixed_cost"
											value={formData.fixed_cost}
											onChange={handleInputChange}
											className={styles.formInput}
											min="0"
											step="0.01"
											placeholder="0.00"
										/>
									</div>
								</div>
								<div className={styles.formRow}>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Profit Margin (%)</label>
										<input
											type="number"
											name="profit_margin"
											value={formData.profit_margin}
											onChange={handleInputChange}
											className={styles.formInput}
											min="0"
											max="100"
											step="0.01"
											placeholder="0.00"
										/>
									</div>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>Discount (%)</label>
										<input
											type="number"
											name="discount"
											value={formData.discount}
											onChange={handleInputChange}
											className={styles.formInput}
											min="0"
											max="100"
											step="0.01"
											placeholder="0.00"
										/>
									</div>
								</div>

								{/* Only show status field to admin */}
								{loggedInUser &&
									(loggedInUser.userType === "ADMIN" ||
										loggedInUser.userType === "SUPER_ADMIN") && (
										<div className={styles.formRow}>
											<div className={styles.formGroup}>
												<label className={styles.formLabel}>Status</label>
												<div className={styles.checkboxContainer}>
													<input
														type="checkbox"
														name="status"
														checked={formData.status}
														onChange={handleInputChange}
														className={styles.checkbox}
														required
													/>
													<span>Active</span>
												</div>
											</div>
										</div>
									)}
								<div className={styles.formRow}>
									<div className={styles.formGroup}>
										<label className={styles.formLabel}>
											Design Price (per sq/ft)
										</label>
										<input
											type="text"
											value={calculateDesignPrice()}
											className={styles.formInput}
											readOnly
										/>
									</div>
								</div>
							</div>
							<div className={styles.formActions}>
								<button type="submit" className={styles.formButton}>
									{editingProduct ? "Update Product" : "Add Product"}
								</button>
								<button
									type="button"
									className={`${styles.formButton} ${styles.cancelButton}`}
									onClick={handleCloseModal}>
									Cancel
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	);
};

export default ProductsPage;
