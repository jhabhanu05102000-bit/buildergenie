"use client";
import OurServices from "@/components/sections/ourServices/OurServices";
import Footer from "@/components/shared/footer/Footer";
import Navbar from "@/components/shared/navbar/Navbar";
import React from "react";
import styles from "./page.module.css";

const ServicesPage = () => {
  return (
    <div className={styles.servicesPageWrapper}>
      <Navbar />
      <div className={styles.content}>
        <h1 className={styles.pageTitle}>Our Services</h1>
        <OurServices />
      </div>
      <Footer />
    </div>
  );
};

export default ServicesPage;
