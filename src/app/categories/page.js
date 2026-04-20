"use client";

import { useState, useEffect, useContext, Suspense, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import styles from "./page.module.css";
import Navbar from "@/components/shared/navbar/Navbar";
import { BuilderGenieContext } from "@/context/context";
import { useCart } from "@/context/CartContext";
import { FaChartBar, FaShoppingCart, FaChevronRight, FaFileAlt } from "react-icons/fa";

// At the top of the file, add:
const wardrobeSizeOptions = {
	long: [
		{ id: '9x9', name: '9 x 9 ft', area: 81 },
		{ id: '9x10', name: '9 x 10 ft', area: 90 },
		{ id: '9x11', name: '9 x 11 ft', area: 99 },
		{ id: '9x12', name: '9 x 12 ft', area: 108 },
		{ id: '9x13', name: '9 x 13 ft', area: 117 },
		{ id: '9x14', name: '9 x 14 ft', area: 126 },
		{ id: '10x10', name: '10 x 10 ft (Standard)', area: 100 },
		{ id: '10x11', name: '10 x 11 ft', area: 110 },
		{ id: '10x12', name: '10 x 12 ft', area: 120 },
		{ id: '10x13', name: '10 x 13 ft', area: 130 },
		{ id: '10x14', name: '10 x 14 ft', area: 140 },
	],
	short: [
		{ id: '4x3', name: '4 x 3 ft', area: 12 },
		{ id: '5x3', name: '5 x 3 ft', area: 15 },
		{ id: '6x3', name: '6 x 3 ft', area: 18 },
		{ id: '7x3', name: '7 x 3 ft', area: 21 },
		{ id: '4x4', name: '4 x 4 ft', area: 16 },
		{ id: '5x4', name: '5 x 4 ft', area: 20 },
		{ id: '6x4', name: '6 x 4 ft', area: 24 },
		{ id: '7x4', name: '7 x 4 ft', area: 28 },
		{ id: '8x4', name: '8 x 4 ft (Standard)', area: 32 },
	],
};

// Helper functions for price calculations (moved outside component for ModelCard access)
const calculateDesignMRPHelper = (product) => {
	const labour_cost = parseFloat(product.labourCost) || 0;
	const building_material = parseFloat(product.buildingMaterial) || 0;
	const profit_margin_percent = parseFloat(product.profitMargin) || 0;
	const shipping_cost = parseFloat(product.shippingCost) || 0;
	const subtotal = labour_cost + building_material;
	const shipping = subtotal * (shipping_cost / 100);
	const profit = subtotal * (profit_margin_percent / 100);
	const mrp = subtotal + shipping + profit;
	return mrp.toFixed(2);
};

const calculateDiscountedDesignPriceHelper = (product) => {
	const labour_cost = parseFloat(product.labourCost) || 0;
	const building_material = parseFloat(product.buildingMaterial) || 0;
	const profit_margin_percent = parseFloat(product.profitMargin) || 0;
	const discount_percent = parseFloat(product.discount) || 0;
	const shipping_cost = parseFloat(product.shippingCost) || 0;
	const subtotal = labour_cost + building_material;
	const shipping = subtotal * (shipping_cost / 100);
	const profit = subtotal * (profit_margin_percent / 100);
	const total_without_discount = subtotal + shipping + profit;
	const discounted_price = total_without_discount * (1 - discount_percent / 100);
	return discounted_price.toFixed(2);
};

const calculateModelPriceHelper = (model) => {
	if (!model || !model.modelProducts || !Array.isArray(model.modelProducts)) {
		return 0;
	}
	let totalPrice = 0;
	model.modelProducts.forEach(mp => {
		if (mp && mp.product) {
			const product = mp.product;
			if (product.buildingMaterial || product.labourCost) {
				const designPrice = calculateDiscountedDesignPriceHelper(product);
				totalPrice += parseFloat(designPrice) || 0;
			} else if (product.price) {
				totalPrice += parseFloat(product.price) || 0;
			}
		}
	});
	return totalPrice;
};

const calculateModelMRPHelper = (model) => {
	if (!model || !model.modelProducts || !Array.isArray(model.modelProducts)) {
		return 0;
	}
	let totalMRP = 0;
	model.modelProducts.forEach(mp => {
		if (mp && mp.product) {
			const product = mp.product;
			if (product.buildingMaterial || product.labourCost) {
				const designMRP = calculateDesignMRPHelper(product);
				totalMRP += parseFloat(designMRP) || 0;
			} else if (product.price) {
				totalMRP += parseFloat(product.price) || 0;
			}
		}
	});
	return totalMRP;
};

// Model Card Component with Carousel (for subcategory list)
const ModelCard = ({ model, productImages, isSelected, onClick }) => {
	const [emblaRef, emblaApi] = useEmblaCarousel(
		{ loop: productImages.length > 1, align: "start" },
		productImages.length > 1 ? [Autoplay({ delay: 3000, stopOnInteraction: false })] : []
	);

	const [selectedIndex, setSelectedIndex] = useState(0);

	const onSelect = useCallback(() => {
		if (!emblaApi) return;
		setSelectedIndex(emblaApi.selectedScrollSnap());
	}, [emblaApi]);

	useEffect(() => {
		if (!emblaApi) return;
		onSelect();
		emblaApi.on("select", onSelect);
		return () => {
			emblaApi.off("select", onSelect);
		};
	}, [emblaApi, onSelect]);

	return (
		<button
			className={`${styles.subcategoryCard} ${isSelected ? styles.active : ""}`}
			onClick={onClick}
		>
			{productImages.length > 0 ? (
				<div className={styles.modelCardImageContainer} ref={emblaRef}>
					<div className={styles.modelCardImageWrapper}>
						{productImages.map((imageUrl, index) => (
							<div key={index} className={styles.modelCardImageSlide}>
								<img
									src={imageUrl}
									alt={`${model.name} - Product ${index + 1}`}
									className={styles.subcategoryCardImage}
								/>
							</div>
						))}
					</div>
					{productImages.length > 1 && (
						<div className={styles.modelCardDots}>
							{productImages.map((_, index) => (
								<span
									key={index}
									className={`${styles.modelCardDot} ${index === selectedIndex ? styles.modelCardDotActive : ""
										}`}
								/>
							))}
						</div>
					)}
				</div>
			) : (
				<div className={styles.subcategoryCardImage} style={{ backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
					<span>{model.name[0]}</span>
				</div>
			)}
			<span className={styles.subcategoryCardName}>
				{model.name}
			</span>
			{/* Display model price */}
			{(() => {
				const modelPrice = calculateModelPriceHelper(model);
				const modelMRP = calculateModelMRPHelper(model);
				const hasDiscount = modelPrice < modelMRP;

				if (modelPrice > 0) {
					return (
						<div style={{ marginTop: 8, fontSize: 14 }}>
							{hasDiscount ? (
								<div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
									<span style={{ textDecoration: 'line-through', color: '#999', fontSize: 12 }}>₹{parseFloat(modelMRP).toFixed(2)}</span>
									<span style={{ color: '#4f46e5', fontWeight: 600 }}>₹{parseFloat(modelPrice).toFixed(2)}</span>
								</div>
							) : (
								<span style={{ color: '#4f46e5', fontWeight: 600 }}>₹{parseFloat(modelPrice).toFixed(2)}</span>
							)}
						</div>
					);
				}
				return null;
			})()}
		</button>
	);
};

// Model Image Carousel Component (for product list)
const ModelImageCarousel = ({ productImages, modelName }) => {
	const [emblaRef, emblaApi] = useEmblaCarousel(
		{ loop: productImages.length > 1, align: "start" },
		productImages.length > 1 ? [Autoplay({ delay: 3000, stopOnInteraction: false })] : []
	);

	const [selectedIndex, setSelectedIndex] = useState(0);

	const onSelect = useCallback(() => {
		if (!emblaApi) return;
		setSelectedIndex(emblaApi.selectedScrollSnap());
	}, [emblaApi]);

	useEffect(() => {
		if (!emblaApi) return;
		onSelect();
		emblaApi.on("select", onSelect);
		return () => {
			emblaApi.off("select", onSelect);
		};
	}, [emblaApi, onSelect]);

	useEffect(() => {
		if (emblaApi && productImages.length > 0) {
			emblaApi.reInit();
		}
	}, [emblaApi, productImages]);

	if (productImages.length === 0) {
		return <div className={styles.placeholderImage}>No Image Available</div>;
	}

	return (
		<div
			className={styles.modelCardImageContainer}
			ref={emblaRef}
			style={{
				width: '100%',
				height: '100%',
				position: 'relative',
				overflow: 'hidden',
				borderRadius: '8px'
			}}
		>
			<div
				className={styles.modelCardImageWrapper}
				style={{
					display: 'flex',
					height: '100%'
				}}
			>
				{productImages.map((imageUrl, index) => (
					<div
						key={index}
						className={styles.modelCardImageSlide}
						style={{
							flex: '0 0 100%',
							minWidth: 0,
							position: 'relative'
						}}
					>
						<img
							src={imageUrl}
							alt={`${modelName} - Product ${index + 1}`}
							className={styles.productImage}
							style={{
								width: '100%',
								height: '100%',
								objectFit: 'cover',
								display: 'block'
							}}
							onError={(e) => {
								console.error("Image failed to load:", imageUrl);
								e.target.style.display = 'none';
							}}
						/>
					</div>
				))}
			</div>
			{productImages.length > 1 && (
				<div
					className={styles.modelCardDots}
					style={{
						position: 'absolute',
						bottom: '10px',
						left: '50%',
						transform: 'translateX(-50%)',
						display: 'flex',
						gap: '6px',
						zIndex: 10
					}}
				>
					{productImages.map((_, index) => (
						<span
							key={index}
							className={`${styles.modelCardDot} ${index === selectedIndex ? styles.modelCardDotActive : ""
								}`}
							style={{
								width: '8px',
								height: '8px',
								borderRadius: '50%',
								backgroundColor: index === selectedIndex ? '#4f46e5' : 'rgba(255, 255, 255, 0.5)',
								cursor: 'pointer',
								transition: 'background-color 0.3s'
							}}
						/>
					))}
				</div>
			)}
		</div>
	);
};

// Category information mapping for Price Includes and How it Works
const categoryInfoMap = {
	'painting': {
		priceIncludes: [
			'All materials & labour cost',
			'Painting of walls for calculated area',
			'Packing & masking of furniture and surroundings',
			'Post-service cleaning',
			'1 coat of primer + 2 coats of paint',
			'Premium original paints from Asian Paints, Berger, or Dulux'
		],
		howItWorks: [
			{
				title: 'Builder Genie\'s Step-by-Step Guide to Painting a Wall Like a Pro',
				steps: [
					{ title: 'Step 1: Prepare the Space' },
					{ title: 'Step 2: Clean and Repair the Wall' },
					{ title: 'Step 3: Prime the Wall' },
					{ title: 'Step 4: Start Painting' },
					{ title: 'Step 5: Let It Dry & Clean Up' }
				]
			},
			{
				title: 'How to Paint a Fresh POP Wall – Step-by-Step by Builder Genie',
				steps: [
					{ title: 'Step 1: Let the POP Cure Completely' },
					{ title: 'Step 2: Sand the Surface' },
					{ title: 'Step 3: Apply a Primer Coat' },
					{ title: 'Step 4: Putty Application (Optional but Recommended)' },
					{ title: 'Step 5: Apply Final Primer Coat' },
					{ title: 'Step 6: Start Painting' }
				]
			},
			{
				title: 'How to Paint an Existing Wall with Dampness',
				steps: [
					{ title: 'Step 1: Identify the Source of Dampness' },
					{ title: 'Step 2: Remove Affected Material' },
					{ title: 'Step 3: Apply a Damp-Proof Base Treatment' },
					{ title: 'Step 4: Re-Skim with Putty (Optional)' },
					{ title: 'Step 5: Apply Primer' },
					{ title: 'Step 6: Start Painting' }
				]
			},
			{
				title: 'How to Paint an Existing Wall (No Dampness)?',
				steps: [
					{ title: '🪜 Step 1: Surface Inspection & Cleaning' },
					{ title: '🔧 Step 2: Minor Repairs & Sanding' },
					{ title: '🎨 Step 3: Primer Application' },
					{ title: '🖌️ Step 4: Painting Time!' }
				]
			}
		]
	},
	'false ceiling': {
		priceIncludes: [
			'All materials & labour cost',
			'False ceiling installation for calculated area',
			'POP / PVC / Gypsum board structure & framework',
			'Level alignment & proper finishing',
			'Cut-outs for lights, fans & fixtures (standard points)',
			'Joint treatment & smooth surface finish',
			'Minor surface touch-ups',
			'Packing & masking of furniture and surrounding areas',
			'Post-service cleaning',
			'Fixed / miscellaneous cost includes painting & electrical expenses'
		],
		howItWorks: [
			{
				title: '🔨 POP Ceiling Installation Process',
				steps: [
					{ title: 'Design Finalization', description: 'Confirm layout, ceiling height & lighting placements.' },
					{ title: 'Framework Installation', description: 'Fit GI channels to create ceiling structure.' },
					{ title: 'Board/Mesh Fixing', description: 'Attach mesh or boards to the frame securely.' },
					{ title: 'POP Application', description: 'Apply POP mixture smoothly over the entire surface.' },
					{ title: 'Drying & Sanding', description: 'Let it dry fully, then sand for a smooth finish.' },
					{ title: 'Painting & Final Touches', description: 'Apply primer, paint, and install lights.' }
				]
			},
			{
				title: '🔨 Gypsum Ceiling Installation Process',
				steps: [
					{ title: 'Design Finalization', description: 'Confirm ceiling layout and lighting points.' },
					{ title: 'Frame Installation', description: 'Fix GI metal channels to create the ceiling structure.' },
					{ title: 'Board Fixing', description: 'Attach gypsum boards securely to the frame.' },
					{ title: 'Joint Finishing', description: 'Tape and smooth all joints for a seamless look.' },
					{ title: 'Painting & Fixtures', description: 'Apply primer, paint, and install lighting and accessories.' }
				]
			},
			{
				title: '✨ PVC Ceiling Installation Process',
				steps: [
					{ title: 'Site Measurement and Design Finalization' },
					{ title: 'Installation of Frame (Wood or GI Channels)' },
					{ title: 'Fixing PVC Panels with Proper Alignment' },
					{ title: 'Finishing with Edge Trims and Sealing' },
					{ title: 'Cutouts and Installation of Lights and Fixtures' }
				]
			}
		]
	},
	'flooring': {
		priceIncludes: [
			'All materials & labour cost',
			'Tile & marble flooring installation for calculated area',
			'Surface preparation & level correction (if required)',
			'Cutting, alignment & precision finishing',
			'Packing & masking of furniture and surrounding areas',
			'Grouting & joint finishing',
			'Polishing & final finish (where applicable)',
			'Post-service cleaning',
			'High-quality adhesives, grouts & installation materials'
		],
		howItWorks: [
			{
				title: '🧱 Step-by-Step Guide: Installing Tiles with Cement & Dust',
				steps: [
					{ title: '🔧 Step 1: Surface Preparation' },
					{ title: '🔧 Step 2: Prepare the Dry Mix' },
					{ title: '🔧 Step 3: Spread the Dry Mix' },
					{ title: '🔧 Step 4: Laying Tiles' },
					{ title: '🔧 Step 5: Allow to Set' },
					{ title: '🔧 Step 6: Grouting & Cleaning' }
				]
			},
			{
				title: '🧱 Step-by-Step Guide: Installing Tiles with Tile Adhesive (Chemical Method)',
				steps: [
					{ title: '🔧 Step 1: Surface Preparation' },
					{ title: '🔧 Step 2: Mixing the Adhesive' },
					{ title: '🔧 Step 3: Applying the Adhesive' },
					{ title: '🔧 Step 4: Laying the Tiles' },
					{ title: '🔧 Step 5: Curing Time' },
					{ title: '🔧 Step 6: Grouting the Joints' }
				]
			}
		]
	},
	'door': {
		priceIncludes: [
			'All materials & labour cost',
			'Door installation for calculated area / quantity',
			'Laminated / CNC / Veneer door shutter',
			'Door frame (chowkhat) installation',
			'Hinges, fittings & alignment',
			'Lock & handle cut-outs (standard)',
			'Surface finishing & edge detailing',
			'Packing & masking of surrounding areas',
			'Post-service cleaning',
			'Fixed and Misc cost includes Normal Door Lock'
		],
		howItWorks: [
			{
				title: 'Making a Wooden Door with Flush Door and Laminate',
				steps: [
					{ title: '🔧 Step 1: Choose the Right Flush Door' },
					{ title: '🔧 Step 2: Cut and Smooth Edges' },
					{ title: '🔧 Step 3: Apply Edge Beading' },
					{ title: '🔧 Step 4: Laminate Cutting and Preparation' },
					{ title: '🔧 Step 5: Laminate Application' },
					{ title: '🔧 Step 6: Trimming and Finishing' },
					{ title: '🔧 Step 7: Fittings & Hardware' }
				]
			},
			{
				title: 'CNC-Carved Flush Door with Paint Finish',
				steps: [
					{ title: '🔧 Step 1: Select the Flush Door' },
					{ title: '🔧 Step 2: Fix Beading to Edges' },
					{ title: '🔧 Step 3: CNC Design Carving' },
					{ title: '🔧 Step 4: Surface Cleaning & Sanding' },
					{ title: '🔧 Step 5: Apply Wood Filler' },
					{ title: '🔧 Step 6: Priming' },
					{ title: '🔧 Step 7: Paint Application' },
					{ title: '🔧 Step 8: Hardware Installation' }
				]
			},
			{
				title: 'Flush Door + Veneer + Polish Finish',
				steps: [
					{ title: '🔧 Step 1: Select & Prepare the Flush Door' },
					{ title: '🔧 Step 2: Edge Banding' },
					{ title: '🔧 Step 3: Cut and Dry-Fit Veneer' },
					{ title: '🔧 Step 4: Veneer Application' },
					{ title: '🔧 Step 5: Trimming & Finishing Edges' },
					{ title: '🔧 Step 6: Fill Joints & Sanding' },
					{ title: '🔧 Step 7: Polish Application' }
				]
			}
		]
	},
	'wardrobe': {
		priceIncludes: [
			'All materials & labour cost',
			'Wardrobe installation for calculated area',
			'Carcass, shutters & internal structure',
			'Standard internal layout (shelves, hanging space, drawers as per design)',
			'Standard hardware fitting',
			'Edge banding & finishing',
			'Cut-outs for handles & fittings (standard)',
			'Packing & masking of surrounding areas',
			'Post-service cleaning',
			'Fixed / miscellaneous cost includes handles, locks, etc.'
		],
		howItWorks: [
			{
				title: 'Making a Wardrobe (Modular or Carpenter-Made)',
				steps: [
					{ title: '🪚 Step 1: Take Accurate Measurements' },
					{ title: '🧱 Step 2: Finalize Design Layout' },
					{ title: '🪵 Step 3: Select the Material' },
					{ title: '🧰 Step 4: Cut and Assemble the Carcass' },
					{ title: '🎨 Step 5: Apply Laminate / Veneer Finish' },
					{ title: '🚪 Step 6: Fix the Doors' },
					{ title: '🧺 Step 7: Install Drawers & Accessories' },
					{ title: '💡 Step 8: Finishing Touches' }
				]
			}
		]
	},
	'tv unit': {
		priceIncludes: [
			'All materials & labour cost',
			'TV unit installation for calculated area',
			'Base unit, wall panels & storage (as per selected design)',
			'Carcass, shutters & internal structure',
			'Standard hardware (hinges, channels, fittings)',
			'Cable management cut-outs (standard)',
			'Edge banding & surface finishing',
			'Packing & masking of surrounding areas',
			'Post-service cleaning'
		],
		howItWorks: [
			{
				title: 'How to Make a TV Unit',
				steps: [
					{ title: '🪚 Step 1: Measure the Wall Area' },
					{ title: '🧱 Step 2: Finalize the Design' },
					{ title: '🪵 Step 3: Material Cutting & Carcass Assembly' },
					{ title: '🎨 Step 4: Laminate / Veneer Finishing' },
					{ title: '🔩 Step 5: Fit Hardware and Accessories' },
					{ title: '🔧 Step 6: Mount the Unit' },
					{ title: '✨ Step 7: Final Finishing' }
				]
			}
		]
	},
	'window': {
		priceIncludes: [
			'All materials & labour cost',
			'Window installation for calculated area / quantity',
			'UPVC / Aluminum / Wooden frame installation (as per selected design)',
			'Glass panel fitting (standard thickness)',
			'Locks, handles & hinges (standard hardware)',
			'Alignment, leveling & proper finishing',
			'Packing & masking of surrounding areas',
			'Post-service cleaning',
			'Fixed / miscellaneous cost includes standard hardware like handles, locks, and fittings'
		],
		howItWorks: [
			{
				title: 'Window Installation Process',
				steps: [
					{ title: '1. Site Measurement & Opening Inspection' },
					{ title: '2. Window Frame Preparation' },
					{ title: '3. Positioning the Frame' },
					{ title: '4. Frame Fixing' },
					{ title: '5. Gap Filling & Sealing' },
					{ title: '6. Shutter / Sash Installation' },
					{ title: '7. Glass Installation (If Not Pre-Fitted)' },
					{ title: '8. Hardware Installation' },
					{ title: '9. Finishing & Cleaning' },
					{ title: '10. Final Quality Check' }
				]
			}
		]
	},
	'kitchen work': {
		priceIncludes: [
			'All materials & labour cost',
			'Kitchen setup for calculated area',
			'Base & wall cabinets (as per selected design)',
			'Carcass, shutters & internal fittings',
			'Standard hardware (hinges, channels, handles)',
			'Basic countertop installation',
			'Cut-outs for sink, hob & chimney (standard)',
			'Packing & masking of surrounding areas',
			'Post-service cleaning',
			'❌ Chimney, hob & sink not included'
		],
		howItWorks: [
			{
				title: 'Kitchen Work Installation Process',
				steps: [
					{ title: '📐 Step 1: Site Measurement & Design Finalization' },
					{ title: '🧱 Step 2: Civil, Electrical & Plumbing Readiness' },
					{ title: '🪚 Step 3: Base Unit Installation' },
					{ title: '🧰 Step 4: Wall Unit Installation' },
					{ title: '🪨 Step 5: Countertop Installation' },
					{ title: '🚰 Step 6: Plumbing & Appliance Fitting' },
					{ title: '⚡ Step 7: Electrical & Lighting Setup' },
					{ title: '🔍 Step 8: Final Alignment & Quality Check' },
					{ title: '🧹 Step 9: Cleaning & Handover' }
				]
			}
		]
	},
	'wall decor': {
		priceIncludes: [
			'All materials & labour cost',
			'Wall décor installation for calculated area',
			'Wallpaper application or wall panel installation (as per selected design)',
			'Surface preparation & smoothing',
			'Cutting, alignment & precise finishing',
			'Edge treatment & joint finishing',
			'Packing & masking of furniture and surrounding areas',
			'Post-service cleaning',
			'Fixed / miscellaneous cost includes standard adhesives, nails, and fittings'
		],
		howItWorks: [
			{
				title: 'Wallpaper Installation Process',
				steps: [
					{ title: '1️⃣ Wall Surface Preparation' },
					{ title: '2️⃣ Wallpaper Planning & Marking' },
					{ title: '3️⃣ Adhesive Application' },
					{ title: '4️⃣ Wallpaper Fixing' },
					{ title: '5️⃣ Trimming & Edge Finishing' },
					{ title: '6️⃣ Drying & Final Check' }
				]
			},
			{
				title: '🧱 Step-by-Step Guide: Wall Moulding Installation',
				steps: [
					{ title: '1️⃣ Design Layout & Marking' },
					{ title: '2️⃣ Surface Preparation' },
					{ title: '3️⃣ Moulding Cutting' },
					{ title: '4️⃣ Moulding Fixing' },
					{ title: '5️⃣ Gap Filling & Joint Finishing' },
					{ title: '6️⃣ Painting & Finishing' }
				]
			},
			{
				title: '🪵 Step-by-Step Guide: Wall Panelling Installation',
				steps: [
					{ title: '1️⃣ Wall Inspection & Measurement' },
					{ title: '2️⃣ Surface Preparation' },
					{ title: '3️⃣ Layout Planning & Marking' },
					{ title: '4️⃣ Sub-Frame / Batten Installation (If Required)' },
					{ title: '5️⃣ Panel Cutting & Dry Fit' },
					{ title: '6️⃣ Panel Fixing' },
					{ title: '7️⃣ Joint & Edge Finishing' },
					{ title: '8️⃣ Final Finish' },
					{ title: '9️⃣ Final Quality Check & Handover' }
				]
			}
		]
	},
	'bathroom work': {
		priceIncludes: [
			'All materials & labour cost',
			'Bathroom installation / renovation for calculated area',
			'Wall & floor tile laying (as per selected design)',
			'Professional grouting & sealing for tiles',
			'Packing & masking of surrounding areas if required',
			'Post-service cleaning',
			'Fixed / miscellaneous cost includes Handling and Labour costs',
			'Countertop, vanity & additional accessories installation if selected in the add-on section',
			'❌ Shower area / partition installation not included'
		],
		howItWorks: []
	},
	'electrical work': {
		priceIncludes: [
			'All materials & labour cost',
			'Electrical wiring for calculated area',
			'Switches, sockets & basic fittings installation',
			'Lighting point connections (standard points)',
			'Circuit testing & safety checks',
			'Packing & masking of surrounding areas (where required)',
			'Post-service cleaning',
			'Fixed / miscellaneous cost includes standard accessories like MCBs, switches, sockets, and wiring clips'
		],
		howItWorks: []
	}
};

// Helper function to get category info
const getCategoryInfo = (categoryName) => {
	if (!categoryName) return null;
	const lowerName = categoryName.toLowerCase();

	// Try exact match first
	if (categoryInfoMap[lowerName]) {
		return categoryInfoMap[lowerName];
	}

	// Try partial match
	for (const [key, value] of Object.entries(categoryInfoMap)) {
		if (lowerName.includes(key) || key.includes(lowerName)) {
			return value;
		}
	}

	// Default fallback for any other category
	return {
		priceIncludes: [
			'All materials & labour cost',
			'Kitchen setup for calculated area',
			'Base & wall cabinets (as per selected design)',
			'Carcass, shutters & internal fittings',
			'Standard hardware (hinges, channels, handles)',
			'Basic countertop installation',
			'Cut-outs for sink, hob & chimney (standard)',
			'Packing & masking of surrounding areas',
			'Post-service cleaning',
			'❌ Chimney, hob & sink not included'
		],
		howItWorks: [
			{
				title: 'Builder Genie\'s Professional Execution Process',
				steps: [
					{ title: '📐 Step 1: Site Measurement & Design Finalization' },
					{ title: '🧱 Step 2: Civil, Electrical & Plumbing Readiness' },
					{ title: '🪚 Step 3: Base Unit Installation' },
					{ title: '🧰 Step 4: Wall Unit Installation' },
					{ title: '🪨 Step 5: Countertop Installation' },
					{ title: '🚰 Step 6: Plumbing & Appliance Fitting' },
					{ title: '⚡ Step 7: Electrical & Lighting Setup' },
					{ title: '🔍 Step 8: Final Alignment & Quality Check' },
					{ title: '🧹 Step 9: Cleaning & Handover' }
				]
			}
		]
	};
};

// Generic Custom Dropdown Component
const CustomDropdown = ({ value, onChange, options, placeholder, customAllowed = false }) => {
	const [isOpen, setIsOpen] = useState(false);

	const getDisplayValue = () => {
		if (!value) return placeholder;
		if (value === 'custom') return 'Custom Size';
		const selectedOption = options.find(opt => (opt.id === value || opt.value === value));
		return selectedOption ? (selectedOption.name || selectedOption.label) : value;
	};

	return (
		<div className={styles.customDropdownContainer} style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
			<div
				className={styles.configSelect}
				style={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					cursor: 'pointer',
					padding: '10px 14px',
					border: '1px solid #ccc',
					borderRadius: '6px',
					background: '#fff',
					minHeight: '48px'
				}}
				onClick={() => setIsOpen(!isOpen)}
			>
				{value ? (
					<span style={{ fontWeight: 500 }}>
						{getDisplayValue()}
					</span>
				) : (
					<span style={{ color: '#666' }}>{placeholder}</span>
				)}
				<span style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', fontSize: '12px', color: '#666' }}>▼</span>
			</div>

			{isOpen && (
				<div style={{
					position: 'absolute',
					top: '100%',
					left: 0,
					right: 0,
					background: '#fff',
					border: '1px solid #ccc',
					borderRadius: '6px',
					boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
					marginTop: '4px',
					zIndex: 100,
					maxHeight: '300px',
					overflowY: 'auto'
				}}>
					{options.map((opt) => {
						const optValue = opt.id || opt.value;
						const optLabel = opt.name || opt.label;
						return (
							<div
								key={optValue}
								style={{
									padding: '10px 14px',
									cursor: 'pointer',
									background: value === optValue ? '#f0f4f8' : 'transparent',
									borderBottom: '1px solid #eee'
								}}
								onClick={() => {
									onChange({ target: { value: optValue } });
									setIsOpen(false);
								}}
							>
								<span style={{ fontWeight: value === optValue ? '600' : '400', fontSize: '15px' }}>
									{optLabel}
								</span>
							</div>
						);
					})}
					{customAllowed && (
						<div
							style={{
								padding: '10px 14px',
								cursor: 'pointer',
								background: value === 'custom' ? '#f0f4f8' : 'transparent',
							}}
							onClick={() => {
								onChange({ target: { value: 'custom' } });
								setIsOpen(false);
							}}
						>
							<span style={{ fontWeight: value === 'custom' ? '600' : '400', fontSize: '15px' }}>
								Custom Size
							</span>
						</div>
					)}
				</div>
			)}
		</div>
	);
};

const CategoriesPageContent = () => {
	const { data, setProjectDetailsHandler } = useContext(BuilderGenieContext);
	const router = useRouter();
	const searchParams = useSearchParams();

	// Function to calculate MRP (design price without discount) - moved outside component for ModelCard access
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

	// Function to calculate model price (sum of all model product prices) - uses helper function
	const calculateModelPrice = (model) => {
		return calculateModelPriceHelper(model);
	};

	// Function to calculate model MRP (sum of all model product MRPs) - uses helper function
	const calculateModelMRP = (model) => {
		return calculateModelMRPHelper(model);
	};
	const [categories, setCategories] = useState([]);
	const [selectedCategory, setSelectedCategory] = useState(null);
	const [subcategories, setSubcategories] = useState([]);
	const [selectedSubcategory, setSelectedSubcategory] = useState(null);
	const [isSubcategoriesDropdownOpen, setIsSubcategoriesDropdownOpen] = useState(false);
	const [products, setProducts] = useState([]);
	const { cart, setCart } = useCart();
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		try {
			// Removed redundant local cart restoration as it is handled by CartContext

			// Also restore metadata
			const savedMetadata = localStorage.getItem('builderGenieCartMetadata');
			if (savedMetadata) {
				const metadata = JSON.parse(savedMetadata);
				if (metadata.bathroomArea) {
					setBathroomArea(metadata.bathroomArea.toString());
				}
				if (metadata.bathroomAreaUnit) {
					setBathroomAreaUnit(metadata.bathroomAreaUnit);
				}
				if (metadata.kitchenType) {
					setSelectedKitchenType(metadata.kitchenType);
				}
				if (metadata.woodType) {
					setSelectedWoodType(metadata.woodType);
				}
			}

			// Restore project details (rooms and area) from localStorage
			const savedProjectDetails = localStorage.getItem('builderGenieProjectDetails');
			if (savedProjectDetails) {
				try {
					const projectDetails = JSON.parse(savedProjectDetails);
					if (projectDetails.area || projectDetails.rooms) {
						setProjectDetailsHandler({
							area: projectDetails.area,
							rooms: projectDetails.rooms,
							originalArea: projectDetails.originalArea,
							areaUnit: projectDetails.areaUnit
						});
						console.log('Project details restored from localStorage:', projectDetails);
					}
				} catch (e) {
					console.error('Error parsing project details from localStorage:', e);
				}
			}
		} catch (e) {
			console.error('Error restoring cart from localStorage:', e);
		}
	}, []); // Run only on mount
	const [loadingSubcategories, setLoadingSubcategories] = useState(false);
	const [loadingProducts, setLoadingProducts] = useState(false);
	const [error, setError] = useState(null);
	const [addons, setAddons] = useState([]);
	const [selectedAddon, setSelectedAddon] = useState(null);
	const [addonProducts, setAddonProducts] = useState([]);
	const [loadingAddons, setLoadingAddons] = useState(false);
	const [loadingAddonProducts, setLoadingAddonProducts] = useState(false);
	const [models, setModels] = useState([]);
	const [loadingModels, setLoadingModels] = useState(false);
	const [selectedModel, setSelectedModel] = useState(null);

	// Mobile modal states
	const [showCalculationModal, setShowCalculationModal] = useState(false);
	const [showCartModal, setShowCartModal] = useState(false);

	// Notification state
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

	// Hide notification function
	const hideNotification = () => {
		setNotification(prev => ({ ...prev, show: false }));
	};

	// Form state from context with unit handling
	const [area, setArea] = useState(() => {
		// If area comes from context and there's an original area with unit, use that
		if (data?.projectDetails?.originalArea && data?.projectDetails?.areaUnit) {
			return data.projectDetails.originalArea.toString();
		}
		// Otherwise, if we have area in sq ft, display it as sq ft
		return data?.projectDetails?.area ? data.projectDetails.area.toString() : "";
	});
	const [areaUnit, setAreaUnit] = useState(() => {
		// Use the unit from context if available, otherwise default to sqft
		return data?.projectDetails?.areaUnit || "sqft";
	});
	const [rooms, setRooms] = useState(data?.projectDetails?.rooms || "");

	// Room-based service selection
	const [selectedRoom, setSelectedRoom] = useState("room_1");
	const [roomServices, setRoomServices] = useState({});

	// Selection states for different categories
	const [wallMakeoverSelections, setWallMakeoverSelections] = useState({});
	const [windowSelections, setWindowSelections] = useState({});
	const [falseCeilingSelections, setFalseCeilingSelections] = useState({});
	const [isFalseCeilingSizeDropdownOpen, setIsFalseCeilingSizeDropdownOpen] = useState(false);
	const [fabricationSelections, setFabricationSelections] = useState({});
	const [chawkhatSelections, setChawkhatSelections] = useState({});

	// Custom size states for all categories
	const [customSizes, setCustomSizes] = useState({
		wardrobe: {},
		tvunit: {},
		wallmakeover: {},
		window: {},
		falseceiling: {},
		door: {},
		fabrication: {},
		chawkhat: {}
	});

	// Generate room structure based on BHK count
	const generateRoomStructure = (bhkCount) => {
		const roomStructure = [];

		// Add bedrooms (Room 1, Room 2, etc.)
		for (let i = 1; i <= bhkCount; i++) {
			roomStructure.push({
				key: `room_${i}`,
				name: `Room ${i}`,
				type: 'bedroom'
			});
		}

		// Add common areas
		roomStructure.push({
			key: 'living_area',
			name: 'Living Area',
			type: 'living'
		});

		roomStructure.push({
			key: 'kitchen',
			name: 'Kitchen',
			type: 'kitchen'
		});

		return roomStructure;
	};

	// Category to room type mapping
	const getCategoryRoomMapping = (categoryName) => {
		const lowerCategoryName = categoryName?.toLowerCase() || '';

		if (lowerCategoryName.includes('wardrobe')) {
			return ['bedroom']; // Only bedrooms
		}
		if (lowerCategoryName.includes('tv unit') || lowerCategoryName.includes('tv')) {
			return ['bedroom', 'living']; // Bedrooms and living area
		}
		if (lowerCategoryName.includes('kitchen') || lowerCategoryName.includes('modular kitchen')) {
			return ['kitchen']; // Only kitchen
		}
		if (lowerCategoryName.includes('bathroom') || lowerCategoryName.includes('bath')) {
			return ['bathroom']; // Only bathrooms
		}
		// Default: all room types
		return ['bedroom', 'living', 'kitchen'];
	};

	// Get current room structure filtered by category
	const getCurrentRoomStructure = () => {
		if (isBathroomCategory()) {
			// For bathroom, generate bathroom structure
			return Array.from({ length: Math.max(parseInt(totalBathrooms) || 1, 1) }, (_, index) => ({
				key: `bathroom_${index + 1}`,
				name: `Bathroom ${index + 1}`,
				type: 'bathroom'
			}));
		} else {
			// For other categories, generate BHK structure filtered by category
			const allRooms = generateRoomStructure(parseInt(rooms) || 2);
			const allowedRoomTypes = getCategoryRoomMapping(selectedCategory?.name);

			return allRooms.filter(room => allowedRoomTypes.includes(room.type));
		}
	};


	// Helper: category names to show models for
	const MODEL_CATEGORY_NAMES = [
		"Bathroom Remoulding",
		"Bathroom Work",
		"Electrical Work"
	];

	// Helper function to check if category should show models
	const shouldShowModels = (categoryName) => {
		if (!categoryName) return false;
		const lowerName = categoryName.toLowerCase();
		return MODEL_CATEGORY_NAMES.some(name =>
			categoryName === name ||
			lowerName.includes('bathroom') && (lowerName.includes('remoulding') || lowerName.includes('work')) ||
			lowerName.includes('electrical')
		);
	};
	// Bathroom-specific state
	const [bathroomArea, setBathroomArea] = useState("");
	const [bathroomAreaUnit, setBathroomAreaUnit] = useState("sqft");
	const [bathroomsPerRoom, setBathroomsPerRoom] = useState(1);
	const [selectedWallSurface, setSelectedWallSurface] = useState(null);
	const [totalBathrooms, setTotalBathrooms] = useState(1);
	const [showAddBathroomModal, setShowAddBathroomModal] = useState(false);

	// Wall Surface category and subcategories state
	const [wallSurfaceCategory, setWallSurfaceCategory] = useState(null);
	const [wallSurfaceSubcategories, setWallSurfaceSubcategories] = useState([]);
	const [wallSurfaceProducts, setWallSurfaceProducts] = useState([]);
	const [loadingWallSurface, setLoadingWallSurface] = useState(false);

	// WC category and products state
	const [wcCategory, setWcCategory] = useState(null);
	const [wcProducts, setWcProducts] = useState([]);
	const [loadingWcProducts, setLoadingWcProducts] = useState(false);

	// Door-specific state
	const [doorsPerRoom, setDoorsPerRoom] = useState({
		room_1: 1,
		room_2: 1,
		room_3: 1,
		living_area: 1,
		kitchen: 1
	});
	const [selectedDoor, setSelectedDoor] = useState(1);
	const [showAddDoorModal, setShowAddDoorModal] = useState(false);

	// Wardrobe-specific state
	const [showWardrobeModal, setShowWardrobeModal] = useState(false);
	const [showSizeModal, setShowSizeModal] = useState(false);
	const [showProductModal, setShowProductModal] = useState(false);
	const [selectedWardrobeProduct, setSelectedWardrobeProduct] = useState(null);
	const [selectedWardrobeSubcategory, setSelectedWardrobeSubcategory] = useState(null);
	const [selectedWardrobeSize, setSelectedWardrobeSize] = useState(null);
	const [productSizes, setProductSizes] = useState({}); // Track selected size for each product

	// Wall Makeover-specific state
	const [showWallMakeoverModal, setShowWallMakeoverModal] = useState(false);
	const [showWallSizeModal, setShowWallSizeModal] = useState(false);
	const [showWallProductModal, setShowWallProductModal] = useState(false);
	const [selectedWallMakeoverProduct, setSelectedWallMakeoverProduct] = useState(null);
	const [selectedWallMakeoverSubcategory, setSelectedWallMakeoverSubcategory] = useState(null);
	const [selectedWallMakeoverSize, setSelectedWallMakeoverSize] = useState(null);

	// Wall Decor area dialog state
	const [showWallDecorAreaDialog, setShowWallDecorAreaDialog] = useState(false);
	const [wallDecorLength, setWallDecorLength] = useState("");
	const [wallDecorBreadth, setWallDecorBreadth] = useState("");
	const [wallDecorArea, setWallDecorArea] = useState("");
	const [wallDecorAreaUnit, setWallDecorAreaUnit] = useState("sqft");

	// Kitchen-specific state
	const [kitchenArea, setKitchenArea] = useState("");
	const [kitchenAreaUnit, setKitchenAreaUnit] = useState("sqft");
	const [selectedKitchenType, setSelectedKitchenType] = useState("Normal Kitchen");
	const [selectedWoodType, setSelectedWoodType] = useState(""); // For Wardrobe and Kitchen Work

	// Category-specific size and configuration state
	const [categoryConfig, setCategoryConfig] = useState({
		bathroom: {
			selectedSize: '',
			customArea: '',
			customAreaUnit: 'sqft'
		},
		paint: {
			calculatedArea: 0
		},
		flooring: {
			calculatedArea: 0
		},
		tvunit: {
			lengthType: 'short', // 'short' or 'long'
			calculatedArea: 0,
			unitCount: 0
		},
		wardrobe: {
			lengthType: 'long', // 'short' or 'long'
			calculatedArea: 0,
			unitCount: 0
		},
		door: {
			doorSizes: {}, // roomKey_doorNumber: sizeId
			calculatedArea: 0,
			totalDoors: 0
		},
		kitchen: {
			calculatedArea: 0
		},
		wallmakeover: {
			calculatedArea: 0,
			unitCount: 0
		},
		walldecor: {
			calculatedArea: 0,
			unitCount: 0
		},
		window: {
			calculatedArea: 0,
			unitCount: 0
		},
		falseceiling: {
			calculatedArea: 0,
			unitCount: 0
		},
		electrical: {
			calculatedArea: 0
		},
		fabrication: {
			calculatedArea: 0,
			unitCount: 0
		},
		chawkhat: {
			calculatedArea: 0,
			unitCount: 0
		}
	});

	// TV Unit specific state
	const [tvUnitLengthType, setTvUnitLengthType] = useState('short'); // 'short' or 'long'

	// Door specific state
	const [doorConfigurations, setDoorConfigurations] = useState({}); // roomKey: { doorCount: number, doorSizes: {} }

	// Wardrobe specific state
	const [wardrobeLengthType, setWardrobeLengthType] = useState('long'); // 'short' or 'long'

	// Individual size selections for each subcategory/room combination
	const [individualSizes, setIndividualSizes] = useState({});

	// Individual door sizes - each door in each room has its own size
	const [doorSizes, setDoorSizes] = useState({});

	// Size options for different categories
	const sizeOptions = {
		wardrobe: {
			short: [
				{ id: '4x3', name: '4 x 3 ft', area: 12 },
				{ id: '5x3', name: '5 x 3 ft', area: 15 },
				{ id: '6x3', name: '6 x 3 ft', area: 18 },
				{ id: '7x3', name: '7 x 3 ft', area: 21 },
				{ id: '8x4', name: '8 x 4 ft (Standard)', area: 32 }
			],
			long: [
				{ id: '9x9', name: '9 x 9 ft', area: 81 },
				{ id: '9x10', name: '9 x 10 ft', area: 90 },
				{ id: '9x11', name: '9 x 11 ft', area: 99 },
				{ id: '9x12', name: '9 x 12 ft', area: 108 },
				{ id: '10x10', name: '10 x 10 ft (Standard)', area: 100 }
			]
		},
		tvunit: {
			short: [
				{ id: '4x4', name: '4 x 4 ft', area: 16 },
				{ id: '4x5', name: '4 x 5 ft', area: 20 },
				{ id: '4x6', name: '4 x 6 ft', area: 24 },
				{ id: '4x7', name: '4 x 7 ft', area: 28 },
				{ id: '6x6', name: '6 x 6 ft (Standard)', area: 36 }
			],
			long: [
				{ id: '7x7', name: '7 x 7 ft', area: 49 },
				{ id: '7x8', name: '7 x 8 ft', area: 56 },
				{ id: '7x9', name: '7 x 9 ft', area: 63 },
				{ id: '9x10', name: '9 x 10 ft (Standard)', area: 90 }
			],
			wall2wall: [
				{ id: '7x7', name: '7 x 7 ft', area: 49 },
				{ id: '7x8', name: '7 x 8 ft', area: 56 },
				{ id: '7x9', name: '7 x 9 ft', area: 63 },
				{ id: '9x10', name: '9 x 10 ft (Standard)', area: 90 }
			]
		},
		door: [
			{ id: '7x2.5', name: '7 x 2.5 ft', area: 17.5 },
			{ id: '7x3', name: '7 x 3 ft', area: 21 },
			{ id: '7x3.5', name: '7 x 3.5 ft', area: 24.5 },
			{ id: '7x4', name: '7 x 4 ft', area: 28 },
			{ id: '8x2.5', name: '8 x 2.5 ft', area: 20 },
			{ id: '8x3', name: '8 x 3 ft (Standard)', area: 24 },
			{ id: '8x3.5', name: '8 x 3.5 ft', area: 28 },
			{ id: '8x4', name: '8 x 4 ft', area: 32 }
		],
		wallmakeover: [
			{ id: '5x9', name: '5 x 9 ft', area: 45 },
			{ id: '6x9', name: '6 x 9 ft', area: 54 },
			{ id: '7x9', name: '7 x 9 ft', area: 63 },
			{ id: '8x9', name: '8 x 9 ft', area: 72 },
			{ id: '9x9', name: '9 x 9 ft', area: 81 },
			{ id: '10x9', name: '10 x 9 ft', area: 90 },
			{ id: '11x9', name: '11 x 9 ft', area: 99 },
			{ id: '12x9', name: '12 x 9 ft', area: 108 },
			{ id: '13x9', name: '13 x 9 ft', area: 117 },
			{ id: '14x9', name: '14 x 9 ft', area: 126 },
			{ id: '15x9', name: '15 x 9 ft', area: 135 },
			{ id: '16x9', name: '16 x 9 ft', area: 144 },
			{ id: '17x9', name: '17 x 9 ft', area: 153 },
			{ id: '18x9', name: '18 x 9 ft', area: 162 }
		],
		window: [
			{ id: '1x2', name: '1 x 2 ft', area: 2 },
			{ id: '1x3', name: '1 x 3 ft', area: 3 },
			{ id: '1x4', name: '1 x 4 ft', area: 4 },
			{ id: '1x5', name: '1 x 5 ft', area: 5 },
			{ id: '2x2', name: '2 x 2 ft', area: 4 },
			{ id: '2x3', name: '2 x 3 ft', area: 6 },
			{ id: '2x4', name: '2 x 4 ft', area: 8 },
			{ id: '2x5', name: '2 x 5 ft', area: 10 },
			{ id: '2x6', name: '2 x 6 ft', area: 12 },
			{ id: '3x3', name: '3 x 3 ft', area: 9 },
			{ id: '3x4', name: '3 x 4 ft', area: 12 },
			{ id: '3x5', name: '3 x 5 ft', area: 15 },
			{ id: '3x6', name: '3 x 6 ft', area: 18 },
			{ id: '3x7', name: '3 x 7 ft', area: 21 },
			{ id: '4x4', name: '4 x 4 ft', area: 16 },
			{ id: '4x5', name: '4 x 5 ft', area: 20 },
			{ id: '4x6', name: '4 x 6 ft', area: 24 },
			{ id: '4x7', name: '4 x 7 ft', area: 28 },
			{ id: '5x5', name: '5 x 5 ft', area: 25 },
			{ id: '5x6', name: '5 x 6 ft', area: 30 },
			{ id: '5x7', name: '5 x 7 ft', area: 35 },
			{ id: '6x6', name: '6 x 6 ft', area: 36 },
			{ id: '6x7', name: '6 x 7 ft', area: 42 },
			{ id: '7x7', name: '7 x 7 ft', area: 49 }
		],
		falseceiling: [
			{ id: '9x9', name: '9 x 9 ft', area: 81 },
			{ id: '9x10', name: '9 x 10 ft', area: 90 },
			{ id: '9x11', name: '9 x 11 ft', area: 99 },
			{ id: '9x12', name: '9 x 12 ft', area: 108 },
			{ id: '9x13', name: '9 x 13 ft', area: 117 },
			{ id: '9x14', name: '9 x 14 ft', area: 126 },
			{ id: '9x15', name: '9 x 15 ft', area: 135 },
			{ id: '9x16', name: '9 x 16 ft', area: 144 },
			{ id: '9x17', name: '9 x 17 ft', area: 153 },
			{ id: '10x10', name: '10 x 10 ft', area: 100 },
			{ id: '10x11', name: '10 x 11 ft', area: 110 },
			{ id: '10x12', name: '10 x 12 ft', area: 120 },
			{ id: '10x13', name: '10 x 13 ft', area: 130 },
			{ id: '10x14', name: '10 x 14 ft', area: 140 },
			{ id: '10x15', name: '10 x 15 ft', area: 150 },
			{ id: '10x16', name: '10 x 16 ft', area: 160 },
			{ id: '11x11', name: '11 x 11 ft (1BHK Standard)', area: 121 },
			{ id: '11x12', name: '11 x 12 ft', area: 132 },
			{ id: '11x13', name: '11 x 13 ft', area: 143 },
			{ id: '11x14', name: '11 x 14 ft', area: 154 },
			{ id: '11x15', name: '11 x 15 ft', area: 165 },
			{ id: '11x16', name: '11 x 16 ft', area: 176 },
			{ id: '12x12', name: '12 x 12 ft (2BHK Standard)', area: 144 },
			{ id: '12x13', name: '12 x 13 ft', area: 156 },
			{ id: '12x14', name: '12 x 14 ft', area: 168 },
			{ id: '12x15', name: '12 x 15 ft', area: 180 },
			{ id: '12x16', name: '12 x 16 ft', area: 192 },
			{ id: '13x13', name: '13 x 13 ft (3BHK Standard)', area: 169 },
			{ id: '13x14', name: '13 x 14 ft', area: 182 },
			{ id: '13x15', name: '13 x 15 ft', area: 195 },
			{ id: '13x16', name: '13 x 16 ft', area: 208 },
			{ id: '14x14', name: '14 x 14 ft (4BHK Standard)', area: 196 },
			{ id: '14x15', name: '14 x 15 ft', area: 210 },
			{ id: '14x16', name: '14 x 16 ft', area: 224 },
			{ id: '15x15', name: '15 x 15 ft', area: 225 },
			{ id: '15x16', name: '15 x 16 ft', area: 240 },
			{ id: '16x16', name: '16 x 16 ft', area: 256 }
		],
		fabrication: [
			{ id: '2x2', name: '2 x 2 ft', area: 4 },
			{ id: '2x3', name: '2 x 3 ft', area: 6 },
			{ id: '2x4', name: '2 x 4 ft', area: 8 },
			{ id: '3x3', name: '3 x 3 ft', area: 9 },
			{ id: '3x4', name: '3 x 4 ft', area: 12 },
			{ id: '3x5', name: '3 x 5 ft', area: 15 },
			{ id: '4x4', name: '4 x 4 ft', area: 16 },
			{ id: '4x5', name: '4 x 5 ft', area: 20 },
			{ id: '4x6', name: '4 x 6 ft', area: 24 },
			{ id: '5x5', name: '5 x 5 ft', area: 25 },
			{ id: '5x6', name: '5 x 6 ft', area: 30 },
			{ id: '6x6', name: '6 x 6 ft', area: 36 },
			{ id: '6x8', name: '6 x 8 ft', area: 48 },
			{ id: '8x8', name: '8 x 8 ft', area: 64 },
			{ id: '10x10', name: '10 x 10 ft', area: 100 }
		],
		chawkhat: [
			{ id: '2x3', name: '2 x 3 ft', area: 6 },
			{ id: '2x4', name: '2 x 4 ft', area: 8 },
			{ id: '2x5', name: '2 x 5 ft', area: 10 },
			{ id: '2x6', name: '2 x 6 ft', area: 12 },
			{ id: '3x3', name: '3 x 3 ft', area: 9 },
			{ id: '3x4', name: '3 x 4 ft', area: 12 },
			{ id: '3x5', name: '3 x 5 ft', area: 15 },
			{ id: '3x6', name: '3 x 6 ft', area: 18 },
			{ id: '4x4', name: '4 x 4 ft', area: 16 },
			{ id: '4x5', name: '4 x 5 ft', area: 20 },
			{ id: '4x6', name: '4 x 6 ft', area: 24 },
			{ id: '5x5', name: '5 x 5 ft', area: 25 },
			{ id: '5x6', name: '5 x 6 ft', area: 30 },
			{ id: '6x6', name: '6 x 6 ft', area: 36 }
		]
	};

	// Convert area to square feet based on selected unit
	const convertToSqFt = (value, unit) => {
		if (!value || isNaN(value)) return 0;
		const numValue = parseFloat(value);
		return unit === "sqyard" ? numValue * 9 : numValue; // 1 sq yard = 9 sq ft
	};

	// Dynamic area calculation based on formulas
	const calculateDynamicArea = (categoryName, bhkCount, houseAreaSqFt) => {
		const category = categoryName?.toLowerCase() || '';
		const bhk = parseInt(bhkCount) || 1;
		const houseArea = parseFloat(houseAreaSqFt) || 900;

		if (category.includes('tile') || category.includes('flooring') || category.includes('floor')) {
			// Tile work = House area + (30% of house area)
			return Math.round(houseArea + (houseArea * 0.3));
		}

		if (category.includes('paint') || category.includes('painting')) {
			// Paint area = house carpet area * 3 (standard thumb rule for walls + ceiling approx)
			return Math.round(houseArea * 3);
		}

		if (category.includes('kitchen')) {
			// Kitchen area based on BHK
			const kitchenAreas = {
				1: 40,
				2: 80,
				3: 120,
				4: 160,
				5: 200
			};
			return kitchenAreas[Math.min(bhk, 5)] || 40;
		}

		if (category.includes('tv unit') || category.includes('tv')) {
			// TV Unit area = Number of BHK * Standard size per unit
			const standardSize = tvUnitLengthType === 'long' ? 90 : 36;
			return bhk * standardSize;
		}

		if (category.includes('wardrobe')) {
			if (selectedSubcategory && selectedRoom) {
				const wardrobeType = getTypeFromSubcategory(selectedSubcategory.name);
				const sizeId = getIndividualSize(selectedCategory.name, selectedSubcategory.id, selectedRoom);
				const sizeObj = wardrobeSizeOptions[wardrobeType].find(s => s.id === sizeId);
				if (sizeObj) return bhk * sizeObj.area;
			}
			// fallback
			return bhk * (wardrobeLengthType === 'long' ? 100 : 32);
		}

		if (category.includes('door')) {
			// Door area = Sum of all door sizes
			let totalArea = 0;
			const defaultDoorSize = 21; // Default door size in sq ft

			// Calculate total doors based on BHK
			const doorCounts = {
				1: 3,
				2: 5,
				3: 7,
				4: 9,
				5: 11
			};
			const totalDoors = doorCounts[Math.min(bhk, 5)] || 3;

			// For now, use default size for all doors
			// This will be updated when user selects specific door sizes
			return totalDoors * defaultDoorSize;
		}

		if (category.includes('wall makeover')) {
			// Calculate total area from wall makeover selections
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = wallMakeoverSelections[room.key];
				if (selection && selection.sizeId) {
					if (selection.sizeId === 'custom' && selection.customSize) {
						totalArea += selection.customSize.area;
					} else {
						const sizeObj = sizeOptions.wallmakeover.find(s => s.id === selection.sizeId);
						if (sizeObj) {
							totalArea += sizeObj.area;
						}
					}
				}
			});
			// If no specific sizes selected, use default calculation based on BHK
			if (totalArea === 0) {
				// Default wall area calculation: BHK * 90 sq ft per room
				return bhk * 90;
			}
			return totalArea;
		}

		if (category.includes('wall decor')) {
			// Use wall decor area state if available, otherwise fallback to BHK-based
			if (wallDecorArea && !isNaN(wallDecorArea)) {
				return parseFloat(wallDecorArea);
			}
			return bhk * 40; // Default 40 sq ft for wall decor per BHK
		}

		if (category.includes('window')) {
			// Calculate total area from window selections
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = windowSelections[room.key];
				if (selection && selection.sizeId) {
					const sizeObj = sizeOptions.window.find(s => s.id === selection.sizeId);
					if (sizeObj) {
						totalArea += sizeObj.area;
					}
				}
			});

			// If no specific sizes selected, use default calculation based on BHK
			if (totalArea === 0) {
				// Default window area calculation: BHK * 12 sq ft per room
				return bhk * 12;
			}

			return totalArea;
		}

		if (category.includes('false ceiling') || category.includes('ceiling')) {
			// Calculate total area from false ceiling selections
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = falseCeilingSelections[room.key];
				if (selection && selection.sizeId) {
					const sizeObj = sizeOptions.falseceiling.find(s => s.id === selection.sizeId);
					if (sizeObj) {
						totalArea += sizeObj.area;
					}
				}
			});

			// If no specific sizes selected, use default calculation based on BHK
			if (totalArea === 0) {
				// Default false ceiling area calculation based on BHK
				const defaultSizes = {
					1: 121, // 11x11
					2: 144, // 12x12
					3: 169, // 13x13
					4: 196  // 14x14
				};
				return defaultSizes[Math.min(bhk, 4)] || 121;
			}

			return totalArea;
		}

		if (category.includes('bathroom')) {
			if (bathroomArea && !isNaN(bathroomArea)) {
				return convertToSqFt(bathroomArea, bathroomAreaUnit);
			}
			return bhk * 40; // Default 40 sq ft per bathroom
		}

		if (category.includes('electrical')) {
			// Electrical work is typically based on total house area
			return houseArea;
		}

		if (category.includes('fabrication')) {
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = fabricationSelections[room.key];
				if (selection && selection.sizeId) {
					const sizeObj = sizeOptions.fabrication.find(s => s.id === selection.sizeId);
					if (sizeObj) totalArea += sizeObj.area;
				}
			});
			return totalArea > 0 ? totalArea : bhk * 20;
		}

		if (category.includes('chawkhat')) {
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = chawkhatSelections[room.key];
				if (selection && selection.sizeId) {
					const sizeObj = sizeOptions.chawkhat.find(s => s.id === selection.sizeId);
					if (sizeObj) totalArea += sizeObj.area;
				}
			});
			return totalArea > 0 ? totalArea : bhk * 15;
		}

		// Default: return house area for other categories
		return houseArea;
	};

	// Get number of units for categories like TV Unit, Wardrobe
	const calculateUnitCount = (categoryName, bhkCount) => {
		const category = categoryName?.toLowerCase() || '';
		const bhk = parseInt(bhkCount) || 1;

		if (category.includes('tv unit') || category.includes('tv')) {
			// TV units = Number of BHK (2 BHK = 2 units)
			return bhk;
		}

		if (category.includes('wardrobe')) {
			// Wardrobes = Number of BHK
			return bhk;
		}

		return 1; // Default 1 unit
	};

	// Calculate area for specific category with current selections
	const calculateCategoryArea = (categoryName) => {
		const category = categoryName?.toLowerCase() || '';
		const bhk = parseInt(rooms) || 1;
		const houseArea = convertToSqFt(area, areaUnit);

		if (category.includes('tv unit') || category.includes('tv')) {
			const standardSize = tvUnitLengthType === 'long' ? 90 : 36;
			return bhk * standardSize;
		}

		if (category.includes('wardrobe')) {
			const standardSize = wardrobeLengthType === 'long' ? 100 : 32;
			return bhk * standardSize;
		}

		if (category.includes('door')) {
			const doorCounts = { 1: 3, 2: 5, 3: 7, 4: 9, 5: 11 };
			const totalDoors = doorCounts[Math.min(bhk, 5)] || 3;

			// Calculate total area from door configurations
			let totalArea = 0;
			Object.values(doorConfigurations).forEach(config => {
				Object.values(config.doorSizes || {}).forEach(sizeId => {
					const doorSize = sizeOptions.door.find(d => d.id === sizeId);
					if (doorSize) {
						totalArea += doorSize.area;
					}
				});
			});

			// If no specific sizes selected, use default
			if (totalArea === 0) {
				totalArea = totalDoors * 21; // Default 21 sq ft per door
			}

			return totalArea;
		}

		if (category.includes('wall makeover')) {
			// Calculate total area from wall makeover selections
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = wallMakeoverSelections[room.key];
				if (selection && selection.sizeId) {
					if (selection.sizeId === 'custom' && selection.customSize) {
						totalArea += selection.customSize.area;
					} else {
						const sizeObj = sizeOptions.wallmakeover.find(s => s.id === selection.sizeId);
						if (sizeObj) {
							totalArea += sizeObj.area;
						}
					}
				}
			});
			// If no specific sizes selected, use default calculation based on BHK
			if (totalArea === 0) {
				// Default wall area calculation: BHK * 90 sq ft per room
				return bhk * 90;
			}
			return totalArea;
		}

		if (category.includes('wall decor')) {
			if (wallDecorArea && !isNaN(wallDecorArea)) {
				return parseFloat(wallDecorArea);
			}
			return bhk * 40;
		}

		if (category.includes('window')) {
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = windowSelections[room.key];
				if (selection && selection.sizeId) {
					const sizeObj = sizeOptions.window.find(s => s.id === selection.sizeId);
					if (sizeObj) totalArea += sizeObj.area;
				}
			});
			return totalArea > 0 ? totalArea : bhk * 12;
		}

		if (category.includes('false ceiling') || category.includes('ceiling')) {
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = falseCeilingSelections[room.key];
				if (selection && selection.sizeId) {
					const sizeObj = sizeOptions.falseceiling.find(s => s.id === selection.sizeId);
					if (sizeObj) totalArea += sizeObj.area;
				}
			});
			if (totalArea === 0) {
				const defaultSizes = { 1: 121, 2: 144, 3: 169, 4: 196 };
				return defaultSizes[Math.min(bhk, 4)] || 121;
			}
			return totalArea;
		}

		if (category.includes('bathroom')) {
			if (categoryConfig.bathroom.customArea) {
				return convertToSqFt(categoryConfig.bathroom.customArea, categoryConfig.bathroom.customAreaUnit);
			}
			if (bathroomArea && !isNaN(bathroomArea)) {
				return convertToSqFt(bathroomArea, bathroomAreaUnit);
			}
			return bhk * 40;
		}

		if (category.includes('kitchen')) {
			if (kitchenArea && !isNaN(kitchenArea)) {
				return convertToSqFt(kitchenArea, kitchenAreaUnit);
			}
			const kitchenAreas = { 1: 40, 2: 80, 3: 120, 4: 160, 5: 200 };
			return kitchenAreas[Math.min(bhk, 5)] || 40;
		}

		if (category.includes('fabrication')) {
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = fabricationSelections[room.key];
				if (selection && selection.sizeId) {
					const sizeObj = sizeOptions.fabrication.find(s => s.id === selection.sizeId);
					if (sizeObj) totalArea += sizeObj.area;
				}
			});
			return totalArea > 0 ? totalArea : bhk * 20;
		}

		if (category.includes('chawkhat')) {
			let totalArea = 0;
			const roomStructure = getCurrentRoomStructure();
			roomStructure.forEach(room => {
				const selection = chawkhatSelections[room.key];
				if (selection && selection.sizeId) {
					const sizeObj = sizeOptions.chawkhat.find(s => s.id === selection.sizeId);
					if (sizeObj) totalArea += sizeObj.area;
				}
			});
			return totalArea > 0 ? totalArea : bhk * 15;
		}

		// For other categories, use the dynamic calculation
		return calculateDynamicArea(categoryName, bhk, houseArea);
	};

	// Update category configuration when selections change
	const updateCategoryConfig = (categoryName) => {
		const calculatedArea = calculateCategoryArea(categoryName);
		const category = categoryName?.toLowerCase() || '';

		const configKey =
			category.includes('tv unit') || category.includes('tv') ? 'tvunit' :
				category.includes('wardrobe') ? 'wardrobe' :
					category.includes('door') ? 'door' :
						category.includes('kitchen') ? 'kitchen' :
							category.includes('paint') ? 'paint' :
								category.includes('tile') || category.includes('flooring') || category.includes('floor') ? 'flooring' :
									category.includes('wall makeover') ? 'wallmakeover' :
										category.includes('wall decor') ? 'walldecor' :
											category.includes('window') ? 'window' :
												category.includes('false ceiling') || category.includes('ceiling') ? 'falseceiling' :
													category.includes('electrical') ? 'electrical' :
														category.includes('fabrication') ? 'fabrication' :
															category.includes('chawkhat') ? 'chawkhat' :
																category.includes('bathroom') || category.includes('bath') ? 'bathroom' : 'bathroom';

		setCategoryConfig(prev => ({
			...prev,
			[configKey]: {
				...prev[configKey],
				calculatedArea,
				...(category.includes('tv unit') || category.includes('tv')) && {
					lengthType: tvUnitLengthType,
					unitCount: parseInt(rooms) || 1
				},
				...(category.includes('wardrobe')) && {
					lengthType: wardrobeLengthType,
					unitCount: parseInt(rooms) || 1
				},
				...(category.includes('door')) && {
					totalDoors: Object.values(doorConfigurations).reduce((total, config) => total + (config.doorCount || 0), 0)
				},
				...(category.includes('wall makeover')) && {
					unitCount: parseInt(rooms) || 1
				},
				...(category.includes('window')) && {
					unitCount: parseInt(rooms) || 1
				},
				...(category.includes('false ceiling')) && {
					unitCount: parseInt(rooms) || 1
				}
			}
		}));
	};

	// Determine type from subcategory name (for wardrobe/TV unit)
	const getTypeFromSubcategory = (subcategoryName) => {
		const name = subcategoryName?.toLowerCase() || '';
		return (name.includes('long') || name.includes('wall')) ? 'long' : 'short';
	};

	// Helper functions for door sizes
	const getDoorSizeKey = (roomKey, doorNumber) => {
		return `${roomKey}_door_${doorNumber}`;
	};

	const getDoorSize = (roomKey, doorNumber) => {
		const key = getDoorSizeKey(roomKey, doorNumber);
		return doorSizes[key] || '';
	};

	const setDoorSize = (roomKey, doorNumber, sizeId) => {
		const key = getDoorSizeKey(roomKey, doorNumber);
		setDoorSizes(prev => ({
			...prev,
			[key]: sizeId
		}));
	};

	// Helper functions for individual sizes (wardrobe, TV unit)
	const getIndividualSizeKey = (categoryName, subcategoryId, roomKey) => {
		return `${categoryName}_${subcategoryId}_${roomKey}`;
	};

	const getIndividualSize = (categoryName, subcategoryId, roomKey) => {
		const key = getIndividualSizeKey(categoryName, subcategoryId, roomKey);
		return individualSizes[key] || '';
	};

	const setIndividualSize = (categoryName, subcategoryId, roomKey, sizeId) => {
		const key = getIndividualSizeKey(categoryName, subcategoryId, roomKey);
		console.log(`Setting wardrobe size for ${roomKey}: ${sizeId} (key: ${key})`);
		setIndividualSizes(prev => ({
			...prev,
			[key]: sizeId
		}));
	};

	// Helper functions for custom sizes
	const getCustomSizeKey = (category, roomKey) => {
		return `${category}_${roomKey}`;
	};

	const getCustomSize = (category, roomKey) => {
		const key = getCustomSizeKey(category, roomKey);
		return customSizes[category]?.[key] || { width: '', height: '' };
	};

	const setCustomSize = (category, roomKey, width, height, thickness = null) => {
		const key = getCustomSizeKey(category, roomKey);
		setCustomSizes(prev => ({
			...prev,
			[category]: {
				...prev[category],
				[key]: { width, height, ...(thickness && { thickness }) }
			}
		}));
	};

	// Calculate area from custom dimensions
	const calculateCustomArea = (width, height) => {
		const w = parseFloat(width);
		const h = parseFloat(height);
		return isNaN(w) || isNaN(h) ? 0 : w * h;
	};

	// Custom Size Input Component
	const CustomSizeInput = ({ category, roomKey, onSizeChange, selectedSizeId }) => {
		const customSize = getCustomSize(category, roomKey);
		const [showCustom, setShowCustom] = useState(selectedSizeId === 'custom');
		const [customWidth, setCustomWidth] = useState(customSize.width);
		const [customHeight, setCustomHeight] = useState(customSize.height);

		const handleCustomSizeChange = (field, value) => {
			if (field === 'width') {
				setCustomWidth(value);
				setCustomSize(category, roomKey, value, customHeight);
			} else {
				setCustomHeight(value);
				setCustomSize(category, roomKey, customWidth, value);
			}

			// Create a custom size object for the parent component
			const area = calculateCustomArea(field === 'width' ? value : customWidth, field === 'height' ? value : customHeight);
			onSizeChange('custom', { id: 'custom', name: `${customWidth || 0} x ${customHeight || 0} ft`, area });
		};

		const handleShowCustom = () => {
			setShowCustom(true);
			onSizeChange('custom', { id: 'custom', name: `${customWidth || 0} x ${customHeight || 0} ft`, area: calculateCustomArea(customWidth, customHeight) });
		};

		if (showCustom) {
			return (
				<div style={{ marginTop: 8, padding: 12, border: '1px solid #e0e7ff', borderRadius: 6, backgroundColor: '#f8fafc' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
						<span style={{ fontSize: 14, fontWeight: 500, color: '#6366f1' }}>Custom Size:</span>
						<button
							onClick={() => setShowCustom(false)}
							style={{
								background: 'none',
								border: 'none',
								color: '#666',
								cursor: 'pointer',
								fontSize: 12,
								textDecoration: 'underline'
							}}
						>
							Use dropdown instead
						</button>
					</div>
					<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
						<div style={{ flex: 1 }}>
							<label style={{ fontSize: 12, color: '#666', marginBottom: 2, display: 'block' }}>Width (ft)</label>
							<input
								type="number"
								value={customWidth}
								onChange={(e) => handleCustomSizeChange('width', e.target.value)}
								placeholder="Width"
								style={{
									width: '100%',
									padding: '6px 8px',
									border: '1px solid #d1d5db',
									borderRadius: 4,
									fontSize: 14
								}}
							/>
						</div>
						<span style={{ fontSize: 14, color: '#666' }}>×</span>
						<div style={{ flex: 1 }}>
							<label style={{ fontSize: 12, color: '#666', marginBottom: 2, display: 'block' }}>Height (ft)</label>
							<input
								type="number"
								value={customHeight}
								onChange={(e) => handleCustomSizeChange('height', e.target.value)}
								placeholder="Height"
								style={{
									width: '100%',
									padding: '6px 8px',
									border: '1px solid #d1d5db',
									borderRadius: 4,
									fontSize: 14
								}}
							/>
						</div>
					</div>
					{customWidth && customHeight && (
						<div style={{ marginTop: 6, fontSize: 12, color: '#666' }}>
							Area: {calculateCustomArea(customWidth, customHeight)} sq ft
						</div>
					)}
				</div>
			);
		}

		return (
			<button
				onClick={handleShowCustom}
				style={{
					width: '100%',
					marginTop: 8,
					padding: '8px 12px',
					background: 'none',
					border: '1px dashed #d1d5db',
					borderRadius: 4,
					color: '#6366f1',
					cursor: 'pointer',
					fontSize: 14,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 6
				}}
			>
				<span>+</span>
				<span>Add Custom Size</span>
			</button>
		);
	};

	// Custom Size Input Component for Chawkhat (with thickness)
	const CustomChawkhatInput = ({ roomKey, onSizeChange, selectedSizeId }) => {
		const customSize = getCustomSize('chawkhat', roomKey);
		const [showCustom, setShowCustom] = useState(selectedSizeId === 'custom');
		const [customWidth, setCustomWidth] = useState(customSize.width);
		const [customHeight, setCustomHeight] = useState(customSize.height);
		const [customThickness, setCustomThickness] = useState(customSize.thickness || '2');

		const handleCustomSizeChange = (field, value) => {
			if (field === 'width') {
				setCustomWidth(value);
				setCustomSize('chawkhat', roomKey, value, customHeight, customThickness);
			} else if (field === 'height') {
				setCustomHeight(value);
				setCustomSize('chawkhat', roomKey, customWidth, value, customThickness);
			} else if (field === 'thickness') {
				setCustomThickness(value);
				setCustomSize('chawkhat', roomKey, customWidth, customHeight, value);
			}

			// Create a custom size object for the parent component
			const area = calculateCustomArea(field === 'width' ? value : customWidth, field === 'height' ? value : customHeight);
			onSizeChange('custom', {
				id: 'custom',
				name: `${customWidth || 0} x ${customHeight || 0} ft (${field === 'thickness' ? value : customThickness} inch)`,
				area,
				thickness: field === 'thickness' ? value : customThickness
			});
		};

		const handleShowCustom = () => {
			setShowCustom(true);
			onSizeChange('custom', {
				id: 'custom',
				name: `${customWidth || 0} x ${customHeight || 0} ft (${customThickness} inch)`,
				area: calculateCustomArea(customWidth, customHeight),
				thickness: customThickness
			});
		};

		if (showCustom) {
			return (
				<div style={{ marginTop: 8, padding: 12, border: '1px solid #e0e7ff', borderRadius: 6, backgroundColor: '#f8fafc' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
						<span style={{ fontSize: 14, fontWeight: 500, color: '#6366f1' }}>Custom Chawkhat Size:</span>
						<button
							onClick={() => setShowCustom(false)}
							style={{
								background: 'none',
								border: 'none',
								color: '#666',
								cursor: 'pointer',
								fontSize: 12,
								textDecoration: 'underline'
							}}
						>
							Use dropdown instead
						</button>
					</div>
					<div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
						<div style={{ flex: 1 }}>
							<label style={{ fontSize: 12, color: '#666', marginBottom: 2, display: 'block' }}>Width (ft)</label>
							<input
								type="number"
								value={customWidth}
								onChange={(e) => handleCustomSizeChange('width', e.target.value)}
								placeholder="Width"
								style={{
									width: '100%',
									padding: '6px 8px',
									border: '1px solid #d1d5db',
									borderRadius: 4,
									fontSize: 14
								}}
							/>
						</div>
						<span style={{ fontSize: 14, color: '#666' }}>×</span>
						<div style={{ flex: 1 }}>
							<label style={{ fontSize: 12, color: '#666', marginBottom: 2, display: 'block' }}>Height (ft)</label>
							<input
								type="number"
								value={customHeight}
								onChange={(e) => handleCustomSizeChange('height', e.target.value)}
								placeholder="Height"
								style={{
									width: '100%',
									padding: '6px 8px',
									border: '1px solid #d1d5db',
									borderRadius: 4,
									fontSize: 14
								}}
							/>
						</div>
					</div>
					<div style={{ marginBottom: 8 }}>
						<label style={{ fontSize: 12, color: '#666', marginBottom: 2, display: 'block' }}>Thickness (inch)</label>
						<select
							value={customThickness}
							onChange={(e) => handleCustomSizeChange('thickness', e.target.value)}
							style={{
								width: '100%',
								padding: '6px 8px',
								border: '1px solid #d1d5db',
								borderRadius: 4,
								fontSize: 14
							}}
						>
							<option value="1">1 inch</option>
							<option value="1.5">1.5 inch</option>
							<option value="2">2 inch</option>
							<option value="2.5">2.5 inch</option>
							<option value="3">3 inch</option>
							<option value="3.5">3.5 inch</option>
							<option value="4">4 inch</option>
						</select>
					</div>
					{customWidth && customHeight && (
						<div style={{ marginTop: 6, fontSize: 12, color: '#666' }}>
							Area: {calculateCustomArea(customWidth, customHeight)} sq ft | Thickness: {customThickness} inch
						</div>
					)}
				</div>
			);
		}

		return (
			<button
				onClick={handleShowCustom}
				style={{
					width: '100%',
					marginTop: 8,
					padding: '8px 12px',
					background: 'none',
					border: '1px dashed #d1d5db',
					borderRadius: 4,
					color: '#6366f1',
					cursor: 'pointer',
					fontSize: 14,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 6
				}}
			>
				<span>+</span>
				<span>Add Custom Size</span>
			</button>
		);
	};

	// Get display unit text
	const getUnitDisplay = (unit) => {
		return unit === "sqyard" ? "sq yard (gaj)" : "sq ft";
	};

	// Check if current category is bathroom
	const isBathroomCategory = () => {
		return selectedCategory?.name?.toLowerCase().includes("bathroom") ||
			selectedCategory?.name?.toLowerCase().includes("bath");
	};

	// Check if current category is wardrobe
	const isWardrobeCategory = () => {
		return selectedCategory?.name?.toLowerCase().includes("wardrobe") ||
			selectedCategory?.name?.toLowerCase().includes("wardro");
	};

	// Check if current category is kitchen
	const isKitchenCategory = () => {
		return selectedCategory?.name?.toLowerCase().includes("kitchen") ||
			selectedCategory?.name?.toLowerCase().includes("modular kitchen");
	};

	// Check if current category is door
	const isDoorCategory = () => {
		return selectedCategory?.name?.toLowerCase().includes("door");
	};

	// Check if current category is wall makeover
	const isWallMakeoverCategory = () => {
		const isWallMakeover = selectedCategory?.name?.toLowerCase().includes("wall makeover");
		console.log("Wall Makeover Category Check:", {
			categoryName: selectedCategory?.name,
			isWallMakeover,
			selectedCategory
		});
		return isWallMakeover;
	};

	// Check if current category is wall decor
	const isWallDecorCategory = () => {
		return selectedCategory?.name?.toLowerCase().includes("wall decor");
	};

	// Check if current category is window work
	const isWindowCategory = () => {
		return selectedCategory?.name?.toLowerCase().includes("window") ||
			selectedCategory?.name?.toLowerCase().includes("window work");
	};

	// Check if current category is false ceiling work
	const isFalseCeilingCategory = () => {
		return selectedCategory?.name?.toLowerCase().includes("false ceiling") ||
			selectedCategory?.name?.toLowerCase().includes("false ceiling work") ||
			selectedCategory?.name?.toLowerCase().includes("ceiling");
	};

	// Check if current category is fabrication work
	const isFabricationCategory = () => {
		return selectedCategory?.name?.toLowerCase().includes("fabrication") ||
			selectedCategory?.name?.toLowerCase().includes("fabrication work");
	};

	// Check if current category is chawkhat work
	const isChawkhatCategory = () => {
		return selectedCategory?.name?.toLowerCase().includes("chawkhat") ||
			selectedCategory?.name?.toLowerCase().includes("chawkhat work");
	};

	// Reset bathroom-specific fields
	const resetBathroomFields = () => {
		setBathroomArea("");
		setBathroomAreaUnit("sqft");
		setBathroomsPerRoom(1);
		setSelectedWallSurface(null);
	};

	// Reset kitchen-specific fields
	const resetKitchenFields = () => {
		setKitchenArea("");
		setKitchenAreaUnit("sqft");
		setSelectedKitchenType("Normal Kitchen");
	};

	// Reset wall decor fields
	const resetWallDecorFields = () => {
		setWallDecorLength("");
		setWallDecorBreadth("");
		setWallDecorArea("");
		setWallDecorAreaUnit("sqft");
	};

	// Reset wall makeover-specific fields
	const resetWallMakeoverFields = () => {
		setWallMakeoverSelections({});
	};

	// Reset window-specific fields
	const resetWindowFields = () => {
		setWindowSelections({});
	};

	// Reset false ceiling-specific fields
	const resetFalseCeilingFields = () => {
		setFalseCeilingSelections({});
	};

	// Reset fabrication-specific fields
	const resetFabricationFields = () => {
		setFabricationSelections({});
	};

	// Reset chawkhat-specific fields
	const resetChawkhatFields = () => {
		setChawkhatSelections({});
	};

	// Reset category-specific fields when switching categories
	const resetCategoryFieldsIfNeeded = (nextCategory) => {
		const isCurrentBathroom = isBathroomCategory();
		const isCurrentKitchen = isKitchenCategory();
		const isCurrentWallMakeover = isWallMakeoverCategory();
		const isCurrentWallDecor = isWallDecorCategory();
		const isCurrentWindow = isWindowCategory();
		const isCurrentFalseCeiling = isFalseCeilingCategory();
		const isCurrentFabrication = isFabricationCategory();
		const isCurrentChawkhat = isChawkhatCategory();

		const isNextBathroom = nextCategory?.name?.toLowerCase().includes("bathroom") ||
			nextCategory?.name?.toLowerCase().includes("bath");
		const isNextKitchen = nextCategory?.name?.toLowerCase().includes("kitchen") ||
			nextCategory?.name?.toLowerCase().includes("modular kitchen");
		const isNextWallMakeover = nextCategory?.name?.toLowerCase().includes("wall makeover");
		const isNextWallDecor = nextCategory?.name?.toLowerCase().includes("wall decor");
		const isNextWindow = nextCategory?.name?.toLowerCase().includes("window") ||
			nextCategory?.name?.toLowerCase().includes("window work");
		const isNextFalseCeiling = nextCategory?.name?.toLowerCase().includes("false ceiling") ||
			nextCategory?.name?.toLowerCase().includes("false ceiling work") ||
			nextCategory?.name?.toLowerCase().includes("ceiling");
		const isNextFabrication = nextCategory?.name?.toLowerCase().includes("fabrication") ||
			nextCategory?.name?.toLowerCase().includes("fabrication work");
		const isNextChawkhat = nextCategory?.name?.toLowerCase().includes("chawkhat") ||
			nextCategory?.name?.toLowerCase().includes("chawkhat work");

		// Reset bathroom fields if switching away from bathroom
		if (isCurrentBathroom && !isNextBathroom) {
			resetBathroomFields();
		}

		// Reset kitchen fields if switching away from kitchen
		if (isCurrentKitchen && !isNextKitchen) {
			resetKitchenFields();
		}

		// Reset wall makeover fields if switching away from wall makeover
		if (isCurrentWallMakeover && !isNextWallMakeover) {
			resetWallMakeoverFields();
		}

		// Reset wall decor fields if switching away from wall decor
		if (isCurrentWallDecor && !isNextWallDecor) {
			resetWallDecorFields();
		}

		// Reset window fields if switching away from window work
		if (isCurrentWindow && !isNextWindow) {
			resetWindowFields();
		}

		// Reset false ceiling fields if switching away from false ceiling work
		if (isCurrentFalseCeiling && !isNextFalseCeiling) {
			resetFalseCeilingFields();
		}

		// Reset fabrication fields if switching away from fabrication work
		if (isCurrentFabrication && !isNextFabrication) {
			resetFabricationFields();
		}

		// Reset chawkhat fields if switching away from chawkhat work
		if (isCurrentChawkhat && !isNextChawkhat) {
			resetChawkhatFields();
		}
	};

	// Reset wardrobe product sizes when category changes
	const resetProductSizes = () => {
		setProductSizes({});
	};

	// Update category configuration when relevant state changes
	useEffect(() => {
		if (selectedCategory) {
			updateCategoryConfig(selectedCategory.name);
		}
	}, [
		selectedCategory,
		rooms,
		area,
		areaUnit,
		tvUnitLengthType,
		wardrobeLengthType,
		doorConfigurations,
		wallMakeoverSelections,
		windowSelections,
		falseCeilingSelections,
		bathroomArea,
		bathroomAreaUnit,
		wallDecorArea,
		kitchenArea,
		kitchenAreaUnit,
		fabricationSelections,
		chawkhatSelections,
		categoryConfig.bathroom.customArea,
		categoryConfig.bathroom.customAreaUnit
	]);

	// Fetch categories and set initial category
	useEffect(() => {
		const fetchCategories = async () => {
			setLoading(true);
			try {
				const response = await fetch("/api/categories");
				if (!response.ok) throw new Error("Failed to fetch categories");
				const data = await response.json();
				console.log("Fetched categories:", data);

				// Ensure data is an array
				if (!Array.isArray(data.categories)) {
					throw new Error("Categories data is not in expected format");
				}

				// Filter out WC and Wall Surface categories
				const filteredCategories = data.categories.filter((cat) => {
					const name = cat.name?.toLowerCase() || '';
					return !name.includes('wc') && !name.includes('wall surface');
				});

				setCategories(filteredCategories);
			} catch (error) {
				console.error("Error fetching categories:", error);
				setError("Failed to load categories");
			} finally {
				setLoading(false);
			}
		};

		fetchCategories();
	}, []);

	// Handle category selection from query parameter
	useEffect(() => {
		if (categories.length === 0) return; // Wait for categories to load

		const categoryIdFromQuery = searchParams.get('categoryId');
		const categorySlugFromQuery = searchParams.get('category');
		const areaFromQuery = searchParams.get('area');

		if (areaFromQuery && !area) {
			setArea(areaFromQuery);
		}

		if (categoryIdFromQuery || categorySlugFromQuery) {
			const categoryFromQuery = categories.find(cat =>
				cat.id === categoryIdFromQuery || cat.slug === categorySlugFromQuery
			);

			if (categoryFromQuery) {
				setSelectedCategory(categoryFromQuery);
			} else {
				if (!selectedCategory) setSelectedCategory(categories[0]);
			}
		} else if (categories.length > 0 && !selectedCategory) {
			setSelectedCategory(categories[0]);
		}
	}, [categories, searchParams]);

	// Fetch subcategories when category changes and set initial subcategory
	useEffect(() => {
		const fetchSubcategories = async () => {
			if (!selectedCategory) {
				console.log("No category selected, skipping subcategories fetch");
				setSubcategories([]);
				setSelectedSubcategory(null);
				resetProductSizes(); // Reset product sizes when no category
				return;
			}

			setLoadingSubcategories(true);
			console.log("Fetching subcategories for category:", selectedCategory);

			// Reset product sizes when category changes
			resetProductSizes();

			// Handle room selection when category changes
			const newIsBathroomCategory = selectedCategory?.name?.toLowerCase().includes("bathroom") ||
				selectedCategory?.name?.toLowerCase().includes("bath");

			const newIsDoorCategory = selectedCategory?.name?.toLowerCase().includes("door");

			if (newIsBathroomCategory) {
				// If switching to bathroom category, use bathroom_1
				if (!selectedRoom.startsWith('bathroom_')) {
					setSelectedRoom('bathroom_1');
				}
			} else {
				// If switching from bathroom to other category, or between non-bathroom categories
				const newRoomStructure = (() => {
					const allRooms = generateRoomStructure(parseInt(rooms) || 2);
					const allowedRoomTypes = getCategoryRoomMapping(selectedCategory?.name);
					return allRooms.filter(room => allowedRoomTypes.includes(room.type));
				})();

				// If current selected room is not in the new structure, select the first available room
				const isCurrentRoomValid = newRoomStructure.some(room => room.key === selectedRoom);
				if (!isCurrentRoomValid && newRoomStructure.length > 0) {
					setSelectedRoom(newRoomStructure[0].key);
				}
			}

			// Reset door selection when switching to door category
			if (newIsDoorCategory) {
				setSelectedDoor(1);
			}

			try {
				const response = await fetch(
					`/api/subcategories?category_id=${selectedCategory.id}`
				);
				if (!response.ok) throw new Error("Failed to fetch subcategories");
				const data = await response.json();
				console.log("Fetched subcategories:", data.subcategories);

				// Ensure data is an array
				if (!Array.isArray(data.subcategories)) {
					throw new Error("Subcategories data is not in expected format");
				}

				setSubcategories(data.subcategories);
				// Removed automatic selection of first subcategory to allow user to choose
				setSelectedSubcategory(null);
			} catch (error) {
				console.error("Error fetching subcategories:", error);
				setError("Failed to load subcategories");
				setSubcategories([]);
				setSelectedSubcategory(null);
			} finally {
				setLoadingSubcategories(false);
			}
		};

		fetchSubcategories();
	}, [selectedCategory]);

	// Fetch products or models when category/subcategory changes
	useEffect(() => {
		const fetchProductsOrModels = async () => {
			if (!selectedCategory) {
				setProducts([]);
				setModels([]);
				setSelectedModel(null);
				return;
			}

			// If category is in MODEL_CATEGORY_NAMES and subcategory is selected, fetch models for subcategory
			if (
				shouldShowModels(selectedCategory.name) &&
				selectedSubcategory
			) {
				setLoadingModels(true);
				try {
					const res = await fetch(`/api/models?subcategoryId=${selectedSubcategory.id}`);
					if (!res.ok) throw new Error("Failed to fetch models");
					const data = await res.json();
					console.log("Fetched Models for Subcategory:", data);
					setModels(data);
					// Reset selected model when subcategory changes
					setSelectedModel(null);
				} catch (err) {
					console.error("Error fetching models:", err);
					setModels([]);
				} finally {
					setLoadingModels(false);
				}
				setProducts([]);
				return;
			}

			// If category is in MODEL_CATEGORY_NAMES but no subcategory selected, clear models
			if (shouldShowModels(selectedCategory.name) && !selectedSubcategory) {
				setModels([]);
				setSelectedModel(null);
				setProducts([]);
				return;
			}
			// Otherwise, fetch products as usual
			setLoadingProducts(true);
			setSelectedModel(null); // Reset selected model for non-MODEL categories
			try {
				const response = await fetch("/api/products");
				if (!response.ok) throw new Error("Failed to fetch products");
				const data = await response.json();
				if (!Array.isArray(data.products)) throw new Error();
				const allProducts = Array.isArray(data.products)
					? data.products
					: (Array.isArray(data) ? data : []);
				const allCategoryProducts = allProducts.filter(
					(product) => product.category_id === selectedCategory.id || product.categoryId === selectedCategory.id
				);
				setProducts(allCategoryProducts);
			} catch (error) {
				setProducts([]);
			} finally {
				setLoadingProducts(false);
				setModels([]);
			}
		};

		fetchProductsOrModels();
	}, [selectedCategory, selectedSubcategory]);

	// Track if this is the initial mount to avoid clearing cart on restore
	const [isInitialMount, setIsInitialMount] = useState(true);

	// Save cart to localStorage whenever it changes (but skip on initial mount to avoid clearing restored cart)
	useEffect(() => {
		// Mark that initial mount is complete after first render
		if (isInitialMount) {
			setIsInitialMount(false);
			return; // Skip saving on initial mount to avoid overwriting restored cart
		}

		// Removed redundant local cart saving as it is handled by CartContext

		// Also save metadata (bathroom area, kitchen type, wood type, etc.)
		const metadata = {
			bathroomArea: bathroomArea,
			bathroomAreaUnit: bathroomAreaUnit,
			kitchenType: selectedKitchenType,
			woodType: selectedWoodType,
			timestamp: new Date().toISOString()
		};
		localStorage.setItem('builderGenieCartMetadata', JSON.stringify(metadata));
	}, [cart, bathroomArea, bathroomAreaUnit, selectedKitchenType, isInitialMount]);

	// Save and restore selection state
	useEffect(() => {
		// Save selections to localStorage
		const selectionState = {
			selectedCategoryId: selectedCategory?.id,
			selectedSubcategoryId: selectedSubcategory?.id,
			selectedRoom: selectedRoom,
			selectedAddonId: selectedAddon?.id,
			selectedModelId: selectedModel?.id,
			timestamp: new Date().toISOString()
		};
		localStorage.setItem('builderGenieSelections', JSON.stringify(selectionState));
	}, [selectedCategory, selectedSubcategory, selectedRoom, selectedAddon, selectedModel]);

	// Restore selections from localStorage on mount
	useEffect(() => {
		try {
			const savedSelections = localStorage.getItem('builderGenieSelections');
			if (savedSelections) {
				const selections = JSON.parse(savedSelections);
				// Restore room selection
				if (selections.selectedRoom) {
					setSelectedRoom(selections.selectedRoom);
				}
				// Restore category if available
				if (selections.selectedCategoryId && categories.length > 0) {
					const category = categories.find(c => c.id === selections.selectedCategoryId);
					if (category) {
						setSelectedCategory(category);
						// Restore subcategory if available
						if (selections.selectedSubcategoryId) {
							// Fetch subcategories and restore
							fetch(`/api/subcategories?category_id=${selections.selectedCategoryId}`)
								.then(res => res.json())
								.then(data => {
									if (data.subcategories) {
										const subcategory = data.subcategories.find(s => s.id === selections.selectedSubcategoryId);
										if (subcategory) {
											setSelectedSubcategory(subcategory);
										}
									}
								})
								.catch(err => console.error('Error restoring subcategory:', err));
						}
					}
				}
			}
		} catch (e) {
			console.error('Error restoring selections:', e);
		}
	}, [categories.length]); // Only run when categories are loaded

	// Fetch addons when selectedCategory changes
	useEffect(() => {
		if (!selectedCategory) {
			setAddons([]);
			setSelectedAddon(null);
			setAddonProducts([]);
			return;
		}
		setLoadingAddons(true);
		fetch(`/api/addons?category_id=${selectedCategory.id}`)
			.then(res => res.json())
			.then(data => {
				setAddons(data);
				if (data.length > 0) {
					setSelectedAddon(data[0]);
				} else {
					setSelectedAddon(null);
				}
			})
			.catch(() => setAddons([]))
			.finally(() => setLoadingAddons(false));
	}, [selectedCategory]);

	// Cache for addon products to prevent reloading
	const [addonProductsCache, setAddonProductsCache] = useState({});

	// Fetch addon products when selectedAddon changes (only if not cached)
	useEffect(() => {
		if (!selectedAddon) {
			setAddonProducts([]);
			return;
		}

		// Check if products are already cached
		if (addonProductsCache[selectedAddon.id]) {
			setAddonProducts(addonProductsCache[selectedAddon.id]);
			return;
		}

		setLoadingAddonProducts(true);
		fetch(`/api/addon-products?addon_id=${selectedAddon.id}`)
			.then(res => res.json())
			.then(data => {
				const products = Array.isArray(data) ? data : (data.addonProducts || []);
				setAddonProducts(products);
				// Cache the products
				setAddonProductsCache(prev => ({
					...prev,
					[selectedAddon.id]: products
				}));
			})
			.catch(() => {
				setAddonProducts([]);
				// Cache empty array to prevent retries
				setAddonProductsCache(prev => ({
					...prev,
					[selectedAddon.id]: []
				}));
			})
			.finally(() => setLoadingAddonProducts(false));
	}, [selectedAddon, addonProductsCache]);

	// Add to cart function (room-specific)
	const addToCart = (product) => {
		if (isBathroomCategory()) {
			if (!totalBathrooms || totalBathrooms <= 0) {
				showNotification("Please add at least one bathroom first", "warning");
				return;
			}
		} else {
			if (!rooms || rooms <= 0) {
				showNotification("Please set the number of rooms first", "warning");
				return;
			}
		}

		// If it's a wardrobe category, check if size is selected from dropdown
		if (isWardrobeCategory()) {
			const sizeId = getIndividualSize(selectedCategory.name, selectedSubcategory.id, selectedRoom);
			if (!sizeId) {
				showNotification("Please select a size first", "warning");
				return;
			}
			// Find the size object from wardrobeSizeOptions
			const wardrobeType = getTypeFromSubcategory(selectedSubcategory?.name);
			const sizeObj = wardrobeSizeOptions[wardrobeType]?.find(size => size.id === sizeId);
			console.log('=== WARDROBE SIZE DEBUG ===');
			console.log('Wardrobe Type:', wardrobeType);
			console.log('Size ID:', sizeId);
			console.log('Size Options:', wardrobeSizeOptions[wardrobeType]);
			console.log('Found Size Obj:', sizeObj);
			console.log('==========================');
			addToCartWithDetails(product, sizeObj);
			return;
		}

		// If it's a TV unit category, check if size is selected from dropdown
		if (selectedCategory?.name?.toLowerCase().includes('tv')) {
			const selection = tvUnitSelections[selectedRoom];
			const sizeId = selection?.sizeId;
			const subcategoryId = selection?.subcategoryId;
			if (!sizeId) {
				showNotification("Please select a size first", "warning");
				return;
			}
			// Find the subcategory and size object from sizeOptions
			const subcat = subcategories.find(s => s.id === subcategoryId);
			const tvUnitType = getTypeFromSubcategory(subcat?.name);
			const sizeObj = sizeOptions.tvunit[tvUnitType]?.find(size => size.id === sizeId);
			addToCartWithDetails(product, sizeObj);
			return;
		}

		// If it's a door category, check if size is selected for current door
		if (isDoorCategory()) {
			const doorSize = getDoorSize(selectedRoom, selectedDoor);
			if (!doorSize) {
				showNotification(`Please select size for Door ${selectedDoor} first`, "warning");
				return;
			}
			// Find the size object from sizeOptions
			const sizeObj = sizeOptions.door.find(size => size.id === doorSize);
			addToCartWithDetails(product, sizeObj);
			return;
		}

		// If it's a wall makeover category, check if size is selected from dropdown
		if (isWallMakeoverCategory()) {
			const selection = wallMakeoverSelections[selectedRoom];
			const sizeId = selection?.sizeId;
			if (!sizeId) {
				showNotification("Please select a wall size first", "warning");
				return;
			}
			// Find the size object from sizeOptions
			const sizeObj = sizeOptions.wallmakeover.find(size => size.id === sizeId);
			addToCartWithDetails(product, sizeObj);
			return;
		}

		// If it's a window category, check if size is selected from dropdown
		if (isWindowCategory()) {
			const selection = windowSelections[selectedRoom];
			const sizeId = selection?.sizeId;
			if (!sizeId) {
				showNotification("Please select a window size first", "warning");
				return;
			}
			// Find the size object from sizeOptions
			const sizeObj = sizeOptions.window.find(size => size.id === sizeId);
			addToCartWithDetails(product, sizeObj);
			return;
		}

		// If it's a false ceiling category, check if size is selected from dropdown
		if (isFalseCeilingCategory()) {
			const selection = falseCeilingSelections[selectedRoom];
			const sizeId = selection?.sizeId;
			if (!sizeId) {
				showNotification("Please select a false ceiling size first", "warning");
				return;
			}
			// Find the size object from sizeOptions
			const sizeObj = sizeOptions.falseceiling.find(size => size.id === sizeId);
			addToCartWithDetails(product, sizeObj);
			return;
		}

		// If it's a fabrication category, check if size is selected from dropdown
		if (isFabricationCategory()) {
			const selection = fabricationSelections[selectedRoom];
			const sizeId = selection?.sizeId;
			if (!sizeId) {
				showNotification("Please select a fabrication size first", "warning");
				return;
			}
			// Find the size object from sizeOptions
			const sizeObj = sizeOptions.fabrication.find(size => size.id === sizeId);
			addToCartWithDetails(product, sizeObj);
			return;
		}

		// If it's a chawkhat category, check if size is selected from dropdown
		if (isChawkhatCategory()) {
			const selection = chawkhatSelections[selectedRoom];
			const sizeId = selection?.sizeId;
			if (!sizeId) {
				showNotification("Please select a chawkhat size first", "warning");
				return;
			}
			// Find the size object from sizeOptions
			const sizeObj = sizeOptions.chawkhat.find(size => size.id === sizeId);
			addToCartWithDetails(product, sizeObj);
			return;
		}

		addToCartWithDetails(product);
	};

	// Handle size selection from dropdown
	const handleProductSizeChange = (productId, sizeId) => {
		const selectedSize = wardrobeSizes.find(size => size.id === parseInt(sizeId));
		setProductSizes(prev => ({
			...prev,
			[productId]: selectedSize
		}));
	};

	// Add model to cart (adds model entity, not individual products)
	const addModelToCart = (model) => {
		const roomKey = selectedRoom;
		const cartItemId = `model_${model.id}_${roomKey}`;

		setCart((prevCart) => {
			const existingItem = prevCart.find((item) => item.cartItemId === cartItemId);
			if (existingItem) {
				return prevCart.map((item) =>
					item.cartItemId === cartItemId
						? { ...item, quantity: item.quantity + 1 }
						: item
				);
			}

			// Calculate model price from all model products
			let modelPrice = 0;
			let modelArea = 0;
			if (model.modelProducts && model.modelProducts.length > 0) {
				model.modelProducts.forEach(mp => {
					if (mp.product) {
						const productPrice = parseFloat(calculateDiscountedDesignPrice(mp.product)) || parseFloat(mp.product.price) || 0;
						modelPrice += productPrice;
						// Sum area if products have area
						if (mp.product.area) {
							modelArea += parseFloat(mp.product.area);
						} else if (mp.product.selectedSize && mp.product.selectedSize.area) {
							modelArea += parseFloat(mp.product.selectedSize.area);
						}
					}
				});
			}

			const currentRoomStructure = getCurrentRoomStructure();
			const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);

			const cartItem = {
				id: model.id,
				name: model.name,
				description: model.description,
				price: modelPrice,
				quantity: 1,
				roomKey: roomKey,
				roomName: roomInfo?.name || selectedRoom,
				roomType: roomInfo?.type || 'room',
				cartItemId: cartItemId,
				isModel: true,
				modelId: model.id,
				modelName: model.name,
				modelDescription: model.description,
				modelProducts: model.modelProducts || [],
				category_id: selectedCategory?.id,
				subcategory_id: selectedSubcategory?.id,
				categoryName: selectedCategory?.name,
				subcategoryName: selectedSubcategory?.name,
				area: modelArea,
				areaUnit: 'sqft'
			};

			return [...prevCart, cartItem];
		});

		// Track services per room
		setRoomServices(prev => ({
			...prev,
			[roomKey]: [...(prev[roomKey] || []), model.id].filter((id, index, arr) => arr.indexOf(id) === index)
		}));

		// Auto-expand the room, category and subcategory in cart when item is added
		const categoryName = selectedCategory?.name;
		const subcategoryName = selectedSubcategory?.name;

		// Expand room
		setExpandedRooms(prev => ({
			...prev,
			[roomKey]: true
		}));

		// Expand category within room
		if (categoryName) {
			setExpandedCategories(prev => ({
				...prev,
				[`${roomKey}-${categoryName}`]: true
			}));
		}

		// Expand subcategory within room-category
		if (categoryName && subcategoryName) {
			setExpandedSubcategories(prev => ({
				...prev,
				[`${roomKey}-${categoryName}-${subcategoryName}`]: true
			}));
		}

		// Show success notification
		const currentRoomStructure = getCurrentRoomStructure();
		const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
		const locationText = roomInfo?.name || selectedRoom;
		showNotification(`${model.name} added to cart for ${locationText}`, "success");
	};

	// Add to cart with details (extracted for reuse)
	const addToCartWithDetails = (product, size = null) => {
		const roomKey = selectedRoom;
		// For addon products, include addon info in cartItemId
		const isAddonProduct = product.addonId || selectedAddon;
		const cartItemId = size
			? `${product.id}_${roomKey}_${size.id}`
			: isAddonProduct
				? `${product.id}_${roomKey}_addon_${selectedAddon?.id || product.addonId}`
				: `${product.id}_${roomKey}`;

		setCart((prevCart) => {
			const existingItem = prevCart.find((item) => item.cartItemId === cartItemId);
			if (existingItem) {
				return prevCart.map((item) =>
					item.cartItemId === cartItemId
						? { ...item, quantity: item.quantity + 1 }
						: item
				);
			}

			// Calculate price - use design price if available for addon products
			let finalPrice = product.price;
			if (isAddonProduct && (product.buildingMaterial || product.labourCost)) {
				const designPrice = calculateDiscountedDesignPrice(product);
				finalPrice = parseFloat(designPrice) || product.price;
			}

			if (size) {
				// Calculate price based on category and size
				if (isWardrobeCategory()) {
					finalPrice = size.area * 1000; // ₹1000 per sq ft for wardrobes
				} else if (selectedCategory?.name?.toLowerCase().includes('tv')) {
					finalPrice = size.area * 800; // ₹800 per sq ft for TV units
				} else if (isDoorCategory()) {
					// Handle custom door size
					if (size.id === 'custom') {
						const customSize = getCustomSize('door', `${selectedRoom}_door_${selectedDoor}`);
						const area = calculateCustomArea(customSize.width, customSize.height);
						finalPrice = area * 500; // ₹500 per sq ft for doors
					} else {
						const area = parseFloat(size.id.split('x')[0]) * parseFloat(size.id.split('x')[1]);
						finalPrice = area * 500; // ₹500 per sq ft for doors
					}
				} else if (isWallMakeoverCategory()) {
					finalPrice = size.area * 300; // ₹300 per sq ft for wall makeover
				} else if (isWindowCategory()) {
					finalPrice = size.area * 200; // ₹200 per sq ft for window work
				} else if (isFalseCeilingCategory()) {
					finalPrice = size.area * 400; // ₹400 per sq ft for false ceiling work
				} else if (isFabricationCategory()) {
					finalPrice = size.area * 600; // ₹600 per sq ft for fabrication work
				} else if (isChawkhatCategory()) {
					// For chawkhat, consider thickness in pricing
					const thickness = size.thickness || 2; // Default 2 inch
					finalPrice = size.area * 500 * (parseFloat(thickness) / 2); // ₹500 per sq ft base, adjusted for thickness
				} else {
					finalPrice = size.price || product.price;
				}
			}
			const productName = size ? `${product.name} (${size.name})` : product.name;

			// Get room name for display
			const currentRoomStructure = getCurrentRoomStructure();
			const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);

			const cartItem = {
				...product,
				name: productName,
				price: finalPrice,
				quantity: 1,
				roomKey: roomKey,
				roomName: roomInfo?.name || selectedRoom,
				roomType: roomInfo?.type || 'room',
				cartItemId: cartItemId,
				// Store category and subcategory info for cart grouping and editing
				category_id: selectedCategory?.id,
				subcategory_id: selectedSubcategory?.id,
				categoryName: selectedCategory?.name,
				subcategoryName: selectedSubcategory?.name,
				// Store addon info if it's an addon product
				...(isAddonProduct && {
					addonId: selectedAddon?.id || product.addonId,
					addonName: selectedAddon?.name || product.addonName,
					isAddonProduct: true
				}),
				// Store size info for all categories (includes area information)
				...(size && {
					selectedSize: size,
					area: size.area || 0,
					sizeName: size.name,
					sizeId: size.id
				})
			};

			console.log('=== CART ITEM DEBUG ===');
			console.log('Product:', product.name);
			console.log('Size:', size);
			console.log('Cart Item Area:', cartItem.area);
			console.log('Cart Item SelectedSize:', cartItem.selectedSize);
			console.log('======================');

			return [...prevCart, cartItem];
		});

		// Track services per room
		setRoomServices(prev => ({
			...prev,
			[roomKey]: [...(prev[roomKey] || []), product.id].filter((id, index, arr) => arr.indexOf(id) === index)
		}));

		// Auto-expand the room, category and subcategory in cart when item is added
		const categoryName = selectedCategory?.name;
		const subcategoryName = selectedSubcategory?.name;

		// Expand room
		setExpandedRooms(prev => ({
			...prev,
			[roomKey]: true
		}));

		// Expand category within room
		if (categoryName) {
			setExpandedCategories(prev => ({
				...prev,
				[`${roomKey}-${categoryName}`]: true
			}));
		}

		// Expand subcategory within room-category
		if (categoryName && subcategoryName) {
			setExpandedSubcategories(prev => ({
				...prev,
				[`${roomKey}-${categoryName}-${subcategoryName}`]: true
			}));
		}

		// Show success notification
		const sizeText = size ? ` (${size.name})` : '';
		const currentRoomStructure = getCurrentRoomStructure();
		const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
		const locationText = roomInfo?.name || selectedRoom;
		showNotification(`${product.name}${sizeText} added to cart for ${locationText}`, "success");
	};

	// Remove from cart function
	const removeFromCart = (cartItemId) => {
		setCart((prevCart) => {
			const itemToRemove = prevCart.find(item => item.cartItemId === cartItemId);
			if (itemToRemove) {
				// Update room services
				setRoomServices(prev => ({
					...prev,
					[itemToRemove.roomKey]: (prev[itemToRemove.roomKey] || []).filter(id => id !== itemToRemove.id)
				}));
			}
			return prevCart.filter((item) => item.cartItemId !== cartItemId);
		});
	};

	// Update quantity function
	const updateQuantity = (cartItemId, newQuantity) => {
		if (newQuantity < 1) return;
		setCart((prevCart) =>
			prevCart.map((item) =>
				item.cartItemId === cartItemId ? { ...item, quantity: newQuantity } : item
			)
		);
	};

	// Calculate total
	const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

	// Group cart items by room, then category, then subcategory
	const groupCartItems = () => {
		const grouped = {};

		cart.forEach(item => {
			const roomKey = item.roomKey || 'room_1';
			const roomName = item.roomName || roomKey;
			const categoryName = item.categoryName || 'Unknown Category';
			const subcategoryName = item.subcategoryName || 'Unknown Subcategory';

			// Determine if this is a bathroom item
			const isBathroomItem = item.categoryName?.toLowerCase().includes('bathroom') ||
				item.categoryName?.toLowerCase().includes('bath') ||
				roomKey.startsWith('bathroom_');

			// Use bathroom-specific grouping for bathroom items
			const groupKey = isBathroomItem ? roomKey : roomKey;
			const groupName = isBathroomItem ? roomName : roomName;
			const groupType = isBathroomItem ? 'bathroom' : (item.roomType || 'room');

			// Initialize room/bathroom if not exists
			if (!grouped[groupKey]) {
				grouped[groupKey] = {
					roomName: groupName,
					roomType: groupType,
					categories: {}
				};
			}

			// Initialize category within room if not exists
			if (!grouped[groupKey].categories[categoryName]) {
				grouped[groupKey].categories[categoryName] = {
					categoryId: item.category_id,
					subcategories: {}
				};
			}

			// Initialize subcategory within category if not exists
			if (!grouped[groupKey].categories[categoryName].subcategories[subcategoryName]) {
				grouped[groupKey].categories[categoryName].subcategories[subcategoryName] = {
					subcategoryId: item.subcategory_id,
					products: []
				};
			}

			grouped[groupKey].categories[categoryName].subcategories[subcategoryName].products.push(item);
		});

		return grouped;
	};

	// State for collapsed/expanded sections - room-based hierarchy
	const [expandedRooms, setExpandedRooms] = useState({});
	const [expandedCategories, setExpandedCategories] = useState({});
	const [expandedSubcategories, setExpandedSubcategories] = useState({});

	// Toggle room expansion
	const toggleRoom = (roomKey) => {
		setExpandedRooms(prev => ({
			...prev,
			[roomKey]: !prev[roomKey]
		}));
	};

	// Toggle category expansion within a room
	const toggleCategory = (roomKey, categoryName) => {
		const key = `${roomKey}-${categoryName}`;
		setExpandedCategories(prev => ({
			...prev,
			[key]: !prev[key]
		}));
	};

	// Toggle subcategory expansion within a room-category
	const toggleSubcategory = (roomKey, categoryName, subcategoryName) => {
		const key = `${roomKey}-${categoryName}-${subcategoryName}`;
		setExpandedSubcategories(prev => ({
			...prev,
			[key]: !prev[key]
		}));
	};

	// Test function to verify button click works
	const testEditClick = (item) => {
		// alert(`Edit clicked for: ${item.name}\nCategory ID: ${item.category_id}\nSubcategory ID: ${item.subcategory_id}`);
		editProduct(item);
	};

	// Edit product - navigate back to that category/subcategory
	const editProduct = async (item) => {
		console.log('=== EDIT PRODUCT DEBUG ===');
		console.log('Editing product:', item.name);
		console.log('Item data:', item);
		console.log('Available categories:', categories.map(c => ({ id: c.id, name: c.name })));
		console.log('Looking for category_id:', item.category_id);

		const category = categories.find(cat => cat.id === item.category_id);
		console.log('Found category:', category);

		if (category) {
			console.log('Found category:', category.name);

			// Set the room context for editing first
			if (item.roomKey) {
				setSelectedRoom(item.roomKey);
			}

			// Set the category first
			setSelectedCategory(category);

			// If we need to set a subcategory, fetch the subcategories for this category
			if (item.subcategory_id) {
				try {
					const response = await fetch(`/api/subcategories?category_id=${category.id}`);
					if (response.ok) {
						const data = await response.json();
						const targetSubcategory = data.subcategories?.find(sub => sub.id === item.subcategory_id);
						if (targetSubcategory) {
							console.log('Found subcategory:', targetSubcategory.name);
							// Small delay to ensure category is set first
							setTimeout(() => {
								setSelectedSubcategory(targetSubcategory);
							}, 100);
						}
					}
				} catch (error) {
					console.error('Error fetching subcategories for edit:', error);
				}
			} else {
				// Clear subcategory if item doesn't have one
				setSelectedSubcategory(null);
			}

			console.log('Edit navigation completed');
		} else {
			console.error('Category not found for item:', item);
		}
	};

	// Category navigation functions
	const getCurrentCategoryIndex = () => {
		return categories.findIndex(cat => cat.id === selectedCategory?.id);
	};

	const goToNextCategory = () => {
		const currentIndex = getCurrentCategoryIndex();
		if (currentIndex < categories.length - 1) {
			const nextCategory = categories[currentIndex + 1];
			console.log("Moving to next category:", nextCategory);
			// Reset category-specific fields if switching categories
			resetCategoryFieldsIfNeeded(nextCategory);
			setSelectedCategory(nextCategory);
			setSelectedSubcategory(null); // Reset subcategory
		} else {
			// Reached the end of categories
			console.log("Completed all categories");
			if (cart.length > 0) {
				// Has items in cart, go to cart page
				showNotification("You have completed all service categories! Proceeding to your cart...", "success");
				setTimeout(() => {
					router.push("/cart");
				}, 1500);
			} else {
				// No items in cart, show completion message
				showNotification("You have completed all service categories! You can continue browsing or proceed to estimate when ready.", "info");
			}
		}
	};

	const goToPreviousCategory = () => {
		const currentIndex = getCurrentCategoryIndex();
		if (currentIndex > 0) {
			const prevCategory = categories[currentIndex - 1];
			console.log("Moving to previous category:", prevCategory);
			// Reset category-specific fields if switching categories
			resetCategoryFieldsIfNeeded(prevCategory);
			setSelectedCategory(prevCategory);
			setSelectedSubcategory(null); // Reset subcategory
		}
	};

	// Skip current category (user doesn't want services from this category)
	const handleSkipCategory = () => {
		console.log(`Skipping category: ${selectedCategory?.name} for Room ${selectedRoom}`);
		goToNextCategory();
	};

	// Save current category progress and move to next
	const handleSaveCategory = () => {
		if (isBathroomCategory()) {
			if (!totalBathrooms || totalBathrooms <= 0) {
				showNotification("Please add at least one bathroom first", "warning");
				return;
			}
			if (!bathroomArea || bathroomArea <= 0) {
				showNotification("Please enter the bathroom area", "warning");
				return;
			}
		} else {
			if (!rooms || rooms <= 0) {
				showNotification("Please set the number of rooms first", "warning");
				return;
			}
		}

		// Additional validation for kitchen category
		if (isKitchenCategory()) {
			if (!kitchenArea || kitchenArea <= 0) {
				showNotification("Please enter the kitchen area", "warning");
				return;
			}
		}

		// Save current state (area, rooms, etc.)
		const currentState = {
			area: convertToSqFt(area, areaUnit),
			originalArea: parseFloat(area),
			areaUnit: areaUnit,
			rooms: parseInt(rooms),
			selectedRoom: selectedRoom,
			categoryId: selectedCategory?.id,
			categoryName: selectedCategory?.name,
			timestamp: new Date().toISOString(),
			// Bathroom-specific data
			...(isBathroomCategory() && {
				bathroomArea: convertToSqFt(bathroomArea, bathroomAreaUnit),
				originalBathroomArea: parseFloat(bathroomArea),
				bathroomAreaUnit: bathroomAreaUnit,
				bathroomsPerRoom: parseInt(bathroomsPerRoom),
				totalBathrooms: parseInt(bathroomsPerRoom) * parseInt(rooms),
				selectedWallSurface: selectedWallSurface
			}),
			// Kitchen-specific data
			...(isKitchenCategory() && {
				kitchenArea: convertToSqFt(kitchenArea, kitchenAreaUnit),
				originalKitchenArea: parseFloat(kitchenArea),
				kitchenAreaUnit: kitchenAreaUnit,
				selectedKitchenType: selectedKitchenType
			})
		};

		// Handle sequential navigation (Room 1 -> Room 2 -> Living Area -> Next Category)
		const currentRoomStructure = getCurrentRoomStructure();
		const currentRoomIndex = currentRoomStructure.findIndex(r => r.key === selectedRoom);

		if (currentRoomIndex !== -1 && currentRoomIndex < currentRoomStructure.length - 1) {
			// Move to next room in the current category
			const nextRoom = currentRoomStructure[currentRoomIndex + 1];
			setSelectedRoom(nextRoom.key);

			// Show notification and scroll to top of category content
			showNotification(`Moving to ${nextRoom.name}`, "info");

			// Small delay then scroll
			setTimeout(() => {
				const mainContent = document.querySelector(`.${styles.centerContent}`);
				if (mainContent) {
					mainContent.scrollTo({ top: 0, behavior: 'smooth' });
				} else {
					window.scrollTo({ top: 160, behavior: 'smooth' });
				}
			}, 100);
		} else {
			// Reached the last room of the current category, move to next category
			goToNextCategory();
		}
	};

	const currentRoomStructureForNav = getCurrentRoomStructure();
	const isLastRoomOfCategory = currentRoomStructureForNav.findIndex(r => r.key === selectedRoom) === currentRoomStructureForNav.length - 1;

	// Wardrobe modal handlers
	const handleAddMoreWardrobe = () => {
		setShowWardrobeModal(true);
	};

	const handleWardrobeModalSubcategorySelect = (subcategory) => {
		setSelectedWardrobeSubcategory(subcategory);
		setShowWardrobeModal(false);
		setShowSizeModal(true);
	};

	const handleWardrobeSizeSelect = (size) => {
		if (selectedWardrobeSubcategory) {
			setSelectedWardrobeSize(size);
			setShowSizeModal(false);
			setShowProductModal(true);
		}
	};

	const handleWardrobeProductSelect = (product) => {
		if (selectedWardrobeSubcategory && selectedWardrobeSize) {
			// Calculate price based on size
			let finalPrice = product.price;
			if (selectedWardrobeSize.custom) {
				// For custom size, calculate based on area
				const customSize = getCustomSize('wardrobe', selectedRoom);
				const area = calculateCustomArea(customSize.width, customSize.height);
				finalPrice = area * 1000; // ₹1000 per sq ft for wardrobes
			} else {
				finalPrice = selectedWardrobeSize.area * 1000; // ₹1000 per sq ft for wardrobes
			}

			// Create a product-like object with the selected size
			const wardrobeProduct = {
				...product,
				price: finalPrice,
				name: `${product.name} (${selectedWardrobeSize.name})`
			};

			addToCartWithDetails(wardrobeProduct, selectedWardrobeSize);
			setShowProductModal(false);
			setSelectedWardrobeSubcategory(null);
			setSelectedWardrobeSize(null);
		}
	};

	const closeSizeModal = () => {
		setShowSizeModal(false);
		setSelectedWardrobeProduct(null);
		setSelectedWardrobeSubcategory(null);
		setSelectedWardrobeSize(null);
	};

	const closeProductModal = () => {
		setShowProductModal(false);
		setSelectedWardrobeProduct(null);
		setSelectedWardrobeSubcategory(null);
		setSelectedWardrobeSize(null);
	};

	const closeWardrobeModal = () => {
		setShowWardrobeModal(false);
	};

	// Door management functions
	const handleAddDoor = () => {
		if (selectedRoom) {
			setDoorsPerRoom(prev => ({
				...prev,
				[selectedRoom]: (prev[selectedRoom] || 1) + 1
			}));
			const newDoorNumber = (doorsPerRoom[selectedRoom] || 1) + 1;
			setSelectedDoor(newDoorNumber);
			setShowAddDoorModal(false);
			showNotification(`Door ${newDoorNumber} added to ${selectedRoom}!`, "success");
		}
	};

	const handleRemoveDoor = () => {
		if (selectedRoom && doorsPerRoom[selectedRoom] > 1) {
			const currentDoorsCount = doorsPerRoom[selectedRoom];
			setDoorsPerRoom(prev => ({
				...prev,
				[selectedRoom]: currentDoorsCount - 1
			}));

			// If selected door is the last one being removed, switch to previous door
			if (selectedDoor >= currentDoorsCount) {
				setSelectedDoor(currentDoorsCount - 1);
			}

			setShowAddDoorModal(false);
			showNotification(`Door ${currentDoorsCount} removed from ${selectedRoom}`, "success");
		}
	};

	useEffect(() => {
		if (isWardrobeCategory() && selectedSubcategory && selectedRoom) {
			const type = getTypeFromSubcategory(selectedSubcategory.name);
			const defaultId = type === 'long' ? '10x10' : '8x4';
			const key = getIndividualSizeKey(selectedCategory.name, selectedSubcategory.id, selectedRoom);
			if (!individualSizes[key]) {
				setIndividualSize(selectedCategory.name, selectedSubcategory.id, selectedRoom, defaultId);
			}
		}
	}, [selectedCategory, selectedSubcategory, selectedRoom, individualSizes]);

	// 1. Add wardrobeSelections state
	const [wardrobeSelections, setWardrobeSelections] = useState({});

	// 2. Update subcategory button onClick to set subcategory for the current room
	const handleWardrobeSubcategorySelect = (subcategory) => {
		setSelectedSubcategory(subcategory);
		const wardrobeType = getTypeFromSubcategory(subcategory.name);
		const defaultId = wardrobeType === 'long' ? '10x10' : '8x4';
		setWardrobeSelections(prev => ({
			...prev,
			[selectedRoom]: {
				subcategoryId: subcategory.id,
				sizeId: defaultId
			}
		}));
		setIndividualSize(selectedCategory.name, subcategory.id, selectedRoom, defaultId);
	};

	// 2. Update size dropdown onChange to set size for the current room/subcategory
	const handleWardrobeSizeChange = (e) => {
		const sizeId = e.target.value;
		setWardrobeSelections(prev => ({
			...prev,
			[selectedRoom]: {
				...prev[selectedRoom],
				sizeId
			}
		}));
		setIndividualSize(selectedCategory.name, selectedSubcategory?.id, selectedRoom, sizeId);
	};

	// 1. Add tvUnitSelections state
	const [tvUnitSelections, setTvUnitSelections] = useState({});

	// 2. Update subcategory button onClick to set subcategory for the current room (TV Unit)
	const handleTvUnitSubcategorySelect = (subcategory) => {
		setSelectedSubcategory(subcategory);
		const tvType = getTypeFromSubcategory(subcategory.name);
		const defaultId = tvType === 'long' ? '9x10' : '6x6';
		setTvUnitSelections(prev => ({
			...prev,
			[selectedRoom]: {
				subcategoryId: subcategory.id,
				sizeId: defaultId
			}
		}));
	};

	// 3. TV unit size dropdown onChange
	const handleTvUnitSizeChange = (e) => {
		const sizeId = e.target.value;
		setTvUnitSelections(prev => ({
			...prev,
			[selectedRoom]: {
				...prev[selectedRoom],
				sizeId
			}
		}));
	};

	// 2. Update subcategory button onClick to set subcategory for the current room (Wall Makeover)
	const handleWallMakeoverSubcategorySelect = (subcategory) => {
		setSelectedSubcategory(subcategory);
		const defaultId = '10x9'; // Default wall size
		setWallMakeoverSelections(prev => ({
			...prev,
			[selectedRoom]: {
				subcategoryId: subcategory.id,
				sizeId: defaultId
			}
		}));
	};

	// 3. Wall makeover size dropdown onChange
	const handleWallMakeoverSizeChange = (e) => {
		const sizeId = e.target.value;
		setWallMakeoverSelections(prev => ({
			...prev,
			[selectedRoom]: {
				...prev[selectedRoom],
				sizeId
			}
		}));
	};

	// Window size dropdown onChange
	const handleWindowSizeChange = (e) => {
		const sizeId = e.target.value;
		setWindowSelections(prev => ({
			...prev,
			[selectedRoom]: {
				...prev[selectedRoom],
				sizeId
			}
		}));
	};

	// False ceiling size dropdown onChange
	const handleFalseCeilingSizeChange = (e) => {
		const sizeId = e.target.value;
		setFalseCeilingSelections(prev => ({
			...prev,
			[selectedRoom]: {
				...prev[selectedRoom],
				sizeId
			}
		}));
	};

	// Fabrication size dropdown onChange
	const handleFabricationSizeChange = (e) => {
		const sizeId = e.target.value;
		setFabricationSelections(prev => ({
			...prev,
			[selectedRoom]: {
				...prev[selectedRoom],
				sizeId
			}
		}));
	};

	// Chawkhat size dropdown onChange
	const handleChawkhatSizeChange = (e) => {
		const sizeId = e.target.value;
		setChawkhatSelections(prev => ({
			...prev,
			[selectedRoom]: {
				...prev[selectedRoom],
				sizeId
			}
		}));
	};

	// Helper to get display name for TV unit type
	const getTvUnitTypeDisplayName = (type) => {
		if (type === 'long') return 'Long Wall';
		if (type === 'short') return 'Short Size';
		return type;
	};

	useEffect(() => {
		if (
			selectedCategory?.name?.toLowerCase().includes('tv unit') ||
			selectedCategory?.name?.toLowerCase().includes('tv')
		) {
			const roomStructure = getCurrentRoomStructure();
			const livingRoom = roomStructure.find(room => room.key === 'living_area');
			if (livingRoom && subcategories.length > 0 && !tvUnitSelections['living_area']) {
				// Preselect first subcategory and its default size for living area
				const subcat = subcategories[0];
				const tvType = getTypeFromSubcategory(subcat.name);
				const defaultId = tvType === 'long' ? '9x10' : '6x6';
				setTvUnitSelections(prev => ({
					...prev,
					['living_area']: {
						subcategoryId: subcat.id,
						sizeId: defaultId
					}
				}));
			}
		}
	}, [selectedCategory, subcategories, tvUnitSelections, getCurrentRoomStructure]);

	// Set default wall makeover selections when category changes
	useEffect(() => {
		console.log("Wall makeover useEffect triggered:", {
			isWallMakeoverCategory: isWallMakeoverCategory(),
			subcategoriesLength: subcategories.length,
			selectedCategory: selectedCategory?.name
		});

		if (isWallMakeoverCategory() && subcategories.length > 0) {
			const roomStructure = getCurrentRoomStructure();
			console.log("Setting default wall makeover selections for rooms:", roomStructure.map(r => r.key));

			roomStructure.forEach(room => {
				if (!wallMakeoverSelections[room.key]) {
					// Preselect first subcategory and default size for each room
					const subcat = subcategories[0];
					const defaultId = '10x9'; // Default wall size
					console.log(`Setting default for ${room.key}:`, { subcategoryId: subcat.id, sizeId: defaultId });

					setWallMakeoverSelections(prev => ({
						...prev,
						[room.key]: {
							subcategoryId: subcat.id,
							sizeId: defaultId
						}
					}));
				}
			});
		}
	}, [selectedCategory, subcategories, wallMakeoverSelections, getCurrentRoomStructure]);

	// Set default window selections when category changes
	useEffect(() => {
		if (isWindowCategory() && subcategories.length > 0) {
			const roomStructure = getCurrentRoomStructure();

			roomStructure.forEach(room => {
				if (!windowSelections[room.key]) {
					// Preselect first subcategory and default size for each room
					const subcat = subcategories[0];
					const defaultId = '3x4'; // Default window size

					setWindowSelections(prev => ({
						...prev,
						[room.key]: {
							subcategoryId: subcat.id,
							sizeId: defaultId
						}
					}));
				}
			});
		}
	}, [selectedCategory, subcategories, windowSelections, getCurrentRoomStructure]);

	// Set default false ceiling selections when category changes
	useEffect(() => {
		if (isFalseCeilingCategory() && subcategories.length > 0) {
			const roomStructure = getCurrentRoomStructure();
			const bhk = parseInt(rooms) || 1;

			roomStructure.forEach(room => {
				if (!falseCeilingSelections[room.key]) {
					// Preselect first subcategory and default size for each room
					const subcat = subcategories[0];
					// Use standard sizes based on BHK
					const defaultSizes = {
						1: '11x11', // 1BHK standard
						2: '12x12', // 2BHK standard
						3: '13x13', // 3BHK standard
						4: '14x14'  // 4BHK standard
					};
					const defaultId = defaultSizes[Math.min(bhk, 4)] || '11x11';

					setFalseCeilingSelections(prev => ({
						...prev,
						[room.key]: {
							subcategoryId: subcat.id,
							sizeId: defaultId
						}
					}));
				}
			});
		}
	}, [selectedCategory, subcategories, falseCeilingSelections, getCurrentRoomStructure, rooms]);

	// Set default fabrication selections when category changes
	useEffect(() => {
		if (isFabricationCategory() && subcategories.length > 0) {
			const roomStructure = getCurrentRoomStructure();

			roomStructure.forEach(room => {
				if (!fabricationSelections[room.key]) {
					// Preselect first subcategory and default size for each room
					const subcat = subcategories[0];
					const defaultId = '4x4'; // Default fabrication size

					setFabricationSelections(prev => ({
						...prev,
						[room.key]: {
							subcategoryId: subcat.id,
							sizeId: defaultId
						}
					}));
				}
			});
		}
	}, [selectedCategory, subcategories, fabricationSelections, getCurrentRoomStructure]);

	// Set default chawkhat selections when category changes
	useEffect(() => {
		if (isChawkhatCategory() && subcategories.length > 0) {
			const roomStructure = getCurrentRoomStructure();

			roomStructure.forEach(room => {
				if (!chawkhatSelections[room.key]) {
					// Preselect first subcategory and default size for each room
					const subcat = subcategories[0];
					const defaultId = '3x4'; // Default chawkhat size

					setChawkhatSelections(prev => ({
						...prev,
						[room.key]: {
							subcategoryId: subcat.id,
							sizeId: defaultId
						}
					}));
				}
			});
		}
	}, [selectedCategory, subcategories, chawkhatSelections, getCurrentRoomStructure]);

	// Add bathroom area prefilling logic
	useEffect(() => {
		if (isBathroomCategory() && rooms && !categoryConfig.bathroom.customArea) {
			const bhk = parseInt(rooms) || 1;
			// Bathroom area mapping based on BHK
			const bathroomAreaMapping = {
				1: 35,
				2: 50,
				3: 65,
				4: 80,
				5: 95
			};
			const defaultArea = bathroomAreaMapping[Math.min(bhk, 5)] || 35;

			setCategoryConfig(prev => ({
				...prev,
				bathroom: {
					...prev.bathroom,
					customArea: defaultArea.toString(),
					customAreaUnit: 'sqft'
				}
			}));
		}
	}, [isBathroomCategory(), rooms, categoryConfig.bathroom.customArea]);

	// Fetch Wall Surface category and subcategories
	useEffect(() => {
		const fetchWallSurfaceData = async () => {
			if (!isBathroomCategory()) {
				setWallSurfaceCategory(null);
				setWallSurfaceSubcategories([]);
				setWallSurfaceProducts([]);
				return;
			}

			setLoadingWallSurface(true);
			try {
				// 1. Fetch all categories to find Wall Surface
				const catRes = await fetch("/api/categories");
				const catData = await catRes.json();
				const allCategories = Array.isArray(catData.categories) ? catData.categories : [];
				const wallSurfaceCat = allCategories.find(cat =>
					cat.name?.toLowerCase().includes('wall surface')
				);

				if (!wallSurfaceCat) {
					console.log("Wall Surface category not found");
					setLoadingWallSurface(false);
					return;
				}

				setWallSurfaceCategory(wallSurfaceCat);

				// 2. Fetch subcategories for Wall Surface
				const subcatRes = await fetch(`/api/subcategories?category_id=${wallSurfaceCat.id}`);
				const subcatData = await subcatRes.json();
				const subcategories = Array.isArray(subcatData.subcategories) ? subcatData.subcategories : subcatData;
				setWallSurfaceSubcategories(subcategories);

			} catch (error) {
				console.error("Error fetching Wall Surface data:", error);
			} finally {
				setLoadingWallSurface(false);
			}
		};

		fetchWallSurfaceData();
	}, [isBathroomCategory()]);

	// Fetch products when Wall Surface subcategory is selected
	useEffect(() => {
		const fetchWallSurfaceProducts = async () => {
			if (!selectedWallSurface || !wallSurfaceCategory) {
				setWallSurfaceProducts([]);
				return;
			}

			setLoadingWallSurface(true);
			try {
				// Fetch products with both category_id and subcategory_id for proper filtering
				const prodRes = await fetch(`/api/products?category_id=${wallSurfaceCategory.id}&subcategory_id=${selectedWallSurface.id}`);
				const prodData = await prodRes.json();
				const products = Array.isArray(prodData.products) ? prodData.products : (Array.isArray(prodData) ? prodData : []);
				// Additional filter to ensure products belong to the Wall Surface category and subcategory
				const filteredProducts = products.filter(p =>
					(p.categoryId === wallSurfaceCategory.id || p.category_id === wallSurfaceCategory.id) &&
					(p.subcategoryId === selectedWallSurface.id || p.subcategory_id === selectedWallSurface.id)
				);
				setWallSurfaceProducts(filteredProducts);
			} catch (error) {
				console.error("Error fetching Wall Surface products:", error);
			} finally {
				setLoadingWallSurface(false);
			}
		};

		fetchWallSurfaceProducts();
	}, [selectedWallSurface, wallSurfaceCategory]);

	// Fetch WC category and products
	useEffect(() => {
		const fetchWcData = async () => {
			if (!isBathroomCategory()) return;

			setLoadingWcProducts(true);
			try {
				// 1. Fetch all categories to find WC
				const catRes = await fetch("/api/categories");
				const catData = await catRes.json();
				const allCategories = Array.isArray(catData.categories) ? catData.categories : [];
				const wcCat = allCategories.find(cat =>
					cat.name?.toLowerCase().includes('wc')
				);

				if (!wcCat) {
					console.log("WC category not found");
					setLoadingWcProducts(false);
					return;
				}

				setWcCategory(wcCat);

				// 2. Fetch subcategories for WC
				const subcatRes = await fetch(`/api/subcategories?category_id=${wcCat.id}`);
				const subcatData = await subcatRes.json();
				const subcategories = Array.isArray(subcatData.subcategories) ? subcatData.subcategories : subcatData;

				// 3. Fetch products for all WC subcategories
				if (subcategories.length > 0) {
					const allProducts = [];
					for (const subcat of subcategories) {
						try {
							// Fetch products with both category_id and subcategory_id for proper filtering
							const prodRes = await fetch(`/api/products?category_id=${wcCat.id}&subcategory_id=${subcat.id}`);
							const prodData = await prodRes.json();
							const products = Array.isArray(prodData.products) ? prodData.products : (Array.isArray(prodData) ? prodData : []);
							// Filter to ensure products belong to WC category and subcategory
							const filteredProducts = products.filter(p =>
								(p.categoryId === wcCat.id || p.category_id === wcCat.id) &&
								(p.subcategoryId === subcat.id || p.subcategory_id === subcat.id)
							);
							allProducts.push(...filteredProducts);
						} catch (error) {
							console.error(`Error fetching products for subcategory ${subcat.id}:`, error);
						}
					}
					// Additional filter to ensure all products belong to WC category
					const finalProducts = allProducts.filter(p =>
						(p.categoryId === wcCat.id || p.category_id === wcCat.id)
					);
					setWcProducts(finalProducts);
				} else {
					setWcProducts([]);
				}

			} catch (error) {
				console.error("Error fetching WC data:", error);
			} finally {
				setLoadingWcProducts(false);
			}
		};

		fetchWcData();
	}, [isBathroomCategory()]);

	// Wall Makeover modal handlers
	const handleAddMoreWall = () => {
		setShowWallMakeoverModal(true);
	};

	const handleWallMakeoverModalSubcategorySelect = (subcategory) => {
		setSelectedWallMakeoverSubcategory(subcategory);
		setShowWallMakeoverModal(false);
		setShowWallSizeModal(true);
	};

	const handleWallMakeoverSizeSelect = (size) => {
		if (selectedWallMakeoverSubcategory) {
			setSelectedWallMakeoverSize(size);
			setShowWallSizeModal(false);
			setShowWallProductModal(true);
		}
	};

	const handleWallMakeoverProductSelect = (product) => {
		if (selectedWallMakeoverSubcategory && selectedWallMakeoverSize) {
			// Calculate price based on size
			let finalPrice = product.price;
			if (selectedWallMakeoverSize.custom) {
				// For custom size, calculate based on area
				const customSize = getCustomSize('wallmakeover', selectedRoom);
				const area = calculateCustomArea(customSize.width, customSize.height);
				finalPrice = area * 300; // ₹300 per sq ft for wall makeover
			} else {
				finalPrice = selectedWallMakeoverSize.area * 300; // ₹300 per sq ft for wall makeover
			}

			// Create a product-like object with the selected size
			const wallMakeoverProduct = {
				...product,
				price: finalPrice,
				name: `${product.name} (${selectedWallMakeoverSize.name})`
			};

			addToCartWithDetails(wallMakeoverProduct, selectedWallMakeoverSize);
			setShowWallProductModal(false);
			setSelectedWallMakeoverSubcategory(null);
			setSelectedWallMakeoverSize(null);
		}
	};

	const closeWallSizeModal = () => {
		setShowWallSizeModal(false);
		setSelectedWallMakeoverProduct(null);
		setSelectedWallMakeoverSubcategory(null);
		setSelectedWallMakeoverSize(null);
	};

	const closeWallProductModal = () => {
		setShowWallProductModal(false);
		setSelectedWallMakeoverProduct(null);
		setSelectedWallMakeoverSubcategory(null);
		setSelectedWallMakeoverSize(null);
	};

	const closeWallMakeoverModal = () => {
		setShowWallMakeoverModal(false);
	};

	// Set default selections when selectedRoom changes (for mobile view)
	useEffect(() => {
		if (!selectedRoom || !selectedCategory || !subcategories.length) return;

		// Set default wardrobe selections
		if (isWardrobeCategory()) {
			if (!wardrobeSelections[selectedRoom]) {
				const subcat = subcategories[0];
				const wardrobeType = getTypeFromSubcategory(subcat.name);
				const defaultId = wardrobeType === 'long' ? '10x10' : '8x4';
				setWardrobeSelections(prev => ({
					...prev,
					[selectedRoom]: {
						subcategoryId: subcat.id,
						sizeId: defaultId
					}
				}));
				// Also set the selectedSubcategory so the dropdown options are populated
				if (!selectedSubcategory) {
					setSelectedSubcategory(subcat);
				}
				// Set the wardrobe length type based on the first subcategory
				setWardrobeLengthType(wardrobeType);
			}
		}

		// Set default TV unit selections
		if (selectedCategory?.name?.toLowerCase().includes('tv unit') || selectedCategory?.name?.toLowerCase().includes('tv')) {
			if (!tvUnitSelections[selectedRoom]) {
				const subcat = subcategories[0];
				const tvType = getTypeFromSubcategory(subcat.name);
				const defaultId = tvType === 'long' ? '9x10' : '6x6';
				setTvUnitSelections(prev => ({
					...prev,
					[selectedRoom]: {
						subcategoryId: subcat.id,
						sizeId: defaultId
					}
				}));
				// Also set the selectedSubcategory so the dropdown options are populated
				if (!selectedSubcategory) {
					setSelectedSubcategory(subcat);
				}
			}
		}

		// Set default wall makeover selections
		if (isWallMakeoverCategory()) {
			if (!wallMakeoverSelections[selectedRoom]) {
				const subcat = subcategories[0];
				const defaultId = '10x9'; // Default wall size
				setWallMakeoverSelections(prev => ({
					...prev,
					[selectedRoom]: {
						subcategoryId: subcat.id,
						sizeId: defaultId
					}
				}));
			}
		}

		// Set default window selections
		if (isWindowCategory()) {
			if (!windowSelections[selectedRoom]) {
				const subcat = subcategories[0];
				const defaultId = '3x4'; // Default window size
				setWindowSelections(prev => ({
					...prev,
					[selectedRoom]: {
						subcategoryId: subcat.id,
						sizeId: defaultId
					}
				}));
			}
		}

		// Set default false ceiling selections
		if (isFalseCeilingCategory()) {
			if (!falseCeilingSelections[selectedRoom]) {
				const subcat = subcategories[0];
				const bhk = parseInt(rooms) || 1;
				const defaultSizes = {
					1: '11x11', // 1BHK standard
					2: '12x12', // 2BHK standard
					3: '13x13', // 3BHK standard
					4: '14x14'  // 4BHK standard
				};
				const defaultId = defaultSizes[Math.min(bhk, 4)] || '11x11';
				setFalseCeilingSelections(prev => ({
					...prev,
					[selectedRoom]: {
						subcategoryId: subcat.id,
						sizeId: defaultId
					}
				}));
			}
		}

		// Set default fabrication selections
		if (isFabricationCategory()) {
			if (!fabricationSelections[selectedRoom]) {
				const subcat = subcategories[0];
				const defaultId = '4x4'; // Default fabrication size
				setFabricationSelections(prev => ({
					...prev,
					[selectedRoom]: {
						subcategoryId: subcat.id,
						sizeId: defaultId
					}
				}));
			}
		}

		// Set default chawkhat selections
		if (isChawkhatCategory()) {
			if (!chawkhatSelections[selectedRoom]) {
				const subcat = subcategories[0];
				const defaultId = '3x4'; // Default chawkhat size
				setChawkhatSelections(prev => ({
					...prev,
					[selectedRoom]: {
						subcategoryId: subcat.id,
						sizeId: defaultId
					}
				}));
			}
		}

		// Set default door size for door category
		if (isDoorCategory()) {
			const doorKey = getDoorSizeKey(selectedRoom, selectedDoor);
			if (!getDoorSize(selectedRoom, selectedDoor)) {
				setDoorSize(selectedRoom, selectedDoor, '8x3'); // Default door size
			}
		}
	}, [selectedRoom, selectedCategory, subcategories, rooms, selectedDoor]);

	// Set default subcategory when category changes
	useEffect(() => {
		if (selectedCategory && subcategories.length > 0 && !selectedSubcategory) {
			// Subcategory auto-selection removed per user request
		}
	}, [selectedCategory, subcategories, selectedSubcategory]);

	if (loading) {
		return (
			<>
				<Navbar />
				<div className={styles.loading}>Loading categories...</div>
			</>
		);
	}

	if (error) {
		return (
			<>
				<Navbar />
				<div className={styles.error}>{error}</div>
			</>
		);
	}

	console.log("Current state:", {
		categories,
		selectedCategory,
		subcategories,
		selectedSubcategory,
		products,
		loading,
	});

	return (
		<>
			<Navbar />

			{/* Toast Notification */}
			{notification.show && (
				<div className={`${styles.notification} ${styles[notification.type]}`}>
					<div className={styles.notificationContent}>
						<span className={styles.notificationMessage}>{notification.message}</span>
						<button
							className={styles.notificationClose}
							onClick={hideNotification}
							aria-label="Close notification"
						>
							×
						</button>
					</div>
				</div>
			)}

			<div className={styles.container}>

				{/* ===================== MOBILE-ONLY LAYOUT ===================== */}
				<div className={styles.mobileOnly}>
					{/* 1. Category Pill Tabs */}
					<div className={styles.mobileCategoryScroll}>
						{Array.isArray(categories) && categories.map((category) => {
							const isDisabled = selectedCategory !== null && selectedCategory?.id !== category.id;
							return (
								<button
									key={category.id}
									disabled={isDisabled}
									className={`${styles.mobileCategoryPill} ${selectedCategory?.id === category.id ? styles.mobileCategoryPillActive : ''}`}
									style={isDisabled ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
									onClick={() => {
										if (isDisabled) return;
										setSelectedCategory(category);
										setSelectedSubcategory(null);
										setSelectedModel(null);
									}}
								>
									{isDisabled && <span style={{ marginRight: '6px', fontSize: '10px' }}>🔒</span>}
									{category.name}
								</button>
							);
						})}
						{/* Mobile Reset Category Button */}
						{selectedCategory && (
							<button
								onClick={() => {
									setSelectedCategory(null);
									setSelectedSubcategory(null);
									setSelectedModel(null);
									setProducts([]);
								}}
								className={styles.resetCategoryButton}
								style={{ padding: '8px 16px', borderRadius: '30px', fontSize: '12px', height: 'auto', minHeight: 'unset' }}
							>
								<span>🔄</span> Reset
							</button>
						)}
					</div>

					{/* 2. Property Info Card */}
					<div className={styles.propertyCard}>
						<button className={styles.propertyInfoBtn} onClick={() => setShowCalculationModal(true)}>
							<span className={styles.infoIcon}>i</span>
							Property Info
						</button>
						<div className={styles.areaDisplay}>
							<span className={styles.areaLabel}>Calculated Wall Area</span>
							<span className={styles.areaValue} style={{ color: '#2563eb' }}>
								{selectedCategory && area && rooms
									? `${calculateCategoryArea(selectedCategory.name)} sq ft`
									: (area ? `${area} sq ft` : '-- sq ft')}
							</span>
						</div>
					</div>

					{/* 3. Select Room */}
					{(rooms && rooms > 0) && (
						<>
							<p className={styles.sectionHeading}>Select Room</p>
							<div className={styles.roomScroll}>
								{getCurrentRoomStructure().map((room) => (
									<button
										key={room.key}
										className={`${styles.roomPill} ${selectedRoom === room.key ? styles.roomPillActive : ''}`}
										onClick={() => setSelectedRoom(room.key)}
									>
										{room.name}
									</button>
								))}
							</div>
						</>
					)}

					{/* 4. Choose Type Section */}
					{selectedCategory && (
						<>
							<div className={styles.typeDropdownHeader}>
								<span>Choose {selectedCategory.name} Type</span>
								<span>▾</span>
							</div>

							{/* 5. Horizontal Subcategory Card Carousel */}
							<div className={styles.typeCarousel}>
								{loadingSubcategories ? (
									<div style={{ padding: '20px', color: '#94a3b8' }}>Loading...</div>
								) : (
									Array.isArray(subcategories) && subcategories
										.filter(sub => !(isBathroomCategory() && sub.name.toLowerCase().includes('wc')))
										.map((subcategory) => (
											<div
												key={subcategory.id}
												className={`${styles.carouselCard} ${selectedSubcategory?.id === subcategory.id ? styles.carouselCardActive : ''}`}
												onClick={() => {
													if (selectedSubcategory?.id === subcategory.id) {
														setSelectedSubcategory(null);
														setSelectedModel(null);
														return;
													}
													if (selectedCategory?.name?.toLowerCase().includes('wardrobe')) {
														handleWardrobeSubcategorySelect(subcategory);
														setWardrobeLengthType(getTypeFromSubcategory(subcategory.name));
													} else if (selectedCategory?.name?.toLowerCase().includes('tv unit') || selectedCategory?.name?.toLowerCase().includes('tv')) {
														handleTvUnitSubcategorySelect(subcategory);
													} else if (isWallMakeoverCategory()) {
														handleWallMakeoverSubcategorySelect(subcategory);
													} else {
														setSelectedSubcategory(subcategory);
														setSelectedModel(null);
													}
												}}
											>
												<img
													src={subcategory.imageUrl || subcategory.image_url || '/images/placeholder.jpg'}
													alt={subcategory.name}
													className={styles.carouselCardImage}
												/>
												{selectedSubcategory?.id === subcategory.id && (
													<div className={styles.cardCheckmark}>✓</div>
												)}
												<div className={styles.carouselCardContent}>
													<span className={styles.carouselCardTitle}>{subcategory.name}</span>
													<span className={styles.carouselCardDesc}>
														{subcategory.description || `${subcategory.name} designs for your home interior.`}
													</span>
												</div>
											</div>
										))
								)}
							</div>
						</>
					)}

					{/* 5.5 Products / Models Section for Mobile */}
					{selectedSubcategory && (
						<div className={styles.mobileProductsSection} style={{ padding: '0 16px 20px 16px' }}>
							<div className={styles.productsHeader} style={{ marginBottom: '16px' }}>
								<h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>
									{selectedSubcategory.name} Products
								</h3>
								<p className={styles.productsCount} style={{ fontSize: '13px', color: '#64748b' }}>
									{shouldShowModels(selectedCategory?.name)
										? `${models.length} options available`
										: `${products.filter(p => !selectedSubcategory || p.subcategory_id === selectedSubcategory.id || p.subcategoryId === selectedSubcategory.id).length} options available`
									}
								</p>
							</div>

							{(loadingProducts || loadingModels) ? (
								<div className={styles.loading} style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>
							) : (
								<div className={styles.productsGrid}>
									{shouldShowModels(selectedCategory?.name) ? (
										Array.isArray(models) && models.map((model) => {
											const productImages = model.modelProducts
												?.map(mp => mp.product?.imageUrl || mp.product?.image_url)
												.filter(Boolean) || [];
											const modelPrice = calculateModelPriceHelper(model);
											return (
												<div key={model.id} className={styles.productCard}>
													<div className={styles.productImageContainer}>
														<ModelImageCarousel
															productImages={productImages}
															modelName={model.name}
														/>
													</div>
													<div className={styles.productDetails}>
														<h3 style={{ fontSize: '14px', fontWeight: 600 }}>{model.name}</h3>
														<div className={styles.productFooter}>
															<span className={styles.price} style={{ fontSize: '15px', fontWeight: 700, color: '#2563eb' }}>
																₹{modelPrice.toFixed(2)}
															</span>
															<button
																className={styles.addToCartButton}
																style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '12px' }}
																onClick={() => addModelToCart(model)}
															>
																Add
															</button>
														</div>
													</div>
												</div>
											);
										})
									) : (
										Array.isArray(products) && products
											.filter(product =>
												!selectedSubcategory ||
												product.subcategory_id === selectedSubcategory.id ||
												product.subcategoryId === selectedSubcategory.id
											)
											.map((product) => (
												<div key={product.id} className={styles.productCard}>
													<div className={styles.productImageContainer}>
														<img
															src={product.image_url || product.imageUrl || '/images/placeholder.jpg'}
															alt={product.name}
															className={styles.productImage}
														/>
													</div>
													<div className={styles.productDetails}>
														<h3 style={{ fontSize: '14px', fontWeight: 600 }}>{product.name}</h3>
														<div className={styles.productFooter}>
															<span className={styles.price} style={{ fontSize: '15px', fontWeight: 700, color: '#2563eb' }}>
																₹{parseFloat(product.price || 0).toFixed(2)}
															</span>
															<button
																className={styles.addToCartButton}
																style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '12px' }}
																onClick={() => addToCart(product)}
															>
																Add
															</button>
														</div>
													</div>
												</div>
											))
									)}
								</div>
							)}

							{/* Show message if no products/models found */}
							{((shouldShowModels(selectedCategory?.name) && models.length === 0) ||
								(!shouldShowModels(selectedCategory?.name) && products.filter(p => !selectedSubcategory || p.subcategory_id === selectedSubcategory.id || p.subcategoryId === selectedSubcategory.id).length === 0)) &&
								!(loadingProducts || loadingModels) && (
									<div style={{ padding: '40px 20px', textAlign: 'center', background: 'white', borderRadius: '16px', marginTop: '10px' }}>
										<p style={{ color: '#64748b' }}>No products available for this selection.</p>
									</div>
								)}
						</div>
					)}

					{/* 6. Floating Action Bar - View Estimate + Add Custom + Cart FAB */}
					<div className={styles.floatingNavigationBar}>
						<button className={styles.estimatePill} onClick={() => router.push('/estimate')}>
							<FaFileAlt style={{ fontSize: '18px' }} />
							<span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
								<span style={{ fontSize: '10px', fontWeight: 500, opacity: 0.8, textTransform: 'none' }}>View Estimate</span>
								<span style={{ fontSize: '15px', fontWeight: 800 }}>
									₹{cart.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 1)), 0).toFixed(2)}
								</span>
							</span>
						</button>
						<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
							{selectedRoom && (
								<span style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>
									{getCurrentRoomStructure().find(r => r.key === selectedRoom)?.name || selectedRoom}
								</span>
							)}
							{/* <button className={styles.addCustomPill} onClick={() => setShowCalculationModal(true)}>
								Add Custom
							</button> */}
							<button className={styles.fabCart} onClick={() => setShowCartModal(true)}>
								<FaShoppingCart />
								{cart.length > 0 && <span className={styles.fabCartBadge}>{cart.length}</span>}
							</button>
						</div>
					</div>

					{/* 7. Fixed Bottom Footer Prev/Next */}
					<div className={styles.fixedFooterBar}>
						<button
							className={styles.footerBtnPrev}
							onClick={goToPreviousCategory}
							disabled={getCurrentCategoryIndex() === 0}
						>
							‹ Prev
						</button>
						<button
							className={styles.footerBtnNext}
							onClick={handleSaveCategory}
							disabled={isLastRoomOfCategory}
							style={isLastRoomOfCategory ? { opacity: 0.5, cursor: 'not-allowed', backgroundColor: '#cbd5e1' } : {}}
						>
							Save & Next
						</button>
					</div>
				</div>
				{/* ===================== END MOBILE-ONLY LAYOUT ===================== */}

				{/* ===================== DESKTOP-ONLY LAYOUT ===================== */}

				{/* Mobile Title - desktop only (mobile has its own layout above) */}
				<div className={`${styles.mobileTitle} ${styles.desktopOnly}`}>
					<h1>Customise Your Home</h1>
				</div>

				{/* Guidance Banner for Mobile */}
				{(!area || !rooms || area === "0" || rooms === "0") && (
					<div className={styles.guidanceBanner}>
						<div className={styles.guidanceContent}>
							<div className={styles.guidanceText}>
								<span className={styles.guidanceIcon}>⚠️</span>
								<p>Set your House Area & BHK for accurate estimates</p>
							</div>
							<button
								className={styles.guidanceButton}
								onClick={() => setShowCalculationModal(true)}
							>
								SET NOW
							</button>
						</div>
					</div>
				)}

				{/* Mobile Action Buttons - desktop only (mobile has floating bar above) */}
				<div className={`${styles.mobileActions} ${styles.desktopOnly}`}>
					<button
						className={`${styles.mobileActionButton} ${styles.statsButton} ${(!area || !rooms || area === "0" || rooms === "0") ? styles.pulseEffect : ""}`}
						onClick={() => setShowCalculationModal(true)}
						title="View Area/Rooms"
					>
						<FaChartBar />
					</button>
					<button
						className={`${styles.mobileActionButton} ${styles.cartButton}`}
						onClick={() => setShowCartModal(true)}
						title="View Cart"
					>
						<FaShoppingCart />
						{cart.length > 0 && <span className={styles.cartBadge}>{cart.length}</span>}
					</button>
				</div>

				{/* Categories Tab Bar - desktop only */}
				<div className={`${styles.categoryHeaderActions} ${styles.desktopOnly}`}>
					<div className={styles.categoriesTabContainer}>
						<div className={styles.categoriesTab}>
							{Array.isArray(categories) &&
								categories.map((category) => {
									// Disable all categories except the currently selected one to enforce wizard flow, but only if one is selected
									const isDisabled = selectedCategory !== null && selectedCategory?.id !== category.id;

									return (
										<button
											key={category.id}
											disabled={isDisabled}
											title={isDisabled ? "Click 'Reset Category' to select a different category" : "Select category"}
											style={isDisabled ? { opacity: 0.5, cursor: "not-allowed" } : {}}
											className={`${styles.categoryTab} ${selectedCategory?.id === category.id ? styles.active : ""
												}`}
											onClick={() => {
												if (isDisabled) return;
												console.log("Category clicked:", category);
												setSelectedCategory(category);
												setSelectedSubcategory(null); // Reset subcategory when category changes
											}}>
											{isDisabled && <span style={{ marginRight: '6px', fontSize: '12px' }}>🔒</span>}
											{category.name}
										</button>
									);
								})}
						</div>
					</div>

					{/* Reset Category Button */}
					{selectedCategory && (
						<button
							onClick={() => {
								// clear selections to allow switching
								setSelectedCategory(null);
								setSelectedSubcategory(null);
								setSelectedModel(null);
								setProducts([]);
							}}
							className={styles.resetCategoryButton}
							title="Clear current category selection to choose another category"
						>
							<span>🔄</span> Reset Category
						</button>
					)}
				</div>

				<div className={`${styles.mainContent} ${styles.desktopOnly}`}>
					{/* Left Form Sidebar */}
					<div className={styles.formSidebar + ' ' + styles.hideOnMobile}>
						{/* Property Info Header */}
						<div className={styles.propertyInfoTitle}>Property Info</div>

						<div className={styles.formSection}>
							<label className={styles.formLabel}>Area (Sq Ft)</label>
							<div className={styles.propertyDisplayRow}>
								<span className={styles.propertyDisplayValue}>{area || '—'}</span>
								<button
									className={styles.propertyEditBtn}
									onClick={() => {
										const newArea = prompt('Enter area in Sq Ft:', area);
										if (newArea !== null) setArea(newArea);
									}}
								>
									✒ EDIT
								</button>
							</div>
						</div>

						<div className={styles.formSection}>
							<label className={styles.formLabel}>No of BHK</label>
							<div className={styles.propertyDisplayRow}>
								<span className={styles.propertyDisplayValue}>{rooms || '—'}</span>
								<button
									className={styles.propertyEditBtn}
									onClick={() => {
										const newRooms = prompt('Enter number of BHK:', rooms);
										if (newRooms !== null) setRooms(newRooms);
									}}
								>
									✒ EDIT
								</button>
							</div>
						</div>

						{/* Bathroom-specific inputs */}
						{isBathroomCategory() && (
							<>
								<div className={styles.formSection}>
									<label className={styles.formLabel}>Area of Bathroom</label>
									<div className={styles.areaInputGroup}>
										<div className={styles.areaInputWrapper}>
											<input
												type="number"
												className={styles.formInput}
												placeholder="Enter area"
												value={categoryConfig.bathroom.customArea}
												onChange={(e) => setCategoryConfig(prev => ({
													...prev,
													bathroom: { ...prev.bathroom, customArea: e.target.value }
												}))}
											/>
											<select
												value={categoryConfig.bathroom.customAreaUnit}
												onChange={(e) => setCategoryConfig(prev => ({
													...prev,
													bathroom: { ...prev.bathroom, customAreaUnit: e.target.value }
												}))}
												className={styles.unitSelect}
											>
												<option value="sqft">Sq Ft</option>
												<option value="sqyard">Sq Yard</option>
											</select>
										</div>
									</div>
								</div>
							</>
						)}

						{/* Kitchen-specific inputs */}
						{isKitchenCategory() && (
							<>
								<div className={styles.formSection}>
									<label className={styles.formLabel}>Area of Kitchen</label>
									<div className={styles.areaInputGroup}>
										<div className={styles.areaInputWrapper}>
											<input
												type="number"
												className={styles.formInput}
												placeholder={`Enter kitchen area in ${getUnitDisplay(kitchenAreaUnit)}`}
												value={kitchenArea}
												onChange={(e) => setKitchenArea(e.target.value)}
											/>
											<select
												value={kitchenAreaUnit}
												onChange={(e) => setKitchenAreaUnit(e.target.value)}
												className={styles.unitSelect}
											>
												<option value="sqft">Sq Ft</option>
												<option value="sqyard">Sq Yard (Gaj)</option>
											</select>
										</div>
										<button className={styles.editButton}>EDIT</button>
									</div>

								</div>
							</>
						)}



						{/* Door Size Selection */}
						{selectedCategory?.name?.toLowerCase().includes('door') && (
							<div className={styles.formSection}>
								<label className={styles.formLabel}>Door Sizes</label>
								<div className={styles.doorSizeInfo}>
									<p className={styles.doorSizeNote}>
										Default door count based on BHK: {(() => {
											const doorCounts = { 1: 3, 2: 5, 3: 7, 4: 9, 5: 11 };
											return doorCounts[Math.min(parseInt(rooms), 5)] || 3;
										})()} doors
									</p>
									<p className={styles.doorSizeNote}>
										Default size: 21 sq ft per door
									</p>
								</div>
								{/* Door size selection will be shown in the center content area */}
							</div>
						)}

						{/* Calculated Area Section */}
						{selectedCategory && rooms && area && !isBathroomCategory() && (
							<div className={styles.formSection}>
								<label className={styles.formLabel}>{selectedCategory.name} Area</label>
								{isWardrobeCategory() ? (
									<div className={styles.calculatedAreaCard}>
										<div className={styles.calculatedAreaMain}>
											<span className={styles.calculatedAreaLabel}>Wardrobe Units:</span>
										</div>
										<div>
											{(() => {
												const roomStructure = getCurrentRoomStructure();
												let totalArea = 0;
												let anySelected = false;
												console.log('Calculating wardrobe areas for rooms:', roomStructure.map(r => r.key));
												return (
													<>
														{roomStructure.map(room => {
															const selection = wardrobeSelections[room.key];
															if (!selection || !selection.subcategoryId || !selection.sizeId) {
																return (
																	<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																		<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																		<span style={{ color: '#888' }}>No wardrobe selected</span>
																	</div>
																);
															}
															const subcat = subcategories.find(s => s.id === selection.subcategoryId);
															const wardrobeType = getTypeFromSubcategory(subcat?.name);
															const sizeObj = wardrobeSizeOptions[wardrobeType].find(s => s.id === selection.sizeId);
															if (sizeObj) {
																totalArea += sizeObj.area;
																anySelected = true;
															}
															return (
																<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																	<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																	{sizeObj ? `${sizeObj.name} (${sizeObj.area} sq ft)` : <span style={{ color: '#888' }}>No wardrobe selected</span>}
																</div>
															);
														})}
														<div style={{ borderTop: '1px solid #eee', margin: '8px 0' }} />
														<div style={{ fontWeight: 600, fontSize: 15 }}>
															Total Wardrobe Area: {anySelected ? totalArea : 0} sq ft
														</div>
													</>
												);
											})()}
										</div>
									</div>
								) : (selectedCategory?.name?.toLowerCase().includes('tv unit') || selectedCategory?.name?.toLowerCase().includes('tv')) ? (
									<div className={styles.calculatedAreaCard}>
										<div className={styles.calculatedAreaMain}>
											<span className={styles.calculatedAreaLabel}>TV Unit(s):</span>
										</div>
										<div>
											{(() => {
												const roomStructure = getCurrentRoomStructure();
												let totalArea = 0;
												let anySelected = false;
												return (
													<>
														{roomStructure.map(room => {
															const selection = tvUnitSelections[room.key];
															if (!selection || !selection.subcategoryId || !selection.sizeId) {
																return (
																	<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																		<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																		<span style={{ color: '#888' }}>No TV unit selected</span>
																	</div>
																);
															}
															const subcat = subcategories.find(s => s.id === selection.subcategoryId);
															const tvType = getTypeFromSubcategory(subcat?.name);
															const sizeObj = sizeOptions.tvunit[tvType]?.find(s => s.id === selection.sizeId);
															if (sizeObj) {
																totalArea += sizeObj.area;
																anySelected = true;
															}
															return (
																<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																	<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																	{sizeObj ? `${sizeObj.name} (${sizeObj.area} sq ft)` : <span style={{ color: '#888' }}>No TV unit selected</span>}
																</div>
															);
														})}
														<div style={{ borderTop: '1px solid #eee', margin: '8px 0' }} />
														<div style={{ fontWeight: 600, fontSize: 15 }}>
															Total TV Unit Area: {anySelected ? totalArea : 0} sq ft
														</div>
													</>
												);
											})()}
										</div>
									</div>
								) : isWallMakeoverCategory() ? (
									<div className={styles.calculatedAreaCard}>
										<div className={styles.calculatedAreaMain}>
											<span className={styles.calculatedAreaLabel}>Wall Areas:</span>
										</div>
										<div>
											{(() => {
												const roomStructure = getCurrentRoomStructure();
												let totalArea = 0;
												let anySelected = false;
												return (
													<>
														{roomStructure.map(room => {
															const selection = wallMakeoverSelections[room.key];
															if (!selection || !selection.subcategoryId || !selection.sizeId) {
																return (
																	<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																		<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																		<span style={{ color: '#888' }}>No wall size selected</span>
																	</div>
																);
															}
															const sizeObj = sizeOptions.wallmakeover.find(s => s.id === selection.sizeId);
															if (sizeObj) {
																totalArea += sizeObj.area;
																anySelected = true;
															}
															return (
																<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																	<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																	{sizeObj ? `${sizeObj.name} (${sizeObj.area} sq ft)` : <span style={{ color: '#888' }}>No wall size selected</span>}
																</div>
															);
														})}
														<div style={{ borderTop: '1px solid #eee', margin: '8px 0' }} />
														<div style={{ fontWeight: 600, fontSize: 15 }}>
															Total Wall Area: {anySelected ? totalArea : 0} sq ft
														</div>
													</>
												);
											})()}
										</div>
									</div>
								) : isWindowCategory() ? (
									<div className={styles.calculatedAreaCard}>
										<div className={styles.calculatedAreaMain}>
											<span className={styles.calculatedAreaLabel}>Window Areas:</span>
										</div>
										<div>
											{(() => {
												const roomStructure = getCurrentRoomStructure();
												let totalArea = 0;
												let anySelected = false;
												return (
													<>
														{roomStructure.map(room => {
															const selection = windowSelections[room.key];
															if (!selection || !selection.sizeId) {
																return (
																	<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																		<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																		<span style={{ color: '#888' }}>No window size selected</span>
																	</div>
																);
															}
															const sizeObj = sizeOptions.window.find(s => s.id === selection.sizeId);
															if (sizeObj) {
																totalArea += sizeObj.area;
																anySelected = true;
															}
															return (
																<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																	<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																	{sizeObj ? `${sizeObj.name} (${sizeObj.area} sq ft)` : <span style={{ color: '#888' }}>No window size selected</span>}
																</div>
															);
														})}
														<div style={{ borderTop: '1px solid #eee', margin: '8px 0' }} />
														<div style={{ fontWeight: 600, fontSize: 15 }}>
															Total Window Area: {anySelected ? totalArea : 0} sq ft
														</div>
													</>
												);
											})()}
										</div>
									</div>
								) : isFalseCeilingCategory() ? (
									<div className={styles.calculatedAreaCard}>
										<div className={styles.calculatedAreaMain}>
											<span className={styles.calculatedAreaLabel}>False Ceiling Areas:</span>
										</div>
										<div>
											{(() => {
												const roomStructure = getCurrentRoomStructure();
												let totalArea = 0;
												let anySelected = false;
												return (
													<>
														{roomStructure.map(room => {
															const selection = falseCeilingSelections[room.key];
															if (!selection || !selection.sizeId) {
																return (
																	<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																		<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																		<span style={{ color: '#888' }}>No false ceiling size selected</span>
																	</div>
																);
															}
															const sizeObj = sizeOptions.falseceiling.find(s => s.id === selection.sizeId);
															if (sizeObj) {
																totalArea += sizeObj.area;
																anySelected = true;
															}
															return (
																<div key={room.key} style={{ fontSize: 14, marginBottom: 4 }}>
																	<span style={{ fontWeight: 500 }}>{room.name}:</span>{' '}
																	{sizeObj ? `${sizeObj.name} (${sizeObj.area} sq ft)` : <span style={{ color: '#888' }}>No false ceiling size selected</span>}
																</div>
															);
														})}
														<div style={{ borderTop: '1px solid #eee', margin: '8px 0' }} />
														<div style={{ fontWeight: 600, fontSize: 15 }}>
															Total False Ceiling Area: {anySelected ? totalArea : 0} sq ft
														</div>
													</>
												);
											})()}
										</div>
									</div>
								) : (
									<div className={styles.calculatedAreaCard}>
										<div className={styles.calculatedAreaMain}>
											<span className={styles.calculatedAreaLabel}>Calculated {selectedCategory?.name} Area</span>
											<span className={styles.calculatedAreaValue}>
												{calculateCategoryArea(selectedCategory.name)} sq ft
											</span>
										</div>
										<div className={styles.calculatedAreaNote}>
											{(() => {
												const category = selectedCategory.name.toLowerCase();
												if (category.includes('tile') || category.includes('flooring') || category.includes('floor')) {
													return `Area calculated: House area + 30% of house area`;
												}
												if (category.includes('paint') || category.includes('painting')) {
													return `Area calculated: Area (Sq Ft) × 3 (standard estimate for walls and ceiling)`;
												}
												if (category.includes('kitchen')) {
													return `Area calculated based on your ${rooms} BHK`;
												}
												if (category.includes('tv unit') || category.includes('tv')) {
													return `${rooms} units × ${tvUnitLengthType === 'long' ? '90' : '36'} sq ft (${tvUnitLengthType} length)`;
												}
												if (category.includes('door')) {
													const doorCounts = { 1: 3, 2: 5, 3: 7, 4: 9, 5: 11 };
													const totalDoors = doorCounts[Math.min(parseInt(rooms), 5)] || 3;
													return `${totalDoors} doors × 21 sq ft (standard size)`;
												}
												if (category.includes('wall') || category.includes('makeover')) {
													// Calculate total area from wall makeover selections
													let totalArea = 0;
													const roomStructure = getCurrentRoomStructure();
													roomStructure.forEach(room => {
														const selection = wallMakeoverSelections[room.key];
														if (selection && selection.sizeId) {
															if (selection.sizeId === 'custom' && selection.customSize) {
																totalArea += selection.customSize.area;
															} else {
																const sizeObj = sizeOptions.wallmakeover.find(s => s.id === selection.sizeId);
																if (sizeObj) {
																	totalArea += sizeObj.area;
																}
															}
														}
													});

													// If no specific sizes selected, use default calculation based on BHK
													if (totalArea === 0) {
														// Default wall area calculation: BHK * 90 sq ft per room
														const bhk = parseInt(rooms) || 1;
														return bhk * 90;
													}

													return totalArea;
												}
												if (category.includes('window')) {
													// Calculate total area from window selections
													let totalArea = 0;
													const roomStructure = getCurrentRoomStructure();
													roomStructure.forEach(room => {
														const selection = windowSelections[room.key];
														if (selection && selection.sizeId) {
															const sizeObj = sizeOptions.window.find(s => s.id === selection.sizeId);
															if (sizeObj) {
																totalArea += sizeObj.area;
															}
														}
													});

													// If no specific sizes selected, use default calculation based on BHK
													if (totalArea === 0) {
														// Default window area calculation: BHK * 12 sq ft per room
														return parseInt(rooms) * 12;
													}

													return totalArea;
												}
												if (category.includes('false ceiling') || category.includes('ceiling')) {
													// Calculate total area from false ceiling selections
													let totalArea = 0;
													const roomStructure = getCurrentRoomStructure();
													roomStructure.forEach(room => {
														const selection = falseCeilingSelections[room.key];
														if (selection && selection.sizeId) {
															const sizeObj = sizeOptions.falseceiling.find(s => s.id === selection.sizeId);
															if (sizeObj) {
																totalArea += sizeObj.area;
															}
														}
													});

													// If no specific sizes selected, use default calculation based on BHK
													if (totalArea === 0) {
														// Default false ceiling area calculation based on BHK
														const defaultSizes = {
															1: 121, // 11x11
															2: 144, // 12x12
															3: 169, // 13x13
															4: 196  // 14x14
														};
														return defaultSizes[Math.min(parseInt(rooms), 4)] || 121;
													}

													return totalArea;
												}
												return `This area is used to calculate material quantity`;
											})()}
										</div>
									</div>
								)}
							</div>
						)}

					</div>

					{/* Center Content: Subcategories + Products */}
					<div className={styles.centerContent}>
						{/* Room Selection Tabs */}
						{(isBathroomCategory() || (rooms && rooms > 0)) && (
							<div className={styles.roomTabs}>
								<span className={styles.roomTabsLabel}>Select Room</span>
								<div className={styles.roomTabsContainer}>
									{getCurrentRoomStructure().map((room) => (
										<button
											key={room.key}
											className={`${styles.roomTab} ${selectedRoom === room.key ? styles.active : ""
												}`}
											onClick={() => setSelectedRoom(room.key)}>
											{room.name}
											{roomServices[room.key] && roomServices[room.key].length > 0 && (
												<span className={styles.roomServiceCount}>
													({roomServices[room.key].length})
												</span>
											)}
										</button>
									))}
									{/* Add Bathroom Button (only for bathroom category) */}
									{isBathroomCategory() && (
										<button
											className={styles.addBathroomButton}
											onClick={() => setShowAddBathroomModal(true)}
											title="Add new bathroom"
										>
											+ Add Bathroom
										</button>
									)}
								</div>
							</div>
						)}

						{/* Door Selection Tabs (only for door categories) */}
						{isDoorCategory() && selectedRoom && rooms && rooms > 0 && (
							<div className={styles.roomTabs}>
								<div className={styles.roomTabsContainer}>
									{Array.from({ length: doorsPerRoom[selectedRoom] || 1 }, (_, index) => (
										<button
											key={`door_${index + 1}`}
											className={`${styles.roomTab} ${selectedDoor === index + 1 ? styles.active : ""
												}`}
											onClick={() => setSelectedDoor(index + 1)}>
											Door {index + 1}
										</button>
									))}
									<button
										className={styles.addBathroomButton}
										onClick={() => setShowAddDoorModal(true)}
										title="Add new door"
									>
										+ Add Door
									</button>
								</div>
							</div>
						)}



						{/* Subcategories Row - now using cards instead of picklist */}
						<div className={styles.subcategoriesRow}>
							<div className={styles.subcategoryCardsSection}>
								<h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0 0 20px 0', color: '#1f2937' }}>
									Choose {selectedCategory?.name} Type
								</h3>
								{loadingSubcategories ? (
									<div className={styles.loading} style={{ minHeight: '100px', paddingTop: '20px' }}>Loading types...</div>
								) : (
									<div className={styles.subcategoryCardsGrid}>
										{Array.isArray(subcategories) && subcategories
											.filter(subcategory => {
												if (isBathroomCategory() && subcategory.name.toLowerCase().includes('wc')) {
													return false;
												}
												return true;
											})
											.map((subcategory) => (
												<div
													key={subcategory.id}
													className={`${styles.subcategoryTypeCard} ${selectedSubcategory?.id === subcategory.id ? styles.active : ""}`}
													onClick={() => {
														if (selectedSubcategory?.id === subcategory.id) {
															setSelectedSubcategory(null);
															setSelectedModel(null);
															return;
														}
														if (selectedCategory?.name?.toLowerCase().includes('wardrobe')) {
															handleWardrobeSubcategorySelect(subcategory);
															setWardrobeLengthType(getTypeFromSubcategory(subcategory.name));
														} else if (selectedCategory?.name?.toLowerCase().includes('tv unit') || selectedCategory?.name?.toLowerCase().includes('tv')) {
															handleTvUnitSubcategorySelect(subcategory);
														} else if (isWallMakeoverCategory()) {
															handleWallMakeoverSubcategorySelect(subcategory);
														} else {
															setSelectedSubcategory(subcategory);
															setSelectedModel(null);
														}
													}}
												>
													<div className={styles.subcategoryImageContainer}>
														<img
															src={subcategory.imageUrl || subcategory.image_url || "/images/placeholder.jpg"}
															alt={subcategory.name}
															className={styles.subcategoryTypeCardImage}
														/>
														{selectedSubcategory?.id === subcategory.id && (
															<div className={styles.selectedCheckmark}>✓</div>
														)}
													</div>
													<div className={styles.subcategoryTypeCardContent}>
														<h4 className={styles.subcategoryTypeCardTitle}>{subcategory.name}</h4>
														<p className={styles.subcategoryTypeCardDescription}>
															{subcategory.description || `High-quality ${subcategory.name} designs for your home interior.`}
														</p>
													</div>
												</div>
											))}
									</div>
								)}
							</div>
						</div>

						{/* Kitchen Type Selection */}
						{isKitchenCategory() && (
							<div className={styles.kitchenTypeSection}>
								<div className={styles.kitchenTypeHeader}>
									<h3>Kitchen Type</h3>
									<p>Choose your preferred kitchen type</p>
								</div>
								<div className={styles.kitchenTypeOptions}>
									<div
										className={`${styles.kitchenTypeCard} ${selectedKitchenType === "Normal Kitchen" ? styles.active : ""}`}
										onClick={() => setSelectedKitchenType("Normal Kitchen")}
									>
										<div className={styles.kitchenTypeIcon}>🍳</div>
										<h4>Normal Kitchen</h4>
										<p>Traditional kitchen setup</p>
									</div>
									<div
										className={`${styles.kitchenTypeCard} ${selectedKitchenType === "Modular Kitchen" ? styles.active : ""}`}
										onClick={() => setSelectedKitchenType("Modular Kitchen")}
									>
										<div className={styles.kitchenTypeIcon}>🏠</div>
										<h4>Modular Kitchen</h4>
										<p>Modular kitchen design</p>
									</div>
								</div>

								{/* Wood Type Selection Cards */}
								<div className={styles.kitchenTypeSection} style={{ marginTop: '24px' }}>
									<div className={styles.kitchenTypeHeader}>
										<h3 style={{ fontSize: '16px' }}>Wood Type</h3>
										<p style={{ fontSize: '13px' }}>Select your preferred wood material</p>
									</div>
									<div className={styles.kitchenTypeOptions} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
										{[
											{ id: 'MDF', name: 'MDF', price: '₹35/sqft', icon: '🪵', desc: 'Medium Density' },
											{ id: 'HDF', name: 'HDF', price: '₹35/sqft', icon: '🌳', desc: 'High Density' },
											{ id: 'HDHMR', name: 'HDHMR', price: '₹60/sqft', icon: '💧', desc: 'Moisture Rest.' },
											{ id: 'BWP', name: 'BWP', price: '₹80/sqft', icon: '🌊', desc: 'Water Proof' },
										].map(wood => (
											<div
												key={wood.id}
												className={`${styles.kitchenTypeCard} ${selectedWoodType === wood.id ? styles.active : ""}`}
												onClick={() => setSelectedWoodType(wood.id)}
												style={{ padding: '16px 12px' }}
											>
												<div className={styles.kitchenTypeIcon} style={{ fontSize: '24px', marginBottom: '8px' }}>{wood.icon}</div>
												<h4 style={{ fontSize: '15px', marginBottom: '4px' }}>{wood.name}</h4>
												<p style={{ fontSize: '12px' }}>{wood.desc}</p>
												<span style={{ fontSize: '13px', fontWeight: '600', color: '#4f46e5', marginTop: '8px', display: 'block' }}>{wood.price}</span>
											</div>
										))}
									</div>
								</div>
							</div>
						)}



						{/* Products or Models Grid */}
						{shouldShowModels(selectedCategory?.name) && selectedModel ? (
							<div className={styles.productsSection}>
								<div className={styles.productsHeader}>
									<h3>
										{selectedModel.name || "Products"}
										{((isBathroomCategory() && totalBathrooms > 0) || (!isBathroomCategory() && rooms && rooms > 0)) &&
											(() => {
												const currentRoomStructure = getCurrentRoomStructure();
												const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
												return ` - ${roomInfo?.name || selectedRoom}`;
											})()}
									</h3>
									<p className={styles.productsCount}>
										{selectedModel.modelProducts && Array.isArray(selectedModel.modelProducts)
											? selectedModel.modelProducts.length
											: 0} products available
										{((isBathroomCategory() && totalBathrooms > 0) || (!isBathroomCategory() && rooms && rooms > 0)) &&
											(() => {
												const currentRoomStructure = getCurrentRoomStructure();
												const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
												return ` for ${roomInfo?.name || selectedRoom}`;
											})()}
									</p>
								</div>
								{((isBathroomCategory() && (!totalBathrooms || totalBathrooms <= 0)) || (!isBathroomCategory() && (!rooms || rooms <= 0))) ? (
									<div className={styles.noRoomsMessage}>
										<p>Please specify the number of {isBathroomCategory() ? 'bathrooms' : 'rooms'} to select services</p>
										<p className={styles.subText}>
											{isBathroomCategory()
												? 'Use the "+ Add Bathroom" button above to add bathrooms'
												: 'Use the form on the left to set your area and number of rooms'}
										</p>
									</div>
								) : selectedModel.modelProducts && Array.isArray(selectedModel.modelProducts) && selectedModel.modelProducts.length > 0 ? (
									<div className={styles.productsGrid}>
										{selectedModel.modelProducts
											.filter(mp => mp && mp.product) // Filter out any null products
											.map((modelProduct) => {
												const product = modelProduct.product;
												console.log("Displaying product from model:", product?.name);
												return (
													<div key={product.id} className={styles.productCard}>
														<div className={styles.productImageContainer}>
															{product.imageUrl ? (
																<img
																	src={product.imageUrl}
																	alt={product.name}
																	className={styles.productImage}
																/>
															) : (
																<div className={styles.placeholderImage}>No Image Available</div>
															)}
														</div>
														<div className={styles.productDetails}>
															<h3>{product.name}</h3>
															<p className={styles.productDescription}>
																{product.description || selectedModel.description}
															</p>
															{/* Show design price if available */}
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
																			<span className={styles.designPriceDiscounted}>₹{calculateDiscountedDesignPrice(product)}</span>
																		)}
																	</div>
																</div>
															) : product.price ? (
																<p className={styles.price}>₹{product.price}</p>
															) : null}
															<div className={styles.productFooter}>
																<button
																	className={styles.addToCartButton}
																	onClick={() => {
																		addToCart(product);
																		showNotification(`${product.name} added to cart`, "success");
																	}}
																>
																	Add
																</button>
															</div>
														</div>
													</div>
												);
											})}
									</div>
								) : (
									<div className={styles.noRoomsMessage}>
										<p>No products available for this brand</p>
									</div>
								)}
							</div>
						) : shouldShowModels(selectedCategory?.name) && selectedSubcategory ? (
							<div className={styles.productsSection}>
								<div className={styles.productsHeader}>
									<h3>
										{selectedSubcategory?.name || "All Models"}
										{((isBathroomCategory() && totalBathrooms > 0) || (!isBathroomCategory() && rooms && rooms > 0)) &&
											(() => {
												const currentRoomStructure = getCurrentRoomStructure();
												const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
												return ` - ${roomInfo?.name || selectedRoom}`;
											})()}
									</h3>
									<p className={styles.productsCount}>
										{models.length} models available
										{((isBathroomCategory() && totalBathrooms > 0) || (!isBathroomCategory() && rooms && rooms > 0)) &&
											(() => {
												const currentRoomStructure = getCurrentRoomStructure();
												const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
												return ` for ${roomInfo?.name || selectedRoom}`;
											})()}
									</p>
								</div>
								{((isBathroomCategory() && (!totalBathrooms || totalBathrooms <= 0)) || (!isBathroomCategory() && (!rooms || rooms <= 0))) ? (
									<div className={styles.noRoomsMessage}>
										<p>Please specify the number of {isBathroomCategory() ? 'bathrooms' : 'rooms'} to select services</p>
										<p className={styles.subText}>
											{isBathroomCategory()
												? 'Use the "+ Add Bathroom" button above to add bathrooms'
												: 'Use the form on the left to set your area and number of rooms'}
										</p>
									</div>
								) : loadingModels ? (
									<div className={styles.loading}>Loading models...</div>
								) : (
									<div className={styles.productsGrid}>
										{Array.isArray(models) && models.map((model) => {
											// Get all product images for carousel - check both imageUrl and image_url
											// Show 1st image from each product in the model
											const productImages = model.modelProducts
												?.map(mp => {
													const product = mp.product;
													if (!product) {
														console.log("Model product is null:", mp);
														return null;
													}
													// Get first image from product - check both field names
													const imageUrl = product.imageUrl || product.image_url || null;
													if (!imageUrl) {
														console.log("Product has no image:", product.name, product);
													}
													return imageUrl;
												})
												.filter(Boolean) || [];

											console.log("Model:", model.name, "Product Images:", productImages, "Model Products:", model.modelProducts);

											// Calculate total design price for all products in model
											const modelDesignPrice = (() => {
												if (!model.modelProducts || !Array.isArray(model.modelProducts)) {
													console.log("No model products for model:", model.name);
													return 0;
												}
												let total = 0;
												model.modelProducts.forEach((mp) => {
													const product = mp.product;
													if (!product) {
														console.log("Model product is null in price calculation");
														return;
													}
													console.log("Processing product for price:", product.name, {
														buildingMaterial: product.buildingMaterial,
														labourCost: product.labourCost,
														price: product.price
													});
													if (product.buildingMaterial || product.labourCost) {
														const designPrice = parseFloat(calculateDiscountedDesignPriceHelper(product)) || 0;
														console.log("Design price for", product.name, ":", designPrice);
														total += designPrice;
													} else if (product.price) {
														const price = parseFloat(product.price) || 0;
														console.log("Price for", product.name, ":", price);
														total += price;
													}
												});
												console.log("Total design price for model", model.name, ":", total);
												return total;
											})();

											// Calculate total MRP for all products in model
											const modelMRP = (() => {
												if (!model.modelProducts || !Array.isArray(model.modelProducts)) return 0;
												let total = 0;
												model.modelProducts.forEach((mp) => {
													const product = mp.product;
													if (!product) return;
													if (product.buildingMaterial || product.labourCost) {
														const mrp = parseFloat(calculateDesignMRPHelper(product)) || 0;
														total += mrp;
													} else if (product.price) {
														total += (parseFloat(product.price) || 0);
													}
												});
												return total;
											})();

											const hasDiscount = modelDesignPrice < modelMRP && modelMRP > 0;

											return (
												<div key={model.id} className={styles.productCard}>
													<div className={styles.productImageContainer}>
														<ModelImageCarousel
															productImages={productImages}
															modelName={model.name}
														/>
													</div>
													<div className={styles.productDetails}>
														<h3>{model.name}</h3>
														{model.description && (
															<p className={styles.productDescription}>{model.description}</p>
														)}
														<div style={{ marginTop: 8, color: '#666', fontSize: 13 }}>
															Products: {model.modelProducts && Array.isArray(model.modelProducts) ? model.modelProducts.map(mp => mp.product?.name).filter(Boolean).join(", ") || "-" : "-"}
														</div>
														{/* Display model design price - always show if calculated */}
														{(modelDesignPrice > 0 || modelMRP > 0) && (
															<div className={styles.designPriceRow} style={{ marginTop: 12 }}>
																<span className={styles.designPriceLabel}>Design Price:</span>
																<div className={styles.designPriceContainer}>
																	{hasDiscount && modelMRP > 0 ? (
																		<>
																			<span className={styles.designPriceMRP}>₹{modelMRP.toFixed(2)}</span>
																			<span className={styles.designPriceDiscounted}>₹{modelDesignPrice.toFixed(2)}</span>
																		</>
																	) : modelDesignPrice > 0 ? (
																		<span className={styles.designPriceDiscounted}>₹{modelDesignPrice.toFixed(2)}</span>
																	) : modelMRP > 0 ? (
																		<span className={styles.designPriceDiscounted}>₹{modelMRP.toFixed(2)}</span>
																	) : null}
																</div>
															</div>
														)}
														<div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', marginTop: 12 }}>
															<button
																className={styles.addToCartButton}
																onClick={() => {
																	addModelToCart(model);
																}}
															>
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
						) : (
							<div className={styles.productsSection}>
								<div className={styles.productsHeader}>
									{/* <h3>
										{selectedSubcategory?.name || "All Services"}
										{((isBathroomCategory() && totalBathrooms > 0) || (!isBathroomCategory() && rooms && rooms > 0)) && 
											(() => {
												const currentRoomStructure = getCurrentRoomStructure();
												const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
												return ` - ${roomInfo?.name || selectedRoom}`;
											})()}
									</h3> */}
									<p className={styles.productsCount}>
										{/* {products.length} services available */}
										{/* {((isBathroomCategory() && totalBathrooms > 0) || (!isBathroomCategory() && rooms && rooms > 0)) && 
											(() => {
												const currentRoomStructure = getCurrentRoomStructure();
												const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
												return ` for ${roomInfo?.name || selectedRoom}`;
											})()} */}
									</p>
								</div>

								{/* Category-specific Configuration below header */}
								{selectedCategory && (
									<div className={styles.categoryConfigSection}>

										{/* Wardrobe Length Type Dropdown */}
										{selectedCategory?.name?.toLowerCase().includes('wardrobe') && (
											<div style={{ margin: '16px 0' }}>
												<label style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, display: 'block' }}>
													Wardrobe Size for {(() => {
														const currentRoomStructure = getCurrentRoomStructure();
														const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
														return roomInfo?.name || selectedRoom;
													})()}
												</label>
												<CustomDropdown
													value={wardrobeSelections[selectedRoom]?.sizeId || ""}
													onChange={handleWardrobeSizeChange}
													placeholder="Choose wardrobe size"
													customAllowed={true}
													options={(() => {
														const wardrobeType = getTypeFromSubcategory(selectedSubcategory?.name);
														return wardrobeSizeOptions[wardrobeType] || [];
													})()}
												/>
												<CustomSizeInput
													category="wardrobe"
													roomKey={selectedRoom}
													onSizeChange={(sizeId, sizeObj) => {
														if (sizeId === 'custom') {
															setWardrobeSelections(prev => ({
																...prev,
																[selectedRoom]: {
																	...prev[selectedRoom],
																	sizeId: 'custom',
																	customSize: sizeObj
																}
															}));
														}
													}}
													selectedSizeId={wardrobeSelections[selectedRoom]?.sizeId}
												/>

												{/* Wood Type Selection Cards for Wardrobe */}
												<div className={styles.kitchenTypeSection} style={{ marginTop: '24px', marginBottom: '16px' }}>
													<div className={styles.kitchenTypeHeader}>
														<h3 style={{ fontSize: '16px' }}>Wood Type</h3>
													</div>
													<div className={styles.kitchenTypeOptions} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
														{[
															{ id: 'MDF', name: 'MDF', price: '₹35/sqft', icon: '🪵', desc: 'Medium Density' },
															{ id: 'HDF', name: 'HDF', price: '₹35/sqft', icon: '🌳', desc: 'High Density' },
															{ id: 'HDHMR', name: 'HDHMR', price: '₹60/sqft', icon: '💧', desc: 'Moisture Rest.' },
															{ id: 'BWP', name: 'BWP', price: '₹80/sqft', icon: '🌊', desc: 'Water Proof' },
														].map(wood => (
															<div
																key={wood.id}
																className={`${styles.kitchenTypeCard} ${selectedWoodType === wood.id ? styles.active : ""}`}
																onClick={() => setSelectedWoodType(wood.id)}
																style={{ padding: '16px 12px' }}
															>
																<div className={styles.kitchenTypeIcon} style={{ fontSize: '24px', marginBottom: '8px' }}>{wood.icon}</div>
																<h4 style={{ fontSize: '15px', marginBottom: '4px' }}>{wood.name}</h4>
																<p style={{ fontSize: '12px' }}>{wood.desc}</p>
																<span style={{ fontSize: '13px', fontWeight: '600', color: '#4f46e5', marginTop: '8px', display: 'block' }}>{wood.price}</span>
															</div>
														))}
													</div>
												</div>
											</div>
										)}

										{/* Door Configuration */}
										{isDoorCategory() && selectedRoom && selectedDoor && (
											// <div className={styles.configContainer}>
											// 	<h3 className={styles.configTitle}>
											// 		{(() => {
											// 			const currentRoomStructure = getCurrentRoomStructure();
											// 			const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
											// 			return `${roomInfo?.name || selectedRoom} - Door ${selectedDoor} Size`;
											// 		})()}
											// 	</h3>
											// 	<div className={styles.configRow}>
											// 		<div className={styles.configGroup}>

											// 		</div>

											// 		<div className={styles.configInfo}>
											// 			<span>Door #{selectedDoor} of {doorsPerRoom[selectedRoom] || 1} in {(() => {
											// 				const currentRoomStructure = getCurrentRoomStructure();
											// 				const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
											// 				return roomInfo?.name || selectedRoom;
											// 			})()}</span>
											// 			<span style={{ marginLeft: '16px', color: '#666' }}>
											// 				Standard: 8 x 3 ft
											// 			</span>
											// 		</div>
											// 	</div>
											// </div>
											<div>
												<label style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, display: 'block' }}>Select Door Size</label>
												<CustomDropdown
													value={getDoorSize(selectedRoom, selectedDoor)}
													onChange={(e) => setDoorSize(selectedRoom, selectedDoor, e.target.value)}
													placeholder="Choose door size"
													customAllowed={true}
													options={sizeOptions.door}
												/>
												<CustomSizeInput
													category="door"
													roomKey={`${selectedRoom}_door_${selectedDoor}`}
													onSizeChange={(sizeId, sizeObj) => {
														if (sizeId === 'custom') {
															setDoorSize(selectedRoom, selectedDoor, 'custom');
															// Store custom size for door
															setCustomSizes(prev => ({
																...prev,
																door: {
																	...prev.door,
																	[`${selectedRoom}_door_${selectedDoor}`]: {
																		width: sizeObj.name.split(' x ')[0],
																		height: sizeObj.name.split(' x ')[1].split(' ')[0]
																	}
																}
															}));
														}
													}}
													selectedSizeId={getDoorSize(selectedRoom, selectedDoor)}
												/>
											</div>
										)}

										{/* Bathroom Size Configuration */}
										{isBathroomCategory() && (
											<div className={styles.configContainer}>
												<h3 className={styles.configTitle}>Bathroom Size</h3>
												<div className={styles.configRow}>
													<div className={styles.configGroup}>
														<label className={styles.configLabel}>Area</label>
														<input
															type="number"
															placeholder="Enter area"
															value={categoryConfig.bathroom.customArea}
															onChange={(e) => setCategoryConfig(prev => ({
																...prev,
																bathroom: { ...prev.bathroom, customArea: e.target.value }
															}))}
															className={styles.configInput}
														/>
													</div>
													<div className={styles.configGroup}>
														<label className={styles.configLabel}>Unit</label>
														<CustomDropdown
															value={categoryConfig.bathroom.customAreaUnit}
															onChange={(e) => setCategoryConfig(prev => ({
																...prev,
																bathroom: { ...prev.bathroom, customAreaUnit: e.target.value }
															}))}
															placeholder="Unit"
															options={[
																{ id: "sqft", name: "Sq Ft" },
																{ id: "sqyard", name: "Sq Yard" }
															]}
														/>
													</div>
												</div>
											</div>
										)}

										{selectedCategory?.name?.toLowerCase().includes('tv unit') || selectedCategory?.name?.toLowerCase().includes('tv') ? (
											<div style={{ margin: '16px 0' }}>
												<label style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, display: 'block' }}>
													TV Unit Size for {(() => {
														const currentRoomStructure = getCurrentRoomStructure();
														const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
														return roomInfo?.name || selectedRoom;
													})()}
												</label>
												<CustomDropdown
													value={tvUnitSelections[selectedRoom]?.sizeId || ""}
													onChange={handleTvUnitSizeChange}
													placeholder="Choose TV unit size"
													customAllowed={true}
													options={(() => {
														const tvType = getTypeFromSubcategory(selectedSubcategory?.name);
														return sizeOptions.tvunit[tvType] || [];
													})()}
												/>
												<CustomSizeInput
													category="tvunit"
													roomKey={selectedRoom}
													onSizeChange={(sizeId, sizeObj) => {
														if (sizeId === 'custom') {
															setTvUnitSelections(prev => ({
																...prev,
																[selectedRoom]: {
																	...prev[selectedRoom],
																	sizeId: 'custom',
																	customSize: sizeObj
																}
															}));
														}
													}}
													selectedSizeId={tvUnitSelections[selectedRoom]?.sizeId}
												/>
											</div>
										) : null}

										{/* Wall Makeover Size Dropdown */}
										{isWallMakeoverCategory() && (
											<div style={{ margin: '16px 0' }}>
												{console.log("Rendering wall makeover dropdown for room:", selectedRoom)}
												<label style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, display: 'block' }}>
													Wall Size for {(() => {
														const currentRoomStructure = getCurrentRoomStructure();
														const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
														return roomInfo?.name || selectedRoom;
													})()}
												</label>
												<CustomDropdown
													value={wallMakeoverSelections[selectedRoom]?.sizeId || ""}
													onChange={handleWallMakeoverSizeChange}
													placeholder="Choose wall size"
													customAllowed={true}
													options={sizeOptions.wallmakeover}
												/>
												<CustomSizeInput
													category="wallmakeover"
													roomKey={selectedRoom}
													onSizeChange={(sizeId, sizeObj) => {
														if (sizeId === 'custom') {
															setWallMakeoverSelections(prev => ({
																...prev,
																[selectedRoom]: {
																	...prev[selectedRoom],
																	sizeId: 'custom',
																	customSize: sizeObj
																}
															}));
														}
													}}
													selectedSizeId={wallMakeoverSelections[selectedRoom]?.sizeId}
												/>
											</div>
										)}

										{/* Wall Decor Area Display with Edit Button */}
										{isWallDecorCategory() && (
											<div style={{ margin: '16px 0' }}>
												<label style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, display: 'block' }}>
													Wall Area for {(() => {
														const currentRoomStructure = getCurrentRoomStructure();
														const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
														return roomInfo?.name || selectedRoom;
													})()}
												</label>
												<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
													<div style={{ flex: 1, padding: '10px 12px', background: '#f3f4f6', borderRadius: 6, fontSize: 15 }}>
														{wallDecorArea ? (
															<span>
																{wallDecorArea} sq ft
																{wallDecorLength && wallDecorBreadth && (
																	<span style={{ fontSize: 12, color: '#666', marginLeft: 8 }}>
																		({wallDecorLength} × {wallDecorBreadth} ft)
																	</span>
																)}
															</span>
														) : 'No area set'}
													</div>
													<button
														onClick={() => {
															// If area exists, try to calculate length and breadth (for display purposes)
															// Otherwise, keep existing values or reset
															if (wallDecorArea && parseFloat(wallDecorArea) > 0) {
																// If we have area but no length/breadth, we can't reverse calculate
																// So just keep the existing values or leave empty
																// User will need to re-enter length and breadth
															}
															setShowWallDecorAreaDialog(true);
														}}
														style={{
															padding: '10px 20px',
															background: '#4f46e5',
															color: 'white',
															border: 'none',
															borderRadius: 6,
															cursor: 'pointer',
															fontSize: 14,
															fontWeight: 500
														}}
													>
														Edit
													</button>
												</div>
											</div>
										)}

										{/* Window Size Dropdown */}
										{isWindowCategory() && (
											<div style={{ margin: '16px 0' }}>
												<label style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, display: 'block' }}>
													Window Size for {(() => {
														const currentRoomStructure = getCurrentRoomStructure();
														const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
														return roomInfo?.name || selectedRoom;
													})()}
												</label>
												<CustomDropdown
													value={windowSelections[selectedRoom]?.sizeId || ""}
													onChange={handleWindowSizeChange}
													placeholder="Choose window size"
													customAllowed={true}
													options={sizeOptions.window}
												/>
												<CustomSizeInput
													category="window"
													roomKey={selectedRoom}
													onSizeChange={(sizeId, sizeObj) => {
														if (sizeId === 'custom') {
															setWindowSelections(prev => ({
																...prev,
																[selectedRoom]: {
																	...prev[selectedRoom],
																	sizeId: 'custom',
																	customSize: sizeObj
																}
															}));
														}
													}}
													selectedSizeId={windowSelections[selectedRoom]?.sizeId}
												/>
											</div>
										)}

										{/* False Ceiling Size Dropdown */}
										{isFalseCeilingCategory() && (
											<div style={{ margin: '16px 0' }}>
												<label style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, display: 'block' }}>
													False Ceiling Size for {(() => {
														const currentRoomStructure = getCurrentRoomStructure();
														const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
														return roomInfo?.name || selectedRoom;
													})()}
												</label>
												<CustomDropdown
													value={falseCeilingSelections[selectedRoom]?.sizeId || ""}
													onChange={handleFalseCeilingSizeChange}
													placeholder="Choose false ceiling size"
													customAllowed={true}
													options={sizeOptions.falseceiling}
												/>
												<CustomSizeInput
													category="falseceiling"
													roomKey={selectedRoom}
													onSizeChange={(sizeId, sizeObj) => {
														if (sizeId === 'custom') {
															setFalseCeilingSelections(prev => ({
																...prev,
																[selectedRoom]: {
																	...prev[selectedRoom],
																	sizeId: 'custom',
																	customSize: sizeObj
																}
															}));
														}
													}}
													selectedSizeId={falseCeilingSelections[selectedRoom]?.sizeId}
												/>
											</div>
										)}

										{/* Fabrication Size Dropdown */}
										{isFabricationCategory() && (
											<div style={{ margin: '16px 0' }}>
												<label style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, display: 'block' }}>
													Fabrication Size for {(() => {
														const currentRoomStructure = getCurrentRoomStructure();
														const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
														return roomInfo?.name || selectedRoom;
													})()}
												</label>
												<CustomDropdown
													value={fabricationSelections[selectedRoom]?.sizeId || ""}
													onChange={handleFabricationSizeChange}
													placeholder="Choose fabrication size"
													customAllowed={true}
													options={sizeOptions.fabrication}
												/>
												<CustomSizeInput
													category="fabrication"
													roomKey={selectedRoom}
													onSizeChange={(sizeId, sizeObj) => {
														if (sizeId === 'custom') {
															setFabricationSelections(prev => ({
																...prev,
																[selectedRoom]: {
																	...prev[selectedRoom],
																	sizeId: 'custom',
																	customSize: sizeObj
																}
															}));
														}
													}}
													selectedSizeId={fabricationSelections[selectedRoom]?.sizeId}
												/>
											</div>
										)}

										{/* Chawkhat Size Dropdown */}
										{isChawkhatCategory() && (
											<div style={{ margin: '16px 0' }}>
												<label style={{ fontWeight: 500, fontSize: 15, marginBottom: 6, display: 'block' }}>
													Chawkhat Size for {(() => {
														const currentRoomStructure = getCurrentRoomStructure();
														const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
														return roomInfo?.name || selectedRoom;
													})()}
												</label>
												<CustomDropdown
													value={chawkhatSelections[selectedRoom]?.sizeId || ""}
													onChange={handleChawkhatSizeChange}
													placeholder="Choose chawkhat size"
													customAllowed={true}
													options={sizeOptions.chawkhat}
												/>
												<CustomSizeInput
													category="chawkhat"
													roomKey={selectedRoom}
													onSizeChange={(sizeId, sizeObj) => {
														if (sizeId === 'custom') {
															setChawkhatSelections(prev => ({
																...prev,
																[selectedRoom]: {
																	...prev[selectedRoom],
																	sizeId: 'custom',
																	customSize: sizeObj
																}
															}));
														}
													}}
													selectedSizeId={chawkhatSelections[selectedRoom]?.sizeId}
												/>
											</div>
										)}

									</div>
								)}
								{((isBathroomCategory() && (!totalBathrooms || totalBathrooms <= 0)) || (!isBathroomCategory() && (!rooms || rooms <= 0))) ? (
									<div className={styles.noRoomsMessage}>
										<p>Please specify the number of {isBathroomCategory() ? 'bathrooms' : 'rooms'} to select services</p>
										<p className={styles.subText}>
											{isBathroomCategory()
												? 'Use the "+ Add Bathroom" button above to add bathrooms'
												: 'Use the form on the left to set your area and number of rooms'}
										</p>
									</div>
								) : loadingProducts ? (
									<div className={styles.loading}>Loading services...</div>
								) : (
									<div className={styles.productsGrid}>
										{!selectedSubcategory ? (
											<div className={styles.noSubcategorySelected}>
												<p>Please select a {selectedCategory?.name} type above to view available products</p>
											</div>
										) : (Array.isArray(products) &&
											products
												.filter(product => {
													// Filter by subcategory
													const subcategoryMatch = !selectedSubcategory ||
														product.subcategory_id === selectedSubcategory.id ||
														product.subcategoryId === selectedSubcategory.id;

													if (!subcategoryMatch) return false;

													// Removed Stone Type filter as it's no longer fixed in UI


													// Removed filter by Kitchen Type for Kitchen category - show all products
													// Kitchen type is still stored and used for pricing in estimate

													return true;
												})
												.map((product) => (
													<div key={product.id} className={styles.productCard}>
														<div className={styles.productImageContainer}>
															<img
																src={product.image_url}
																alt={product.name}
																className={styles.productImage}
															/>
														</div>
														<div className={styles.productDetails}>
															<h3>{product.name}</h3>
															<p className={styles.productDescription}>
																{product.description}
															</p>

															{/* Size dropdown for wardrobe category */}
															{/* {isWardrobeCategory() && (
																<div className={styles.sizeDropdownContainer}>
																	<label className={styles.sizeLabel}>Select Size:</label>
																	<select
																		className={styles.sizeDropdown}
																		value={productSizes[product.id]?.id || ''}
																		onChange={(e) => handleProductSizeChange(product.id, e.target.value)}
																	>
																		<option value="">Choose size</option>
																		{wardrobeSizes.map((size) => (
																			<option key={size.id} value={size.id}>
																				{size.name} - ₹{size.price.toLocaleString()}
																			</option>
																		))}
																	</select>
																</div>
															)} */}

															<div className={styles.productFooter}>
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
																	<p className={styles.price}>
																		{(() => {
																			// Check for wardrobe with selected size
																			if (isWardrobeCategory() && selectedSubcategory) {
																				const sizeId = getIndividualSize(selectedCategory.name, selectedSubcategory.id, selectedRoom);
																				if (sizeId) {
																					const wardrobeType = getTypeFromSubcategory(selectedSubcategory?.name);
																					const sizeObj = sizeOptions.wardrobe[wardrobeType]?.find(size => size.id === sizeId);
																					if (sizeObj) return `₹${(sizeObj.area * 1000).toLocaleString()}`;
																				}
																			}
																			// Check for TV unit with selected size
																			if (selectedCategory?.name?.toLowerCase().includes('tv') && selectedSubcategory) {
																				const sizeId = getIndividualSize(selectedCategory.name, selectedSubcategory.id, selectedRoom);
																				if (sizeId) {
																					const tvUnitType = getTypeFromSubcategory(selectedSubcategory?.name);
																					const sizeObj = sizeOptions.tvunit[tvUnitType]?.find(size => size.id === sizeId);
																					if (sizeObj) return `₹${(sizeObj.area * 800).toLocaleString()}`;
																				}
																			}
																			// Check for door with selected size
																			if (isDoorCategory() && selectedDoor) {
																				const doorSize = getDoorSize(selectedRoom, selectedDoor);
																				if (doorSize) {
																					const sizeObj = sizeOptions.door.find(size => size.id === doorSize);
																					if (sizeObj) {
																						return `₹${(sizeObj.area * 500).toLocaleString()}`;
																					}
																				}
																			}
																			// Check for wall makeover with selected size
																			if (isWallMakeoverCategory() && selectedSubcategory) {
																				const selection = wallMakeoverSelections[selectedRoom];
																				const sizeId = selection?.sizeId;
																				if (sizeId) {
																					const sizeObj = sizeOptions.wallmakeover.find(size => size.id === sizeId);
																					if (sizeObj) return `₹${(sizeObj.area * 300).toLocaleString()}`;
																				}
																			}
																			// Check for window with selected size
																			if (isWindowCategory()) {
																				const selection = windowSelections[selectedRoom];
																				const sizeId = selection?.sizeId;
																				if (sizeId) {
																					const sizeObj = sizeOptions.window.find(size => size.id === sizeId);
																					if (sizeObj) return `₹${(sizeObj.area * 200).toLocaleString()}`;
																				}
																			}
																			// Check for false ceiling with selected size
																			if (isFalseCeilingCategory()) {
																				const selection = falseCeilingSelections[selectedRoom];
																				const sizeId = selection?.sizeId;
																				if (sizeId) {
																					const sizeObj = sizeOptions.falseceiling.find(size => size.id === sizeId);
																					if (sizeObj) return `₹${(sizeObj.area * 400).toLocaleString()}`;
																				}
																			}
																			// Check for fabrication with selected size
																			if (isFabricationCategory()) {
																				const selection = fabricationSelections[selectedRoom];
																				const sizeId = selection?.sizeId;
																				if (sizeId) {
																					const sizeObj = sizeOptions.fabrication.find(size => size.id === sizeId);
																					if (sizeObj) return `₹${(sizeObj.area * 600).toLocaleString()}`;
																				}
																			}
																			// Check for chawkhat with selected size
																			if (isChawkhatCategory()) {
																				const selection = chawkhatSelections[selectedRoom];
																				const sizeId = selection?.sizeId;
																				if (sizeId) {
																					const sizeObj = sizeOptions.chawkhat.find(size => size.id === sizeId);
																					if (sizeObj) {
																						const thickness = sizeObj.thickness || 2; // Default 2 inch
																						const price = sizeObj.area * 500 * (parseFloat(thickness) / 2);
																						return `₹${price.toLocaleString()}`;
																					}
																				}
																			}
																			// Default price
																			if (!selectedSubcategory) return "Please select a subcategory";
																			return `₹${product.price.toLocaleString()}`;
																		})()}
																	</p>
																)}
																<button
																	className={styles.addToCartButton}
																	onClick={() => addToCart(product)}>
																	Add
																</button>
															</div>
														</div>
													</div>
												))
										)}
									</div>
								)}
							</div>
						)}

						{/* Add More Wardrobe Button (only for wardrobe category) */}
						{isWardrobeCategory() && (
							<div className={styles.addMoreWardrobeSection}>
								<button
									className={styles.addMoreWardrobeButton}
									onClick={handleAddMoreWardrobe}
								>
									+ Add More Wardrobe
								</button>
							</div>
						)}

						{/* Add More Wall Button (only for wall makeover category) */}
						{isWallMakeoverCategory() && (
							<div className={styles.addMoreWardrobeSection}>
								<button
									className={styles.addMoreWardrobeButton}
									onClick={handleAddMoreWall}
								>
									+ Add More Wall
								</button>
							</div>
						)}

						{/* WC Products Section */}
						{isBathroomCategory() && (
							<div className={styles.wallSurfaceSection} style={{ marginTop: 40 }}>
								<div className={styles.wallSurfaceHeader}>
									<h3>WC</h3>
									<p>Select WC products for your bathroom</p>
								</div>
								{loadingWcProducts ? (
									<div className={styles.loading}>Loading WC products...</div>
								) : wcProducts.length > 0 ? (
									<div className={styles.productsGrid}>
										{wcProducts.map((product) => (
											<div
												key={product.id}
												className={styles.productCard}
											>
												<div className={styles.productImageContainer}>
													{product.imageUrl ? (
														<img
															src={product.imageUrl}
															alt={product.name}
															className={styles.productImage}
														/>
													) : (
														<div className={styles.placeholderImage}>No Image</div>
													)}
												</div>
												<div className={styles.productDetails}>
													<h3>{product.name}</h3>
													{product.description && (
														<p className={styles.productDescription}>
															{product.description}
														</p>
													)}
													{product.price && (
														<p className={styles.price}>₹{product.price}</p>
													)}
													<button
														className={styles.addToCartButton}
														onClick={() => addToCart(product)}
													>
														Add
													</button>
												</div>
											</div>
										))}
									</div>
								) : (
									<div style={{ color: '#888', fontSize: 16 }}>No WC products available</div>
								)}
							</div>
						)}

						{/* Addons Section (below WC section) */}
						{addons.length > 0 && (
							<div className={styles.productsSection} style={{ marginTop: 40 }}>
								<h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>Addons</h2>
								{/* Addons Grid - matching product card design */}
								<div className={styles.productsGrid}>
									{addons.map((addon) => (
										<div
											key={addon.id}
											className={`${styles.productCard} ${selectedAddon?.id === addon.id ? styles.addonCardSelected : ''}`}
											onClick={() => {
												// Only update if different addon is selected (prevent unnecessary reload)
												if (selectedAddon?.id !== addon.id) {
													setSelectedAddon(addon);
												}
											}}
											style={{ cursor: 'pointer' }}
										>
											<div className={styles.productImageContainer}>
												{addon.imageUrl ? (
													<img
														src={addon.imageUrl}
														alt={addon.name}
														className={styles.productImage}
													/>
												) : (
													<div className={styles.placeholderImage}>No Image</div>
												)}
											</div>
											<div className={styles.productDetails}>
												<h3>{addon.name}</h3>
												{addon.description && (
													<p className={styles.productDescription} title={addon.description}>
														{addon.description}
													</p>
												)}
											</div>
										</div>
									))}
								</div>
								{/* Addon Products Cards */}
								{selectedAddon && (
									<div style={{ marginTop: 24 }}>
										{loadingAddonProducts ? (
											<div className={styles.loading}>Loading addon products...</div>
										) : addonProducts.length === 0 ? (
											<div style={{ color: '#888', fontSize: 16 }}>No addon products available for this addon.</div>
										) : (
											<div className={styles.productsGrid}>
												{addonProducts.map((product) => {
													// Calculate design price for addon product
													const addonDesignPrice = (() => {
														if (product.buildingMaterial || product.labourCost) {
															return calculateDiscountedDesignPrice(product);
														}
														return null;
													})();

													return (
														<div
															key={product.id}
															className={styles.productCard}
														>
															<div className={styles.productImageContainer}>
																{product.imageUrl ? (
																	<img
																		src={product.imageUrl}
																		alt={product.name}
																		className={styles.productImage}
																	/>
																) : (
																	<div className={styles.placeholderImage}>No Image</div>
																)}
															</div>
															<div className={styles.productDetails}>
																<h3>{product.name}</h3>
																{product.description && (
																	<p className={styles.productDescription}>
																		{product.description}
																	</p>
																)}
																{addonDesignPrice ? (
																	<div className={styles.designPriceRow}>
																		<span className={styles.designPriceLabel}>MRP:</span>
																		<div className={styles.designPriceContainer}>
																			{product.discount && parseFloat(product.discount) > 0 ? (
																				<>
																					<span className={styles.designPriceMRP}>₹{calculateDesignMRP(product)}</span>
																					<span className={styles.designPriceDiscounted}>₹{addonDesignPrice}</span>
																				</>
																			) : (
																				<span className={styles.designPriceDiscounted}>₹{addonDesignPrice}</span>
																			)}
																		</div>
																	</div>
																) : product.price ? (
																	<p className={styles.price}>Starts at ₹{product.price}</p>
																) : null}
																<button
																	className={styles.addToCartButton}
																	onClick={() => addToCart(product)}
																>
																	Add
																</button>
															</div>
														</div>
													);
												})}
											</div>
										)}
									</div>
								)}
							</div>
						)}

						{/* Bathroom Wall Surface Options */}
						{isBathroomCategory() && (
							<div className={styles.wallSurfaceSection}>
								<div className={styles.wallSurfaceHeader}>
									<h3>Wall Surface</h3>
									<p>Choose your preferred wall surface option</p>
								</div>
								{loadingWallSurface ? (
									<div className={styles.loading}>Loading wall surface options...</div>
								) : wallSurfaceSubcategories.length > 0 ? (
									<>
										<div className={styles.wallSurfaceOptions}>
											{wallSurfaceSubcategories.map((subcategory) => (
												<div
													key={subcategory.id}
													className={`${styles.wallSurfaceCard} ${selectedWallSurface?.id === subcategory.id ? styles.active : ""}`}
													onClick={() => setSelectedWallSurface(subcategory)}
												>
													<div className={styles.wallSurfaceIcon}>
														{subcategory.imageUrl ? (
															<img
																src={subcategory.imageUrl}
																alt={subcategory.name}
																style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}
															/>
														) : (
															<span>🏺</span>
														)}
													</div>
													<h4>{subcategory.name}</h4>
													<p>{subcategory.description || 'Wall surface option'}</p>
												</div>
											))}
										</div>
										{/* Wall Surface Products */}
										{selectedWallSurface && wallSurfaceProducts.length > 0 && (
											<div style={{ marginTop: 24 }}>
												<h4 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>
													{selectedWallSurface.name} Products
												</h4>
												<div className={styles.productsGrid}>
													{wallSurfaceProducts.map((product) => (
														<div
															key={product.id}
															className={styles.productCard}
														>
															<div className={styles.productImageContainer}>
																{product.imageUrl ? (
																	<img
																		src={product.imageUrl}
																		alt={product.name}
																		className={styles.productImage}
																	/>
																) : (
																	<div className={styles.placeholderImage}>No Image</div>
																)}
															</div>
															<div className={styles.productDetails}>
																<h3>{product.name}</h3>
																{product.description && (
																	<p className={styles.productDescription}>
																		{product.description}
																	</p>
																)}
																{product.price && (
																	<p className={styles.price}>₹{product.price}</p>
																)}
																<button
																	className={styles.addToCartButton}
																	onClick={() => addToCart(product)}
																>
																	Add
																</button>
															</div>
														</div>
													))}
												</div>
											</div>
										)}
									</>
								) : (
									<div style={{ color: '#888', fontSize: 16 }}>No wall surface options available</div>
								)}
							</div>
						)}
						{/* Pricing & How it Works Section - Moved inside centerContent for better flow */}
						{selectedCategory && (() => {
							const categoryInfo = getCategoryInfo(selectedCategory.name);
							if (!categoryInfo) return null;

							return (
								<div className={styles.infoSection} style={{ borderTop: '1px solid #e5e7eb', marginTop: 40, background: '#fff' }}>
									<div className={styles.infoContainer} style={{ padding: '40px 24px' }}>
										{/* Price Includes Section */}
										<div className={styles.priceIncludesBox}>
											<h2 className={styles.infoTitle}>💰 Price Includes</h2>
											<ul className={styles.priceList}>
												{categoryInfo.priceIncludes.map((item, index) => (
													<li key={index} className={styles.priceItem}>
														<span className={styles.checkIcon}>
															{item.startsWith('❌') ? '✗' : '✓'}
														</span>
														<span style={{ color: item.startsWith('❌') ? '#dc2626' : 'inherit' }}>
															{item.replace('❌', '').trim()}
														</span>
													</li>
												))}
											</ul>
										</div>

										{/* How it Works Section */}
										<div className={styles.howItWorksBox}>
											<h2 className={styles.infoTitle}>📋 How it works</h2>
											{categoryInfo.howItWorks && categoryInfo.howItWorks.length > 0 ? (
												categoryInfo.howItWorks.map((section, sectionIndex) => (
													<div key={sectionIndex} style={{ marginBottom: sectionIndex < categoryInfo.howItWorks.length - 1 ? '32px' : '0' }}>
														<h3 className={styles.infoSubTitle}>
															{section.title}
														</h3>
														<div className={styles.stepsList}>
															{section.steps && section.steps.map((step, stepIndex) => (
																<div key={stepIndex} className={styles.step}>
																	<div className={styles.stepNumber}>✓</div>
																	<div className={styles.stepContent}>
																		<h3 className={styles.stepTitle}>{step.title}</h3>
																		{step.description && (
																			<p className={styles.stepDescription}>{step.description}</p>
																		)}
																	</div>
																</div>
															))}
														</div>
													</div>
												))
											) : (
												<p style={{ color: '#6b7280', fontStyle: 'italic' }}>How it works information coming soon...</p>
											)}
										</div>
									</div>
								</div>
							);
						})()}
					</div>

					{/* Shopping Cart */}
					<div className={styles.cart + ' ' + styles.hideOnMobile}>
						<div className={styles.cartHeader}>
							<h2>Your Cart</h2>
							<p className={styles.cartCount}>{cart.length} items</p>
						</div>
						{cart.length === 0 ? (
							<div className={styles.emptyCart}>
								<p>Your cart is empty</p>
								<p className={styles.emptyCartSubtext}>
									Add services to your cart
								</p>
							</div>
						) : (
							<>
								<div className={styles.cartItems}>
									{Object.entries(groupCartItems()).map(([roomKey, roomData]) => {
										// Get room icon based on room type
										const getRoomIcon = (roomType, isExpanded) => {
											switch (roomType) {
												case 'bathroom':
													return isExpanded ? '🚿' : '🛁';
												case 'kitchen':
													return isExpanded ? '🍳' : '🏠';
												case 'living':
													return isExpanded ? '🛋️' : '🏠';
												default:
													return isExpanded ? '🏠' : '🏡';
											}
										};

										return (
											<div key={roomKey} className={styles.cartRoom}>
												{/* Room Header */}
												<div
													className={styles.cartRoomHeader}
													onClick={() => toggleRoom(roomKey)}
												>
													<div className={styles.cartRoomTitle}>
														<span className={styles.roomIcon}>
															{getRoomIcon(roomData.roomType, expandedRooms[roomKey])}
														</span>
														<span className={styles.roomName}>
															{roomData.roomName}
														</span>
														<span className={styles.roomCount}>
															({Object.values(roomData.categories).reduce((total, cat) =>
																total + Object.values(cat.subcategories).reduce((catTotal, sub) => catTotal + (sub.products?.length || 0), 0), 0
															)} items)
														</span>
													</div>
													<span className={styles.expandIcon}>
														{expandedRooms[roomKey] ? '−' : '+'}
													</span>
												</div>

												{/* Room Content */}
												{expandedRooms[roomKey] && (
													<div className={styles.cartRoomContent}>
														{Object.entries(roomData.categories).map(([categoryName, categoryData]) => (
															<div key={categoryName} className={styles.cartCategory}>
																{/* Category Header */}
																<div
																	className={styles.cartCategoryHeader}
																	onClick={() => toggleCategory(roomKey, categoryName)}
																>
																	<div className={styles.cartCategoryTitle}>
																		<span className={styles.categoryIcon}>
																			{expandedCategories[`${roomKey}-${categoryName}`] ? '📂' : '📁'}
																		</span>
																		<span className={styles.categoryName}>{categoryName}</span>
																		<span className={styles.categoryCount}>
																			({Object.values(categoryData.subcategories).reduce((total, sub) => total + (sub.products?.length || 0), 0)} items)
																		</span>
																	</div>
																	<span className={styles.expandIcon}>
																		{expandedCategories[`${roomKey}-${categoryName}`] ? '−' : '+'}
																	</span>
																</div>

																{/* Category Content */}
																{expandedCategories[`${roomKey}-${categoryName}`] && (
																	<div className={styles.cartCategoryContent}>
																		{Object.entries(categoryData.subcategories).map(([subcategoryName, subcategoryData]) => (
																			<div key={subcategoryName} className={styles.cartSubcategory}>
																				{/* Subcategory Header */}
																				<div
																					className={styles.cartSubcategoryHeader}
																					onClick={() => toggleSubcategory(roomKey, categoryName, subcategoryName)}
																				>
																					<div className={styles.cartSubcategoryTitle}>
																						<span className={styles.subcategoryIcon}>
																							{expandedSubcategories[`${roomKey}-${categoryName}-${subcategoryName}`] ? '📖' : '📋'}
																						</span>
																						<span className={styles.subcategoryName}>{subcategoryName}</span>
																						<span className={styles.subcategoryCount}>
																							({subcategoryData.products?.length || 0} items)
																						</span>
																					</div>
																					<span className={styles.expandIcon}>
																						{expandedSubcategories[`${roomKey}-${categoryName}-${subcategoryName}`] ? '−' : '+'}
																					</span>
																				</div>

																				{/* Subcategory Products */}
																				{expandedSubcategories[`${roomKey}-${categoryName}-${subcategoryName}`] && (
																					<div className={styles.cartProducts}>
																						{subcategoryData.products && Array.isArray(subcategoryData.products) ? subcategoryData.products.map((item) => (
																							<div key={item.cartItemId} className={styles.cartProduct}>
																								{/* Top row: image + name + × */}
																								<div className={styles.cartProductTop}>
																									<div className={styles.cartProductImageContainer}>
																										<img
																											src={item.image_url}
																											alt={item.name}
																											className={styles.cartProductImage}
																										/>
																									</div>
																									<span className={styles.cartProductName}>{item.name}</span>
																									<button
																										className={styles.cartRemoveBtn}
																										onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeFromCart(item.cartItemId); }}
																										title="Remove" type="button"
																									>&times;</button>
																								</div>
																								{/* Bottom row: qty + total price */}
																								<div className={styles.cartProductBottom}>
																									<div className={styles.quantityControls}>
																										<button className={styles.quantityButton} onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}>-</button>
																										<span className={styles.quantityValue}>{item.quantity}</span>
																										<button className={styles.quantityButton} onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}>+</button>
																									</div>
																									<p className={styles.cartProductPrice}>&#8377;{Math.round((item.price || 0) * item.quantity).toLocaleString('en-IN')}</p>
																								</div>
																							</div>
																						)) : null}
																					</div>
																				)}
																			</div>
																		))}
																	</div>
																)}
															</div>
														))}
													</div>
												)}
											</div>
										);
									})}
								</div>
								<div className={styles.cartSummary}>
									{/* <div className={styles.cartTotal}>
										<span>Total Amount</span>
										<span>₹{total.toFixed(2)}</span>
									</div> */}
									<button
										className={styles.checkoutButton}
										onClick={() => router.push('/estimate')}
									>
										<FaFileAlt style={{ fontSize: '20px' }} />
										<div className={styles.checkoutButtonTextWrapper}>
											<span className={styles.checkoutButtonTitle}>View Estimate</span>
											<span className={styles.checkoutButtonPrice}>
												₹{cart.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 1)), 0).toFixed(2)}
											</span>
										</div>
									</button>
								</div>
							</>
						)}
					</div>
				</div>
			</div>

			{/* Add Bathroom Modal */}
			{showAddBathroomModal && (
				<div className={styles.modalOverlay} onClick={() => setShowAddBathroomModal(false)}>
					<div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>Add New Bathroom</h2>
							<button className={styles.modalCloseButton} onClick={() => setShowAddBathroomModal(false)}>×</button>
						</div>
						<div className={styles.modalBody}>
							<div className={styles.currentBathroomInfo}>
								<p>Current bathrooms: <strong>{totalBathrooms}</strong></p>
							</div>
							<div className={styles.addBathroomActions}>
								<button
									className={styles.addBathroomBtn}
									onClick={() => {
										setTotalBathrooms(prev => prev + 1);
										setShowAddBathroomModal(false);
										showNotification(`Bathroom ${totalBathrooms + 1} added successfully!`, "success");
									}}
								>
									+ Add Bathroom
								</button>
								{totalBathrooms > 1 && (
									<button
										className={styles.removeBathroomBtn}
										onClick={() => {
											if (totalBathrooms > 1) {
												setTotalBathrooms(prev => prev - 1);
												// If current selected bathroom is removed, switch to bathroom 1
												const removedBathroomKey = `bathroom_${totalBathrooms}`;
												if (selectedRoom === removedBathroomKey) {
													setSelectedRoom('bathroom_1');
												}
												showNotification(`Bathroom ${totalBathrooms} removed`, "success");
											}
										}}
									>
										- Remove Bathroom
									</button>
								)}
							</div>
							<div className={styles.bathroomNotes}>
								<p className={styles.noteText}>
									• Each bathroom can have different services and configurations
								</p>
								<p className={styles.noteText}>
									• You can switch between bathrooms using the tabs above
								</p>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Add Door Modal */}
			{showAddDoorModal && (
				<div className={styles.modalOverlay} onClick={() => setShowAddDoorModal(false)}>
					<div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>Add New Door</h2>
							<button className={styles.modalCloseButton} onClick={() => setShowAddDoorModal(false)}>×</button>
						</div>
						<div className={styles.modalBody}>
							<div className={styles.currentBathroomInfo}>
								<p>Current doors in {(() => {
									const currentRoomStructure = getCurrentRoomStructure();
									const roomInfo = currentRoomStructure.find(room => room.key === selectedRoom);
									return roomInfo?.name || selectedRoom;
								})()}: <strong>{doorsPerRoom[selectedRoom] || 1}</strong></p>
							</div>
							<div className={styles.addBathroomActions}>
								<button
									className={styles.addBathroomBtn}
									onClick={handleAddDoor}
								>
									+ Add Door
								</button>
								{doorsPerRoom[selectedRoom] > 1 && (
									<button
										className={styles.removeBathroomBtn}
										onClick={handleRemoveDoor}
									>
										- Remove Door
									</button>
								)}
							</div>
							<div className={styles.bathroomNotes}>
								<p className={styles.noteText}>
									• Each door can have different sizes and configurations
								</p>
								<p className={styles.noteText}>
									• You can switch between doors using the tabs above
								</p>
								<p className={styles.noteText}>
									• Different rooms can have different numbers of doors
								</p>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Wardrobe Subcategory Selection Modal */}
			{showWardrobeModal && (
				<div className={styles.modalOverlay} onClick={closeWardrobeModal}>
					<div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>Select Wardrobe Type</h2>
							<button className={styles.modalCloseButton} onClick={closeWardrobeModal}>×</button>
						</div>
						<div className={styles.wardrobeTypesGrid}>
							{subcategories.map((subcategory) => (
								<div
									key={subcategory.id}
									className={styles.wardrobeTypeCard}
									onClick={() => handleWardrobeModalSubcategorySelect(subcategory)}
								>
									<div className={styles.wardrobeTypeImage}>
										<img src={subcategory.imageUrl} alt={subcategory.name} />
									</div>
									<h3>{subcategory.name}</h3>
								</div>
							))}
						</div>
					</div>
				</div>
			)}

			{/* Wardrobe Size Selection Modal */}
			{showSizeModal && selectedWardrobeSubcategory && (
				<div className={styles.modalOverlay} onClick={closeSizeModal}>
					<div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>Select Size for {selectedWardrobeSubcategory.name}</h2>
							<button className={styles.modalCloseButton} onClick={closeSizeModal}>×</button>
						</div>
						<div className={styles.sizesGrid}>
							{(() => {
								const wardrobeType = getTypeFromSubcategory(selectedWardrobeSubcategory.name);
								const sizes = sizeOptions.wardrobe[wardrobeType] || [];
								return (
									<>
										{sizes.map((size) => (
											<div
												key={size.id}
												className={styles.sizeCard}
												onClick={() => handleWardrobeSizeSelect(size)}
											>
												<div className={styles.sizeInfo}>
													<h3>{size.name}</h3>
													<p className={styles.sizeDimensions}>Area: {size.area} sq ft</p>
													<p className={styles.sizePrice}>₹{(size.area * 1000).toLocaleString()}</p>
												</div>
											</div>
										))}
										{/* Custom Size Option */}
										<div
											className={styles.sizeCard}
											onClick={() => {
												// Create a custom size object
												const customSize = {
													id: 'custom',
													name: 'Custom Size',
													area: 0,
													custom: true
												};
												handleWardrobeSizeSelect(customSize);
											}}
										>
											<div className={styles.sizeInfo}>
												<h3>Custom Size</h3>
												<p className={styles.sizeDimensions}>Enter your own dimensions</p>
												<p className={styles.sizePrice}>₹0 (calculate based on area)</p>
											</div>
										</div>
									</>
								);
							})()}
						</div>
					</div>
				</div>
			)}

			{/* Wardrobe Product Selection Modal */}
			{showProductModal && selectedWardrobeSubcategory && selectedWardrobeSize && (
				<div className={styles.modalOverlay} onClick={closeProductModal}>
					<div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>Select Product for {selectedWardrobeSubcategory.name}</h2>
							<p style={{ fontSize: 14, color: '#666', marginTop: 4 }}>
								Size: {selectedWardrobeSize.name} | Price: {selectedWardrobeSize.custom ? 'Calculate based on area' : `₹${(selectedWardrobeSize.area * 1000).toLocaleString()}`}
							</p>
							<button className={styles.modalCloseButton} onClick={closeProductModal}>×</button>
						</div>

						{/* Custom Size Input for Custom Size Selection */}
						{selectedWardrobeSize.custom && (
							<div style={{ margin: '16px 0', padding: '16px', border: '1px solid #e0e7ff', borderRadius: 8, backgroundColor: '#f8fafc' }}>
								<h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: '#6366f1' }}>Enter Custom Dimensions</h3>
								<CustomSizeInput
									category="wardrobe"
									roomKey={selectedRoom}
									onSizeChange={(sizeId, sizeObj) => {
										// Update the selected size with custom dimensions
										setSelectedWardrobeSize({
											...selectedWardrobeSize,
											area: sizeObj.area,
											name: `${sizeObj.name} ft`
										});
									}}
									selectedSizeId="custom"
								/>
							</div>
						)}

						<div className={styles.productsGrid}>
							{products
								.filter(product =>
									product.subcategory_id === selectedWardrobeSubcategory.id ||
									product.subcategoryId === selectedWardrobeSubcategory.id
								)
								.map((product) => (
									<div
										key={product.id}
										className={styles.productCard}
										onClick={() => handleWardrobeProductSelect(product)}
									>
										<div className={styles.productImageContainer}>
											<img src={product.image_url} alt={product.name} className={styles.productImage} />
										</div>
										<div className={styles.productDetails}>
											<h3>{product.name}</h3>
											<p className={styles.productDescription}>{product.description}</p>
											<div className={styles.productFooter}>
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
													<p className={styles.price}>
														{selectedWardrobeSize.custom
															? 'Calculate based on area'
															: `₹${(selectedWardrobeSize.area * 1000).toLocaleString()}`
														}
													</p>
												)}
												<button className={styles.addToCartButton}>
													Select
												</button>
											</div>
										</div>
									</div>
								))}
						</div>
					</div>
				</div>
			)}

			{/* Wall Makeover Subcategory Selection Modal */}
			{showWallMakeoverModal && (
				<div className={styles.modalOverlay} onClick={closeWallMakeoverModal}>
					<div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>Select Wall Makeover Type</h2>
							<button className={styles.modalCloseButton} onClick={closeWallMakeoverModal}>×</button>
						</div>
						<div className={styles.wardrobeTypesGrid}>
							{subcategories.map((subcategory) => (
								<div
									key={subcategory.id}
									className={styles.wardrobeTypeCard}
									onClick={() => handleWallMakeoverModalSubcategorySelect(subcategory)}
								>
									<div className={styles.wardrobeTypeImage}>
										<img src={subcategory.imageUrl} alt={subcategory.name} />
									</div>
									<h3>{subcategory.name}</h3>
								</div>
							))}
						</div>
					</div>
				</div>
			)}

			{/* Wall Makeover Size Selection Modal */}
			{showWallSizeModal && selectedWallMakeoverSubcategory && (
				<div className={styles.modalOverlay} onClick={closeWallSizeModal}>
					<div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>Select Size for {selectedWallMakeoverSubcategory.name}</h2>
							<button className={styles.modalCloseButton} onClick={closeWallSizeModal}>×</button>
						</div>
						<div className={styles.sizesGrid}>
							{(() => {
								const sizes = sizeOptions.wallmakeover || [];
								return (
									<>
										{sizes.map((size) => (
											<div
												key={size.id}
												className={styles.sizeCard}
												onClick={() => handleWallMakeoverSizeSelect(size)}
											>
												<div className={styles.sizeInfo}>
													<h3>{size.name}</h3>
													<p className={styles.sizeDimensions}>Area: {size.area} sq ft</p>
													<p className={styles.sizePrice}>₹{(size.area * 300).toLocaleString()}</p>
												</div>
											</div>
										))}
										{/* Custom Size Option */}
										<div
											className={styles.sizeCard}
											onClick={() => {
												// Create a custom size object
												const customSize = {
													id: 'custom',
													name: 'Custom Size',
													area: 0,
													custom: true
												};
												handleWallMakeoverSizeSelect(customSize);
											}}
										>
											<div className={styles.sizeInfo}>
												<h3>Custom Size</h3>
												<p className={styles.sizeDimensions}>Enter your own dimensions</p>
												<p className={styles.sizePrice}>₹0 (calculate based on area)</p>
											</div>
										</div>
									</>
								);
							})()}
						</div>
					</div>
				</div>
			)}

			{/* Wall Makeover Product Selection Modal */}
			{showWallProductModal && selectedWallMakeoverSubcategory && selectedWallMakeoverSize && (
				<div className={styles.modalOverlay} onClick={closeWallProductModal}>
					<div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>Select Product for {selectedWallMakeoverSubcategory.name}</h2>
							<p style={{ fontSize: 14, color: '#666', marginTop: 4 }}>
								Size: {selectedWallMakeoverSize.name} | Price: {selectedWallMakeoverSize.custom ? 'Calculate based on area' : `₹${(selectedWallMakeoverSize.area * 300).toLocaleString()}`}
							</p>
							<button className={styles.modalCloseButton} onClick={closeWallProductModal}>×</button>
						</div>

						{/* Custom Size Input for Custom Size Selection */}
						{selectedWallMakeoverSize.custom && (
							<div style={{ margin: '16px 0', padding: '16px', border: '1px solid #e0e7ff', borderRadius: 8, backgroundColor: '#f8fafc' }}>
								<h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: '#6366f1' }}>Enter Custom Dimensions</h3>
								<CustomSizeInput
									category="wallmakeover"
									roomKey={selectedRoom}
									onSizeChange={(sizeId, sizeObj) => {
										// Update the selected size with custom dimensions
										setSelectedWallMakeoverSize({
											...selectedWallMakeoverSize,
											area: sizeObj.area,
											name: `${sizeObj.name} ft`
										});
									}}
									selectedSizeId="custom"
								/>
							</div>
						)}

						<div className={styles.productsGrid}>
							{products
								.filter(product =>
									product.subcategory_id === selectedWallMakeoverSubcategory.id ||
									product.subcategoryId === selectedWallMakeoverSubcategory.id
								)
								.map((product) => (
									<div
										key={product.id}
										className={styles.productCard}
										onClick={() => handleWallMakeoverProductSelect(product)}
									>
										<div className={styles.productImageContainer}>
											<img src={product.image_url} alt={product.name} className={styles.productImage} />
										</div>
										<div className={styles.productDetails}>
											<h3>{product.name}</h3>
											<p className={styles.productDescription}>{product.description}</p>
											<div className={styles.productFooter}>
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
													<p className={styles.price}>
														{selectedWallMakeoverSize.custom
															? 'Calculate based on area'
															: `₹${(selectedWallMakeoverSize.area * 300).toLocaleString()}`
														}
													</p>
												)}
												<button className={styles.addToCartButton}>
													Select
												</button>
											</div>
										</div>
									</div>
								))}
						</div>
					</div>
				</div>
			)}
			{isBathroomCategory() && selectedSubcategory && (
				<div style={{ marginTop: 32, marginBottom: 8 }}>
					<h3 style={{ fontWeight: 600, fontSize: 18 }}>WC</h3>
				</div>
			)}
			{isBathroomCategory() && (() => {
				// Get WC subcategory
				const wcSubcat = subcategories.find(sc => sc.name.toLowerCase().includes('wc'));
				if (!wcSubcat) return null;
				console.log("wcsubcat ", wcSubcat);
				// Get WC products
				const wcProducts = products.filter(p =>
					p.subcategory_id === wcSubcat.id ||
					p.subcategoryId === wcSubcat.id ||
					p.subcategory?.id === wcSubcat.id
				);
				console.log("wc products ", wcProducts);
				if (wcProducts.length === 0) return null;

				return (
					<div style={{ marginTop: 32 }}>
						<h3 style={{ fontWeight: 600, fontSize: 18, marginBottom: 12 }}>WC</h3>
						<div style={{ display: 'flex', gap: 20, overflowX: 'auto', paddingBottom: 8 }}>
							{wcProducts.map(product => (
								<div key={product.id} className={styles.productCard} style={{ minWidth: 260, maxWidth: 320 }}>
									<div className={styles.productImageContainer}>
										<img src={product.image_url} alt={product.name} className={styles.productImage} />
									</div>
									<div className={styles.productDetails}>
										<h3>{product.name}</h3>
										<p className={styles.productDescription}>{product.description}</p>
										<div className={styles.productFooter}>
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
												<p className={styles.price}>₹{product.price.toLocaleString()}</p>
											)}
											<button className={styles.addToCartButton} onClick={() => addToCart(product)}>Add</button>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				);
			})()}

			{/* Calculation Modal for Mobile */}
			{showCalculationModal && (
				<div className={styles.mobileModalOverlay}>
					<div className={styles.mobileModalContent}>
						<button className={styles.mobileModalClose} onClick={() => setShowCalculationModal(false)} aria-label="Close calculation modal">×</button>
						<div className={styles.formSidebar} style={{ height: '100%', overflowY: 'auto', padding: '20px' }}>
							{/* Category Header with Skip */}
							{selectedCategory && (
								<div className={styles.formSection}>
									<div className={styles.formHeader}>
										<span>{selectedCategory.name}</span>
										<button
											className={styles.skipButton}
											onClick={handleSkipCategory}
										>
											SKIP
										</button>
									</div>
									<div className={styles.categoryProgress}></div>
								</div>
							)}

							<div className={styles.formSection}>
								<label className={styles.formLabel}>Area (Sq Ft)</label>
								<div className={styles.areaInputGroup}>
									<div className={styles.areaInputWrapper}>
										<input
											type="number"
											className={styles.formInput}
											placeholder={`Enter area in Sq Ft`}
											value={area}
											onChange={(e) => setArea(e.target.value)}
										/>
									</div>
									<button className={styles.editButton}>EDIT</button>
								</div>
							</div>

							<div className={styles.formSection}>
								<label className={styles.formLabel}>No of Bhk</label>
								<div className={styles.inputGroup}>
									<input
										type="number"
										className={styles.formInput}
										placeholder="Enter number of rooms"
										value={rooms}
										onChange={(e) => setRooms(e.target.value)}
									/>
									<button className={styles.editButton}>EDIT</button>
								</div>
							</div>

							{/* Calculated Area Section */}
							{selectedCategory && rooms && area && !isBathroomCategory() && (
								<div className={styles.formSection}>
									<label className={styles.formLabel}>{selectedCategory.name} Area</label>
									<div className={styles.calculatedAreaCard}>
										<div className={styles.calculatedAreaMain}>
											<span className={styles.calculatedAreaLabel}>Calculated {selectedCategory?.name} Area</span>
											<span className={styles.calculatedAreaValue}>
												{calculateCategoryArea(selectedCategory.name)} sq ft
											</span>
										</div>
										<div className={styles.calculatedAreaNote}>
											Area calculated based on your {rooms} BHK and house area
										</div>
									</div>
								</div>
							)}

							{/* Navigation Buttons */}
							<div className={styles.navigationSection}>
								<div className={styles.navigationButtons}>
									<button
										className={styles.prevButton}
										onClick={goToPreviousCategory}
										disabled={getCurrentCategoryIndex() === 0}
									>
										← Previous
									</button>
									<button
										className={styles.saveButton}
										onClick={handleSaveCategory}
										disabled={isLastRoomOfCategory}
										style={isLastRoomOfCategory ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
									>
										SAVE & NEXT
									</button>
								</div>
								<div className={styles.navigationInfo}>
									<span className={styles.navigationText}>
										{getCurrentCategoryIndex() === categories.length - 1
											? "Last category - Complete your selection"
											: "Save to continue to next category"
										}
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Cart Modal for Mobile */}
			{showCartModal && (
				<div className={styles.mobileModalOverlay}>
					<div className={styles.mobileModalContent}>
						<button className={styles.mobileModalClose} onClick={() => setShowCartModal(false)}>×</button>
						<div className={styles.cart} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
							<div className={styles.cartHeader}>
								<h2>Your Cart</h2>
								<p className={styles.cartCount}>{cart.length} items</p>
							</div>
							{cart.length === 0 ? (
								<div className={styles.emptyCart}>
									<p>Your cart is empty</p>
									<p className={styles.emptyCartSubtext}>
										Add services to your cart
									</p>
								</div>
							) : (
								<>
									<div className={styles.cartItems} style={{ flex: 1, overflowY: 'auto', padding: '0 20px', minHeight: 0 }}>
										{Object.entries(groupCartItems()).map(([roomKey, roomData]) => {
											return (
												<div key={roomKey} className={styles.cartRoom}>
													{/* Room Header */}
													<div
														className={styles.cartRoomHeader}
														onClick={() => toggleRoom(roomKey)}
													>
														<div className={styles.cartRoomTitle}>
															<span className={styles.roomIcon}>
																{expandedRooms[roomKey] ? '🏠' : '🏠'}
															</span>
															<span className={styles.roomName}>{roomData.roomName}</span>
															<span className={styles.roomCount}>
																({Object.values(roomData.categories).reduce((total, cat) => total + Object.values(cat.subcategories).reduce((subTotal, sub) => subTotal + sub.products.length, 0), 0)} items)
															</span>
														</div>
														<span className={styles.expandIcon}>
															{expandedRooms[roomKey] ? '−' : '+'}
														</span>
													</div>

													{/* Room Content */}
													{expandedRooms[roomKey] && (
														<div className={styles.cartRoomContent}>
															{Object.entries(roomData.categories).map(([categoryName, categoryData]) => (
																<div key={categoryName} className={styles.cartCategory}>
																	{/* Category Header */}
																	<div
																		className={styles.cartCategoryHeader}
																		onClick={() => toggleCategory(roomKey, categoryName)}
																	>
																		<div className={styles.cartCategoryTitle}>
																			<span className={styles.categoryIcon}>
																				{expandedCategories[`${roomKey}-${categoryName}`] ? '📂' : '📁'}
																			</span>
																			<span className={styles.categoryName}>{categoryName}</span>
																			<span className={styles.categoryCount}>
																				({Object.values(categoryData.subcategories).reduce((total, sub) => total + (sub.products?.length || 0), 0)} items)
																			</span>
																		</div>
																		<span className={styles.expandIcon}>
																			{expandedCategories[`${roomKey}-${categoryName}`] ? '−' : '+'}
																		</span>
																	</div>

																	{/* Category Content */}
																	{expandedCategories[`${roomKey}-${categoryName}`] && (
																		<div className={styles.cartCategoryContent}>
																			{Object.entries(categoryData.subcategories).map(([subcategoryName, subcategoryData]) => (
																				<div key={subcategoryName} className={styles.cartSubcategory}>
																					{/* Subcategory Header */}
																					<div
																						className={styles.cartSubcategoryHeader}
																						onClick={() => toggleSubcategory(roomKey, categoryName, subcategoryName)}
																					>
																						<div className={styles.cartSubcategoryTitle}>
																							<span className={styles.subcategoryIcon}>
																								{expandedSubcategories[`${roomKey}-${categoryName}-${subcategoryName}`] ? '📖' : '📋'}
																							</span>
																							<span className={styles.subcategoryName}>{subcategoryName}</span>
																							<span className={styles.subcategoryCount}>
																								({subcategoryData.products.length} items)
																							</span>
																						</div>
																						<span className={styles.expandIcon}>
																							{expandedSubcategories[`${roomKey}-${categoryName}-${subcategoryName}`] ? '−' : '+'}
																						</span>
																					</div>

																					{/* Subcategory Products */}
																					{expandedSubcategories[`${roomKey}-${categoryName}-${subcategoryName}`] && (
																						<div className={styles.cartProducts}>
																							{subcategoryData.products && Array.isArray(subcategoryData.products) ? subcategoryData.products.map((item) => (
																								<div key={item.cartItemId} className={styles.cartProduct}>
																									{/* Top row: image + name + × */}
																									<div className={styles.cartProductTop}>
																										<div className={styles.cartProductImageContainer}>
																											<img
																												src={item.image_url}
																												alt={item.name}
																												className={styles.cartProductImage}
																											/>
																										</div>
																										<span className={styles.cartProductName}>{item.name}</span>
																										<button
																											className={styles.cartRemoveBtn}
																											onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeFromCart(item.cartItemId); }}
																											title="Remove" type="button"
																										>&times;</button>
																									</div>
																									{/* Bottom row: qty + total price */}
																									<div className={styles.cartProductBottom}>
																										<div className={styles.quantityControls}>
																											<button className={styles.quantityButton} onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}>-</button>
																											<span className={styles.quantityValue}>{item.quantity}</span>
																											<button className={styles.quantityButton} onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}>+</button>
																										</div>
																										<p className={styles.cartProductPrice}>&#8377;{Math.round((item.price || 0) * item.quantity).toLocaleString('en-IN')}</p>
																									</div>
																								</div>
																							)) : null}
																						</div>
																					)}
																				</div>
																			))}
																		</div>
																	)}
																</div>
															))}
														</div>
													)}
												</div>
											);
										})}
									</div>
									<div className={styles.cartSummary} style={{ padding: '20px', paddingBottom: '80px', borderTop: '1px solid #e5e7eb', flexShrink: 0 }}>
										<button
											className={styles.checkoutButton}
											onClick={() => router.push('/estimate')}
										>
											<FaFileAlt style={{ fontSize: '20px' }} />
											<div className={styles.checkoutButtonTextWrapper}>
												<span className={styles.checkoutButtonTitle}>View Estimate</span>
												<span className={styles.checkoutButtonPrice}>
													₹{cart.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 1)), 0).toFixed(2)}
												</span>
											</div>
										</button>
									</div>
								</>
							)}
						</div>
					</div>
				</div>
			)}

			{/* Calculation Modal for Mobile */}
			{showCalculationModal && (
				<div className={styles.mobileModalOverlay}>
					<div className={styles.mobileModalContent}>
						<button className={styles.mobileModalClose} onClick={() => setShowCalculationModal(false)}>×</button>
						<div className={styles.formSidebar} style={{ height: '100%', overflowY: 'auto', padding: '20px' }}>
							<h2>Calculations</h2>
							<div className={styles.formSection}>
								<label className={styles.formLabel}>Area (Sq Ft)</label>
								<div className={styles.areaInputGroup}>
									<div className={styles.areaInputWrapper}>
										<input
											type="number"
											className={styles.formInput}
											placeholder="Enter area in Sq Ft"
											value={area}
											onChange={(e) => setArea(e.target.value)}
										/>
									</div>
									<button className={styles.editButton}>EDIT</button>
								</div>
							</div>

							<div className={styles.formSection}>
								<label className={styles.formLabel}>No of Bhk</label>
								<div className={styles.inputGroup}>
									<input
										type="number"
										className={styles.formInput}
										placeholder="Enter number of rooms"
										value={rooms}
										onChange={(e) => setRooms(e.target.value)}
									/>
									<button className={styles.editButton}>EDIT</button>
								</div>
							</div>

							{selectedCategory && rooms && area && (
								<div className={styles.formSection}>
									<label className={styles.formLabel}>{selectedCategory.name} Area</label>
									<div className={styles.calculatedAreaCard}>
										<div className={styles.calculatedAreaMain}>
											<span className={styles.calculatedAreaLabel}>Calculated {selectedCategory?.name} Area</span>
											<span className={styles.calculatedAreaValue}>
												{calculateCategoryArea(selectedCategory.name)} sq ft
											</span>
										</div>
									</div>
								</div>
							)}
						</div>
					</div>
				</div>
			)}

			{/* Cart Modal for Mobile */}
			{showCartModal && (
				<div className={styles.mobileModalOverlay}>
					<div className={styles.mobileModalContent}>
						<button className={styles.mobileModalClose} onClick={() => setShowCartModal(false)}>×</button>
						<div className={styles.cart} style={{ height: '100%', overflowY: 'auto' }}>
							<div className={styles.cartHeader}>
								<h2>Your Cart</h2>
								<p className={styles.cartCount}>{cart.length} items</p>
							</div>
							{cart.length === 0 ? (
								<div className={styles.emptyCart}>
									<p>Your cart is empty</p>
									<p className={styles.emptyCartSubtext}>
										Add services to your cart
									</p>
								</div>
							) : (
								<>
									<div className={styles.cartItems}>
										{Object.entries(groupCartItems()).map(([roomKey, roomData]) => {
											return (
												<div key={roomKey} className={styles.cartRoom}>
													{/* Room Header */}
													<div
														className={styles.cartRoomHeader}
														onClick={() => toggleRoom(roomKey)}
													>
														<div className={styles.cartRoomTitle}>
															<span className={styles.roomIcon}>
																{expandedRooms[roomKey] ? '🏠' : '🏠'}
															</span>
															<span className={styles.roomName}>{roomData.name}</span>
															<span className={styles.roomCount}>
																({Object.values(roomData.categories).reduce((total, cat) => total + Object.values(cat.subcategories).reduce((subTotal, sub) => subTotal + sub.products.length, 0), 0)} items)
															</span>
														</div>
														<span className={styles.expandIcon}>
															{expandedRooms[roomKey] ? '−' : '+'}
														</span>
													</div>

													{/* Room Content */}
													{expandedRooms[roomKey] && (
														<div className={styles.cartRoomContent}>
															{Object.entries(roomData.categories).map(([categoryName, categoryData]) => (
																<div key={categoryName} className={styles.cartCategory}>
																	{/* Category Header */}
																	<div
																		className={styles.cartCategoryHeader}
																		onClick={() => toggleCategory(roomKey, categoryName)}
																	>
																		<div className={styles.cartCategoryTitle}>
																			<span className={styles.categoryIcon}>
																				{expandedCategories[`${roomKey}-${categoryName}`] ? '📂' : '📁'}
																			</span>
																			<span className={styles.categoryName}>{categoryName}</span>
																			<span className={styles.categoryCount}>
																				({Object.values(categoryData.subcategories).reduce((total, sub) => total + (sub.products?.length || 0), 0)} items)
																			</span>
																		</div>
																		<span className={styles.expandIcon}>
																			{expandedCategories[`${roomKey}-${categoryName}`] ? '−' : '+'}
																		</span>
																	</div>

																	{/* Category Content */}
																	{expandedCategories[`${roomKey}-${categoryName}`] && (
																		<div className={styles.cartCategoryContent}>
																			{Object.entries(categoryData.subcategories).map(([subcategoryName, subcategoryData]) => (
																				<div key={subcategoryName} className={styles.cartSubcategory}>
																					{/* Subcategory Header */}
																					<div
																						className={styles.cartSubcategoryHeader}
																						onClick={() => toggleSubcategory(roomKey, categoryName, subcategoryName)}
																					>
																						<div className={styles.cartSubcategoryTitle}>
																							<span className={styles.subcategoryIcon}>
																								{expandedSubcategories[`${roomKey}-${categoryName}-${subcategoryName}`] ? '📖' : '📋'}
																							</span>
																							<span className={styles.subcategoryName}>{subcategoryName}</span>
																							<span className={styles.subcategoryCount}>
																								({subcategoryData.products.length} items)
																							</span>
																						</div>
																						<span className={styles.expandIcon}>
																							{expandedSubcategories[`${roomKey}-${categoryName}-${subcategoryName}`] ? '−' : '+'}
																						</span>
																					</div>

																					{/* Subcategory Products */}
																					{expandedSubcategories[`${roomKey}-${categoryName}-${subcategoryName}`] && (
																						<div className={styles.cartProducts}>
																							{subcategoryData.products && Array.isArray(subcategoryData.products) ? subcategoryData.products.map((item) => (
																								<div key={item.cartItemId} className={styles.cartProduct}>
																									{/* Top row: image + name + × */}
																									<div className={styles.cartProductTop}>
																										<div className={styles.cartProductImageContainer}>
																											<img
																												src={item.image_url}
																												alt={item.name}
																												className={styles.cartProductImage}
																											/>
																										</div>
																										<span className={styles.cartProductName}>{item.name}</span>
																										<button
																											className={styles.cartRemoveBtn}
																											onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeFromCart(item.cartItemId); }}
																											title="Remove" type="button"
																										>&times;</button>
																									</div>
																									{/* Bottom row: qty + total price */}
																									<div className={styles.cartProductBottom}>
																										<div className={styles.quantityControls}>
																											<button className={styles.quantityButton} onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}>-</button>
																											<span className={styles.quantityValue}>{item.quantity}</span>
																											<button className={styles.quantityButton} onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}>+</button>
																										</div>
																										<p className={styles.cartProductPrice}>&#8377;{Math.round((item.price || 0) * item.quantity).toLocaleString('en-IN')}</p>
																									</div>
																								</div>
																							)) : null}
																						</div>
																					)}
																				</div>
																			))}
																		</div>
																	)}
																</div>
															))}
														</div>
													)}
												</div>
											);
										})}
									</div>
									<div className={styles.cartSummary}>
										<button
											className={styles.checkoutButton}
											onClick={() => router.push('/estimate')}
										>
											<FaFileAlt style={{ fontSize: '20px' }} />
											<div className={styles.checkoutButtonTextWrapper}>
												<span className={styles.checkoutButtonTitle}>View Estimate</span>
												<span className={styles.checkoutButtonPrice}>
													₹{cart.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 1)), 0).toFixed(2)}
												</span>
											</div>
										</button>
									</div>
								</>
							)}
						</div>
					</div>
				</div>
			)}

			{/* Pricing & How it Works Section - Only show when category is selected */}
			{/* Navigation Buttons - Outside mainContent for visibility on mobile */}
			<div className={`${styles.navigationSection} ${styles.desktopOnly}`}>
				<div className={styles.navigationButtons}>
					<button
						className={styles.prevButton}
						onClick={goToPreviousCategory}
						disabled={getCurrentCategoryIndex() === 0}
					>
						Previous
					</button>
					<span className={styles.navigationText}>
						{getCurrentCategoryIndex() === categories.length - 1
							? "Last category - Complete your selection"
							: "Save to continue to next category"
						}
					</span>
					<button
						className={styles.saveButton}
						onClick={handleSaveCategory}
						disabled={isLastRoomOfCategory}
						style={isLastRoomOfCategory ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
					>
						Next & Save
					</button>
				</div>
			</div>


			{/* Pricing & How it Works Section removed from here (moved to centerContent) */}

			{/* Wall Decor Area Dialog */}
			{showWallDecorAreaDialog && (
				<div className={styles.modalOverlay} onClick={() => setShowWallDecorAreaDialog(false)}>
					<div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
						<div className={styles.modalHeader}>
							<h2>Edit Wall Area</h2>
							<button className={styles.modalCloseButton} onClick={() => setShowWallDecorAreaDialog(false)}>×</button>
						</div>
						<div className={styles.modalBody}>
							<div className={styles.formSection}>
								<div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
									<div style={{ flex: 1 }}>
										<label className={styles.formLabel}>Length (ft)</label>
										<input
											type="number"
											className={styles.formInput}
											placeholder="Enter length"
											value={wallDecorLength}
											onChange={(e) => {
												setWallDecorLength(e.target.value);
												// Calculate area when length or breadth changes
												const length = parseFloat(e.target.value) || 0;
												const breadth = parseFloat(wallDecorBreadth) || 0;
												if (length > 0 && breadth > 0) {
													const calculatedArea = length * breadth;
													setWallDecorArea(calculatedArea.toFixed(2));
												} else {
													setWallDecorArea("");
												}
											}}
											min="0"
											step="0.01"
										/>
									</div>
									<div style={{ flex: 1 }}>
										<label className={styles.formLabel}>Breadth (ft)</label>
										<input
											type="number"
											className={styles.formInput}
											placeholder="Enter breadth"
											value={wallDecorBreadth}
											onChange={(e) => {
												setWallDecorBreadth(e.target.value);
												// Calculate area when length or breadth changes
												const length = parseFloat(wallDecorLength) || 0;
												const breadth = parseFloat(e.target.value) || 0;
												if (length > 0 && breadth > 0) {
													const calculatedArea = length * breadth;
													setWallDecorArea(calculatedArea.toFixed(2));
												} else {
													setWallDecorArea("");
												}
											}}
											min="0"
											step="0.01"
										/>
									</div>
								</div>
								{wallDecorArea && !isNaN(wallDecorArea) && parseFloat(wallDecorArea) > 0 && (
									<div style={{
										marginTop: 12,
										padding: '12px',
										background: '#f0f9ff',
										borderRadius: 6,
										border: '1px solid #bae6fd'
									}}>
										<div style={{ fontSize: 14, color: '#0369a1', fontWeight: 500 }}>
											Calculated Area: {wallDecorArea} sq ft
										</div>
									</div>
								)}
							</div>
							<div style={{ display: 'flex', gap: 12, marginTop: 24, justifyContent: 'flex-end' }}>
								<button
									onClick={() => setShowWallDecorAreaDialog(false)}
									style={{
										padding: '10px 20px',
										background: '#f3f4f6',
										color: '#333',
										border: 'none',
										borderRadius: 6,
										cursor: 'pointer',
										fontSize: 14,
										fontWeight: 500
									}}
								>
									Cancel
								</button>
								<button
									onClick={() => {
										if (!wallDecorLength || parseFloat(wallDecorLength) <= 0) {
											showNotification("Please enter a valid length", "warning");
											return;
										}
										if (!wallDecorBreadth || parseFloat(wallDecorBreadth) <= 0) {
											showNotification("Please enter a valid breadth", "warning");
											return;
										}
										// Calculate area from length and breadth
										const length = parseFloat(wallDecorLength);
										const breadth = parseFloat(wallDecorBreadth);
										const calculatedArea = length * breadth;
										setWallDecorArea(calculatedArea.toFixed(2));
										setShowWallDecorAreaDialog(false);
										showNotification("Wall area updated successfully", "success");
									}}
									style={{
										padding: '10px 20px',
										background: '#4f46e5',
										color: 'white',
										border: 'none',
										borderRadius: 6,
										cursor: 'pointer',
										fontSize: 14,
										fontWeight: 500
									}}
								>
									Save
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</>
	);
};

const CategoriesPage = () => {
	return (
		<Suspense fallback={<div>Loading...</div>}>
			<CategoriesPageContent />
		</Suspense>
	);
};

export default CategoriesPage;

