"use client";

import { useState, useContext } from "react";
import { useRouter } from "next/navigation";
import { BuilderGenieContext } from "@/context/context";
import styles from "./GetStartedPopup.module.css";

const GetStartedPopup = ({ isOpen, onClose, onSubmit, categoryId, categoryName }) => {
	const [area, setArea] = useState("");
	const [areaUnit, setAreaUnit] = useState("sqft"); // Default to sq ft
	const [rooms, setRooms] = useState("");
	const [errors, setErrors] = useState({});
	const { setProjectDetailsHandler } = useContext(BuilderGenieContext);
	const router = useRouter();

	const displayCategoryName = categoryName ? `${categoryName} project` : "project";

	// Convert area to square feet based on selected unit
	const convertToSqFt = (value, unit) => {
		if (!value || isNaN(value)) return 0;
		const numValue = parseFloat(value);
		return unit === "sqyard" ? numValue * 9 : numValue; // 1 sq yard = 9 sq ft
	};

	// Get display unit text
	const getUnitDisplay = (unit) => {
		return unit === "sqyard" ? "sq yard (gaj)" : "sq ft";
	};

	const validateForm = () => {
		const newErrors = {};
		const safeArea = String(area || "");
		if (!safeArea.trim()) {
			newErrors.area = "Area is required";
		} else if (isNaN(safeArea) || parseFloat(safeArea) <= 0) {
			newErrors.area = "Please enter a valid area";
		}

		const safeRooms = String(rooms || "");
		if (!safeRooms.trim()) {
			newErrors.rooms = "Number of rooms is required";
		} else if (isNaN(safeRooms) || parseInt(safeRooms) <= 0) {
			newErrors.rooms = "Please enter a valid number of Bhk";
		}
		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		if (validateForm()) {
			// Convert area to sq ft before storing
			const areaInSqFt = convertToSqFt(area, areaUnit);

			// Store in context
			if (typeof setProjectDetailsHandler === 'function') {
				setProjectDetailsHandler({
					area: areaInSqFt,
					rooms: parseInt(rooms || "1"),
					originalArea: parseFloat(area || "1"),
					areaUnit: areaUnit,
					categoryName: displayCategoryName || "project"
				});
			} else {
				console.warn("setProjectDetailsHandler is not available in context");
			}

			// Call onSubmit callback if provided
			if (typeof onSubmit === 'function') {
				onSubmit({
					area: areaInSqFt,
					rooms: parseInt(rooms || "1"),
					categoryId: categoryId
				});
			} else {
				// Default navigation logic if no specific onSubmit is provided
				if (categoryId) {
					router.push(`/categories?categoryId=${categoryId}`);
				} else {
					router.push("/categories");
				}
			}

			// Close popup after handling submission
			onClose();
		}
	};

	const handleClose = () => {
		setArea("");
		setAreaUnit("sqft");
		setRooms("");
		setErrors({});
		onClose();
	};

	if (!isOpen) return null;

	return (
		<div className={styles.overlay} onClick={handleClose}>
			<div className={styles.popup} onClick={(e) => e.stopPropagation()}>
				<div className={styles.header}>
					<h2>Tell us about your {displayCategoryName}</h2>
					<p>Our experts will connect with you for the best solution.</p>
				</div>
				<form onSubmit={handleSubmit} className={styles.form}>
					<div className={styles.formContent}>
						<div className={styles.formGroupBox}>
							<div className={styles.formGroup}>
								<label htmlFor="area" className={styles.label}>
									AREA*
								</label>
								<div className={styles.inputGroup}>
									<div className={styles.areaInputWrapper}>
										<input
											id="area"
											type="number"
											value={area}
											onChange={(e) => setArea(e.target.value)}
											className={`${styles.input} ${styles.areaInput} ${errors.area ? styles.error : ""}`}
											placeholder="Enter Area in sq ft"
											min="1"
											step="0.01"
										/>
									</div>
									<div className={styles.unitSelectWrapper}>
										<select
											value={areaUnit}
											onChange={(e) => setAreaUnit(e.target.value)}
											className={`${styles.select} ${styles.unitSelect}`}
										>
											<option value="sqft">Sq Ft</option>
											<option value="sqyard">Sq Yard (Gaj)</option>
										</select>
									</div>
								</div>
								{errors.area && (
									<span className={styles.errorText}>{errors.area}</span>
								)}
								{area && !isNaN(area) && parseFloat(area) > 0 && !errors.area && (
									<div className={styles.conversionHint}>
										{areaUnit === "sqft" ? (
											<span>≈ {(parseFloat(area) / 9).toFixed(2)} sq yard (gaj)</span>
										) : (
											<span>≈ {(parseFloat(area) * 9).toFixed(2)} sq ft</span>
										)}
									</div>
								)}
							</div>

							<div className={styles.formGroup}>
								<label htmlFor="rooms" className={styles.label}>
									NUMBER OF BHK*
								</label>
								<div className={styles.bhkSelectWrapper}>
									<select
										id="rooms"
										value={rooms}
										onChange={(e) => setRooms(e.target.value)}
										className={`${styles.select} ${errors.rooms ? styles.error : ""}`}
									>
										<option value="" disabled>Enter Number of BHK</option>
										<option value="1">1 BHK</option>
										<option value="2">2 BHK</option>
										<option value="3">3 BHK</option>
										<option value="4">4 BHK</option>
										<option value="5">5+ BHK</option>
									</select>
								</div>
								{errors.rooms && (
									<span className={styles.errorText}>{errors.rooms}</span>
								)}
							</div>
						</div>
					</div>

					<div className={styles.buttonGroup}>
						<button
							type="button"
							onClick={handleClose}
							className={styles.cancelButton}>
							Cancel
						</button>
						<button type="submit" className={styles.submitButton}>
							Continue
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default GetStartedPopup;
