"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import useMediaQuery from "@/hooks/useMediaQuery";
import styles from "./Hero.module.css";
import LocationInput from "@/components/shared/locationInput/LocationInput";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import GetStartedPopup from "@/components/shared/GetStartedPopup/GetStartedPopup";

export default function Hero() {
	const router = useRouter();
	const isDesktop = useMediaQuery("(min-width: 1024px)");
	const [categories, setCategories] = useState([]);
	const [searchQuery, setSearchQuery] = useState("");
	const [placeholderIndex, setPlaceholderIndex] = useState(0);
	const [selectedIndex, setSelectedIndex] = useState(0);
	const [isPopupOpen, setIsPopupOpen] = useState(false);
	const [pendingCategory, setPendingCategory] = useState(null);

	const [emblaRef, emblaApi] = useEmblaCarousel(
		{
			loop: true,
			align: "center",
			slidesToScroll: 1,
			containScroll: "trimSnaps",
		},
		[Autoplay({ delay: 3000, stopOnInteraction: false })]
	);

	const onSelect = useCallback(() => {
		if (!emblaApi) return;
		setSelectedIndex(emblaApi.selectedScrollSnap());
		setPlaceholderIndex(emblaApi.selectedScrollSnap());
	}, [emblaApi]);

	useEffect(() => {
		if (!emblaApi) return;
		onSelect();
		emblaApi.on("select", onSelect);
		return () => {
			emblaApi.off("select", onSelect);
		};
	}, [emblaApi, onSelect]);

	// Auto-scroll to category when searching
	useEffect(() => {
		if (searchQuery && emblaApi && categories.length > 0) {
			const index = categories.findIndex(c =>
				c.name.toLowerCase().includes(searchQuery.toLowerCase())
			);
			if (index !== -1) {
				emblaApi.scrollTo(index);
			}
		}
	}, [searchQuery, emblaApi, categories]);

	// Fetch categories
	useEffect(() => {
		fetch("/api/categories")
			.then((res) => res.json())
			.then((data) => {
				setCategories(data.categories || []);
			});
	}, []);

	// Animate placeholder every 3s
	useEffect(() => {
		if (!categories.length || !emblaApi) return;
	}, [categories, emblaApi]);

	// Filtered list
	const filtered = categories.filter((c) =>
		c.name.toLowerCase().includes(searchQuery.toLowerCase())
	);

	const clearSearch = () => setSearchQuery("");
	const doSearch = () => {
		/* your search handler */
	};
	const onKeyDown = (e) => e.key === "Enter" && doSearch();

	// Handle category click - show popup first, then navigate
	const handleCategoryClick = (category) => {
		console.log("Hero: Category clicked:", category);
		setPendingCategory(category);
		setIsPopupOpen(true);
	};

	const handlePopupClose = () => {
		setIsPopupOpen(false);
		setPendingCategory(null);
	};

	const handlePopupSubmit = () => {
		// Popup handles navigation internally, just clear pending category
		setPendingCategory(null);
	};

	return (
		<div id="hero" className={styles.heroWrapper}>
			<div className={styles.heroBgImg} />

			<div className={styles.heroInnerContainer}>
				{/* Heading + Search */}
				<div className={styles.heroMiddleRow}>
					<h1 className={styles.heroHeading}>
						Beautiful home
						<br />
						interiors
					</h1>
					<div className={styles.heroSubheading}>
						Be your own <br />
						<span className={styles.heroSubHighlight}>
							| Builder | Architect | Interior-designer |
						</span>
					</div>

					<div className={styles.searchInputWrapper}>
						<input
							type="text"
							className={styles.searchInput}
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							onKeyDown={onKeyDown}
							placeholder=""
						/>
						<button className={styles.searchButton} onClick={doSearch}>
							Search
						</button>

						{searchQuery === "" && categories.length > 0 && (
							<div className={styles.placeholderWrapper}>
								<span className={styles.staticText}>Search for</span>
								<AnimatePresence mode="wait">
									<motion.span
										key={placeholderIndex}
										initial={{ y: "100%", opacity: 0 }}
										animate={{ y: "0%", opacity: 1 }}
										exit={{ y: "-100%", opacity: 0 }}
										transition={{ duration: 0.5 }}
										className={styles.placeholder}>
										{categories[placeholderIndex]?.name}
									</motion.span>
								</AnimatePresence>
							</div>
						)}
					</div>
				</div>

				{/* Categories Section */}
				<div className={styles.heroCategoriesSection}>
					{/* 1. Search results */}
					{searchQuery !== "" && filtered.length > 0 && (
						<div className={styles.searchResultsGrid}>
							{filtered.map((cat) => (
								<div
									key={cat.id}
									className={styles.resultCard}
									onClick={() => handleCategoryClick(cat)}
									style={{ cursor: 'pointer' }}
								>
									<div className={styles.imageWrapper}>
										{((cat.image_url && cat.image_url.trim() !== "") || (cat.imageUrl && cat.imageUrl.trim() !== "")) ? (
											<Image
												src={cat.image_url && cat.image_url.trim() !== "" ? cat.image_url : cat.imageUrl}
												alt={cat.name}
												width={200}
												height={120}
												className={styles.categoryImage}
											/>
										) : (
											<div className={styles.categoryImagePlaceholder}>
												No Image
											</div>
										)}
									</div>
									<h4 className={styles.heroCategoryTitle}>{cat.name}</h4>
								</div>
							))}
						</div>
					)}

					{/* 2. No results */}
					{searchQuery !== "" && filtered.length === 0 && (
						<div className={styles.noResults}>
							<div className={styles.noResultsIcon}>🔍</div>
							<h3 className={styles.noResultsTitle}>No services found</h3>
							<p className={styles.noResultsText}>
								We couldn't find any services matching {searchQuery}
							</p>
							<button className={styles.noResultsButton} onClick={clearSearch}>
								Clear Search
							</button>
						</div>
					)}

					{/* Carousel Selection Navigation (Unified for Desktop & Mobile) */}
					{categories.length > 0 && (
						<div className={styles.categoriesCarousel}>
							<div className={styles.embla} ref={emblaRef}>
								<div className={styles.embla__container}>
									{categories.map((cat, i) => {
										const isSearchMatch = searchQuery !== "" && cat.name.toLowerCase().includes(searchQuery.toLowerCase());
										const isActive = i === selectedIndex || isSearchMatch;

										return (
											<div
												key={cat.id}
												className={`${styles.embla__slide} ${styles.categoryCard} ${isActive ? styles.active : ""}`}
												onClick={() => handleCategoryClick(cat)}
												style={{ cursor: 'pointer' }}
											>
												<div className={styles.categoryImageWrapper}>
													{((cat.image_url && cat.image_url.trim() !== "") || (cat.imageUrl && cat.imageUrl.trim() !== "")) ? (
														<Image
															src={cat.image_url && cat.image_url.trim() !== "" ? cat.image_url : cat.imageUrl}
															alt={cat.name}
															width={90}
															height={90}
															className={styles.categoryImage}
															quality={100}
														/>
													) : (
														<div className={styles.categoryImagePlaceholder}>
															{cat.name.charAt(0).toUpperCase()}
														</div>
													)}
												</div>
												<h4 className={styles.categoryCardTitle}>{cat.name}</h4>
											</div>
										);
									})}
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
			<GetStartedPopup
				isOpen={isPopupOpen}
				onClose={handlePopupClose}
				categoryId={pendingCategory?.id}
				categoryName={pendingCategory?.name}
			/>
		</div>
	);
}
