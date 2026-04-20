import React, { useRef, useEffect, useState } from "react";

import styles from "./OurServices.module.css";
import { OUR_SERVICES_DB } from "@/utils/db/db";


const SCROLL_SPEED = 40; // pixels per second

const AutoScrollRow = ({ children, reverse = false }) => {
	const scrollRef = useRef(null);
	const [scrollWidth, setScrollWidth] = useState(0);

	useEffect(() => {
		if (scrollRef.current) {
			const child = scrollRef.current.children[0];
			if (child) setScrollWidth(child.offsetWidth);
		}
	}, [children]);

	return (
		<div 
			className={styles.scrollContainer}
			style={{ 
				"--scroll-width": `${scrollWidth}px`,
				"--scroll-speed": `${scrollWidth / SCROLL_SPEED}s`
			}}
		>
			<div
				className={`${styles.scrollContent} ${reverse ? styles.reverse : ""}`}
				ref={scrollRef}
			>
				<div className={styles.row}>{children}</div>
				<div className={styles.row}>{children}</div>
			</div>
		</div>
	);
};

const OurServices = () => {
	const half = Math.ceil(OUR_SERVICES_DB.length / 2);
	const firstRow = OUR_SERVICES_DB.slice(0, half);
	const secondRow = OUR_SERVICES_DB.slice(half);

	return (
		<div id="services" className={styles.ourServiesWrapper}>
			<div className={styles.ourServiesContainer}>
				<AutoScrollRow>
					{firstRow.map((service, index) => (
						<div key={index + "1"} className={styles.ourServiesCard}>
							<div className={styles.serviceIcon}>{service.icon}</div>
							<h3 className={styles.serviceTitle}>{service.title}</h3>
						</div>
					))}
					{secondRow.map((service, index) => (
						<div key={index + "2"} className={styles.ourServiesCard}>
							<div className={styles.serviceIcon}>{service.icon}</div>
							<h3 className={styles.serviceTitle}>{service.title}</h3>
						</div>
					))}
				</AutoScrollRow>

			</div>
		</div>
	);
};

export default OurServices;
