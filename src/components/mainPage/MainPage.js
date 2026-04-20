"use client";

import styles from "./MainPage.module.css";

import Navbar from "../shared/navbar/Navbar";
import Footer from "../shared/footer/Footer";
import Hero from "../sections/hero/Hero";
import HowItWork from "../sections/howItWork/HowItWork";
import FeaturedProducts from "../sections/featuredProducts/FeaturedProducts";
import AllCategories from "../sections/allCategories/AllCategories";
import OurServices from "../sections/ourServices/OurServices";
import FAQs from "../sections/faqs/FAQs";
import { useEffect } from "react";
import WhyChooseUs from "../sections/whyChooseUs/WhyChooseUs";

const MainPage = () => {
	useEffect(() => {
		if (window.location.hash) {
			setTimeout(() => {
				const id = window.location.hash.replace("#", "");
				const el = document.getElementById(id);
				if (el) {
					el.scrollIntoView({ behavior: "smooth", block: "start" });
				}
			}, 1000); // 3 seconds delay
		}
	}, []);

	return (
		<div className={styles.mainpageWrapper}>
			<Navbar />
			<Hero />
			<OurServices />
			<HowItWork />
			<AllCategories />
			<WhyChooseUs/>
			<FeaturedProducts />
			<FAQs />
			<Footer />
		</div>
	);
};

export default MainPage;
