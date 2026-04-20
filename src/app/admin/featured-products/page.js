"use client";

import React, { useState, useEffect } from "react";
import styles from "../admin.module.css";

const FeaturedProductsPage = () => {
	const [featuredProducts, setFeaturedProducts] = useState([]);
	const [allProducts, setAllProducts] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingFeatured, setEditingFeatured] = useState(null);
	const [selectedProductId, setSelectedProductId] = useState("");
	const [formData, setFormData] = useState({
		displayOrder: 0,
		isPremium: false,
		collection: "",
	});

	useEffect(() => {
		fetchFeaturedProducts();
		fetchAllProducts();
	}, []);

	const fetchFeaturedProducts = async () => {
		try {
			const response = await fetch("/api/featured-products");
			const data = await response.json();
			if (data.success) {
				setFeaturedProducts(data.featuredProducts || []);
			} else {
				setError(data.error || "Failed to fetch featured products");
			}
		} catch (error) {
			setError("Failed to fetch featured products");
			console.error("Error fetching featured products:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const fetchAllProducts = async () => {
		try {
			const response = await fetch("/api/products");
			const data = await response.json();
			if (data.products) {
				setAllProducts(data.products || []);
			}
		} catch (error) {
			console.error("Error fetching products:", error);
		}
	};

	const handleInputChange = (e) => {
		const { name, value, type, checked } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: type === "checkbox" ? checked : value,
		}));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!selectedProductId) {
			setError("Please select a product");
			return;
		}

		try {
			const url = editingFeatured
				? `/api/featured-products/${editingFeatured.id}`
				: "/api/featured-products";
			const method = editingFeatured ? "PUT" : "POST";

			const payload = editingFeatured
				? {
						displayOrder: parseInt(formData.displayOrder) || 0,
						isPremium: formData.isPremium,
						collection: formData.collection || null,
				  }
				: {
						productId: selectedProductId,
						displayOrder: parseInt(formData.displayOrder) || 0,
						isPremium: formData.isPremium,
						collection: formData.collection || null,
				  };

			const response = await fetch(url, {
				method,
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(payload),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || "Failed to save featured product");
			}

			await fetchFeaturedProducts();
			handleCloseModal();
		} catch (error) {
			setError(error.message || "Failed to save featured product");
			console.error("Error saving featured product:", error);
		}
	};

	const handleEdit = (featuredProduct) => {
		setEditingFeatured(featuredProduct);
		setSelectedProductId(featuredProduct.productId);
		setFormData({
			displayOrder: featuredProduct.displayOrder || 0,
			isPremium: featuredProduct.isPremium || false,
			collection: featuredProduct.collection || "",
		});
		setIsModalOpen(true);
	};

	const handleDelete = async (id) => {
		if (!confirm("Are you sure you want to remove this product from featured products?"))
			return;
		try {
			const response = await fetch(`/api/featured-products/${id}`, {
				method: "DELETE",
			});
			if (!response.ok) {
				throw new Error("Failed to delete featured product");
			}
			await fetchFeaturedProducts();
		} catch (error) {
			setError("Failed to delete featured product");
			console.error("Error deleting featured product:", error);
		}
	};

	const handleCloseModal = () => {
		setIsModalOpen(false);
		setEditingFeatured(null);
		setSelectedProductId("");
		setFormData({
			displayOrder: 0,
			isPremium: false,
			collection: "",
		});
		setError(null);
	};

	const handleAddNew = () => {
		setEditingFeatured(null);
		setSelectedProductId("");
		setFormData({
			displayOrder: featuredProducts.length,
			isPremium: false,
			collection: "",
		});
		setIsModalOpen(true);
	};

	// Get products that are not already featured
	const availableProducts = allProducts.filter(
		(product) => !featuredProducts.some((fp) => fp.productId === product.id)
	);

	if (isLoading) {
		return (
			<div className={styles.container}>
				<div className={styles.loading}>Loading...</div>
			</div>
		);
	}

	return (
		<div className={styles.container}>
			<div className={styles.header}>
				<h1 className={styles.title}>Featured Products</h1>
				<button onClick={handleAddNew} className={styles.addButton}>
					+ Add Featured Product
				</button>
			</div>

			{error && <div className={styles.error}>{error}</div>}

			<div className={styles.tableContainer}>
				<table className={styles.table}>
					<thead>
						<tr>
							<th>Display Order</th>
							<th>Product Name</th>
							<th>Category</th>
							<th>Collection</th>
							<th>Premium</th>
							<th>Actions</th>
						</tr>
					</thead>
					<tbody>
						{featuredProducts.length === 0 ? (
							<tr>
								<td colSpan="6" className={styles.noData}>
									No featured products found. Add one to get started.
								</td>
							</tr>
						) : (
							featuredProducts.map((featuredProduct) => (
								<tr key={featuredProduct.id}>
									<td>{featuredProduct.displayOrder}</td>
									<td>{featuredProduct.product?.name || "N/A"}</td>
									<td>
										{featuredProduct.product?.category?.name || "N/A"} /{" "}
										{featuredProduct.product?.subcategory?.name || "N/A"}
									</td>
									<td>{featuredProduct.collection || "-"}</td>
									<td>{featuredProduct.isPremium ? "Yes" : "No"}</td>
									<td>
										<button
											onClick={() => handleEdit(featuredProduct)}
											className={styles.editButton}
										>
											Edit
										</button>
										<button
											onClick={() => handleDelete(featuredProduct.id)}
											className={styles.deleteButton}
										>
											Remove
										</button>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			{isModalOpen && (
				<div className={styles.modalOverlay} onClick={handleCloseModal}>
					<div className={styles.modal} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>{editingFeatured ? "Edit Featured Product" : "Add Featured Product"}</h2>
							<button onClick={handleCloseModal} className={styles.closeButton}>
								×
							</button>
						</div>
						<form onSubmit={handleSubmit} className={styles.form}>
							{!editingFeatured && (
								<div className={styles.formGroup}>
									<label htmlFor="productId">Select Product *</label>
									<select
										id="productId"
										name="productId"
										value={selectedProductId}
										onChange={(e) => setSelectedProductId(e.target.value)}
										required
										className={styles.select}
									>
										<option value="">-- Select a product --</option>
										{availableProducts.map((product) => (
											<option key={product.id} value={product.id}>
												{product.name} - {product.category?.name || "N/A"} /{" "}
												{product.subcategory?.name || "N/A"}
											</option>
										))}
									</select>
								</div>
							)}

							<div className={styles.formGroup}>
								<label htmlFor="displayOrder">Display Order</label>
								<input
									type="number"
									id="displayOrder"
									name="displayOrder"
									value={formData.displayOrder}
									onChange={handleInputChange}
									min="0"
									className={styles.input}
								/>
							</div>

							<div className={styles.formGroup}>
								<label htmlFor="collection">Collection</label>
								<input
									type="text"
									id="collection"
									name="collection"
									value={formData.collection}
									onChange={handleInputChange}
									placeholder="e.g., DESIGNER COLLECTION, PREMIUM CLASS"
									className={styles.input}
								/>
							</div>

							<div className={styles.formGroup}>
								<label className={styles.checkboxLabel}>
									<input
										type="checkbox"
										name="isPremium"
										checked={formData.isPremium}
										onChange={handleInputChange}
										className={styles.checkbox}
									/>
									Premium Product
								</label>
							</div>

							<div className={styles.formActions}>
								<button type="submit" className={styles.submitButton}>
									{editingFeatured ? "Update" : "Add"}
								</button>
								<button
									type="button"
									onClick={handleCloseModal}
									className={styles.cancelButton}
								>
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

export default FeaturedProductsPage;
