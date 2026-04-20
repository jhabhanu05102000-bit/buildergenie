"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import styles from "./UserTestimonials.module.css";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { FaStar } from "react-icons/fa";

const testimonials = [
	{
		id: 1,
		name: "SASHA",
		rating: 4,
		date: "16th Nov 2022",
		projectTitle: "Home Construction Project",
		review: "From the very first consultation to the final handover, the entire experience was smooth and stress-free. The team understood our requirements clearly and guided us at every step with transparent pricing and regular updates. The quality of work, attention to detail, and professionalism truly stood out. Our home now feels more comfortable, stylish, and perfectly designed for our lifestyle.",
		avatar: "/images/testimonials/user1.png", 
	},
	{
		id: 2,
		name: "ANANYA",
		rating: 5,
		date: "20th Dec 2022",
		projectTitle: "Bathroom Renovation",
		review: "The bathroom renovation exceeded our expectations. The choice of tiles and fixtures recommended by the team was perfect. Highly professional and timely execution.",
		avatar: "/images/testimonials/user2.png",
	},
	{
		id: 3,
		name: "ROHAN",
		rating: 5,
		date: "5th Jan 2023",
		projectTitle: "Kitchen Remodel",
		review: "Our modular kitchen is now the highlight of our home. The storage solutions and finish are top-notch. Great experience overall!",
		avatar: "/images/testimonials/user1.png",
	},
];

const UserTestimonials = () => {
	const [selectedIndex, setSelectedIndex] = useState(0);
	const [emblaRef, emblaApi] = useEmblaCarousel(
		{
			loop: true,
			align: "start",
			slidesToScroll: 1,
		},
		[Autoplay({ delay: 4000, stopOnInteraction: false })]
	);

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
		<section className={styles.testimonialsSection}>
			<div className={styles.carouselWrapper}>
				<div className={styles.carouselViewport} ref={emblaRef}>
					<div className={styles.carouselContainer}>
						{testimonials.map((testimonial) => (
							<div key={testimonial.id} className={styles.carouselSlide}>
								<div className={styles.testimonialCard}>
									<div className={styles.cardHeader}>
										<div className={styles.userInfo}>
											<div className={styles.avatarWrapper}>
												<Image
													src={testimonial.avatar}
													alt={testimonial.name}
													width={40}
													height={40}
													className={styles.avatar}
													onError={(e) => {
														e.target.src = "/images/testimonials/user1.png";
													}}
												/>
											</div>
											<div className={styles.userDetails}>
												<h3 className={styles.userName}>{testimonial.name}</h3>

											</div>
										</div>
										<span className={styles.date}>{testimonial.date}</span>
									</div>

									<h4 className={styles.projectTitle}>
										{testimonial.projectTitle}
									</h4>

									<p className={styles.reviewText}>{testimonial.review}</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>

			<div className={styles.pagination}>
				{testimonials.map((_, index) => (
					<button
						key={index}
						className={`${styles.paginationDot} ${
							index === selectedIndex ? styles.paginationDotActive : ""
						}`}
						onClick={() => emblaApi?.scrollTo(index)}
						aria-label={`Go to testimonial ${index + 1}`}
					/>
				))}
			</div>
		</section>
	);
};

export default UserTestimonials;
