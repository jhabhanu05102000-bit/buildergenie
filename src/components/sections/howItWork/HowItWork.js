import Image from "next/image";
import styles from "./HowItWork.module.css";
import React, { useState, Fragment } from "react";
import GetStartedPopup from "@/components/shared/GetStartedPopup";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import useMediaQuery from "@/hooks/useMediaQuery";

const steps = [
	{
		id: 1,
		icon: "/images/howitworks/share.webp",
		title: "Select your vision",
		description: "Select your services/products as per your budget",
	},
	{
		id: 2,
		icon: "/images/howitworks/task.webp",
		title: "Get a plan and estimate",
		description: "Receive detailed plans and cost estimates",
	},
	{
		id: 3,
		icon: "/images/howitworks/badge.webp",
		title: "Get a dedicated project manager",
		description: "Get a dedicated expert to manage and oversee your entire project.",
	},
	{
		id: 4,
		icon: "/images/howitworks/roadmap.webp",
		title: "Work in progress",
		description: "Track your project in real-time",
	},
	{
		id: 5,
		icon: "/images/howitworks/done.webp",
		title: "Project Completion",
		description: "Enjoy your transformed space",
	},
];
const HowItWork = () => {
	const [isPopupOpen, setIsPopupOpen] = useState(false);
	const [activeHover, setActiveHover] = useState(null);
	const isDesktop = useMediaQuery("(min-width: 1024px)");

	const [emblaRef, emblaApi] = useEmblaCarousel(
		{
			loop: true,
			align: "start",
			slidesToScroll: 1,
		},
		[Autoplay({ delay: 3000, stopOnInteraction: false, stopOnMouseEnter: false })]
	);

	const handleGetStarted = () => {
		setIsPopupOpen(true);
	};

	const handleClosePopup = () => {
		setIsPopupOpen(false);
	};

	return (
		<section id="howItWork" className={styles.howItWorkUnifiedWrapper}>
			<div className={styles.howItWorkStepper}>
				<div className={styles.howItWorkHeader}>
					<h1 className={styles.howItWorkTitle}>How It Works</h1>
					<p className={styles.howItWorkSubtitle}>
						From concept to completion, we transform your space with meticulous attention to detail
					</p>
				</div>
				{isDesktop ? (
					<div className={styles.stepperRow} onMouseLeave={() => setActiveHover(null)}>
						{steps.map((step, idx) => {
							const isActive = activeHover === step.id;
							return (
								<Fragment key={step.id}>
									<div
										className={`${styles.stepCard} ${isActive ? styles.activeCard : ""}`}
										onMouseEnter={() => setActiveHover(step.id)}
									>
										<div className={styles.stepNumber}>STEP {step.id}</div>

										<div className={`${styles.iconWrapper} ${isActive ? styles.activeIcon : ""}`}>
											<Image
												src={step.icon}
												alt={step.title}
												width={28}
												height={28}
											/>
										</div>

										{/* Title */}
										<p className={styles.stepTitle}>{step.title}</p>

										{/* Description */}
										<p className={styles.stepDescription}>{step.description}</p>

									</div>
									{idx < steps.length - 1 && (
										<div className={`${styles.stepArrowWrapper} ${isActive ? styles.activeArrow : ""}`}>
											<svg
												className={styles.stepArrowIcon}
												viewBox="0 0 24 24"
												fill="none"
												xmlns="http://www.w3.org/2000/svg"
											>
												<path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
											</svg>
										</div>
									)}
								</Fragment>
							);
						})}
					</div>
				) : (
					<div className={styles.carouselContainer}>
						<div className={styles.carouselViewport} ref={emblaRef}>
							<div className={styles.carouselContainerInner}>
								{steps.map((step) => {
									const isActive = activeHover === step.id;
									return (
										<div key={step.id} className={styles.carouselSlide}>
											<div
												className={`${styles.stepCard} ${isActive ? styles.activeCard : ""}`}
												onMouseEnter={() => setActiveHover(step.id)}
											>
												<div className={styles.stepNumber}>STEP {step.id}</div>
												<div className={`${styles.iconWrapper} ${isActive ? styles.activeIcon : ""}`}>
													<Image
														src={step.icon}
														alt={step.title}
														width={28}
														height={28}
													/>
												</div>
												<p className={styles.stepTitle}>{step.title}</p>
												<p className={styles.stepDescription}>{step.description}</p>
											</div>
										</div>
									);
								})}
							</div>
						</div>
					</div>
				)}
			</div>
			<div className={styles.howItWorkMainContent}>
				<div className={styles.hwContentSection}>

					<h2 className={styles.hwMainTitle}>
						CUSTOMIZE YOUR FULL INTERIOR
					</h2>

					<p className={styles.hwSubText}>
						Tell us about your project:
					</p>

					<div className={styles.hwOptionsRow}>

						<div className={styles.hwOption}>
							<span className={styles.hwOptionIcon}>🏠</span>
							<span>Select the Room</span>
						</div>

						<div className={styles.hwOption}>
							<span className={styles.hwOptionIcon}>💬</span>
							<span>
								Chat with us
								<span className={styles.hwFreeText}>(It's FREE)</span>
							</span>
						</div>

					</div>

					<button
						onClick={handleGetStarted}
						className={styles.hwStartBtn}
					>
						Get Started
					</button>

				</div>
			</div>
			<GetStartedPopup isOpen={isPopupOpen} onClose={handleClosePopup} />
		</section>
	);
};

export default HowItWork;
