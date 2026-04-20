"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./PageLoader.module.css";

const PageLoader = () => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(timer);
                    return 100;
                }
                return prev + 5; // Fill over ~1 second
            });
        }, 50);

        return () => clearInterval(timer);
    }, []);

    return (
        <div className={styles.loaderWrapper}>
            <div className={styles.loaderContent}>
                <div className={styles.logoAndBrand}>
                    <div className={styles.logoIcon}>
                        <span>BG</span>
                    </div>
                    <h1 className={styles.brandName}>BuilderGenie</h1>
                </div>
                
                <div className={styles.progressBarWrapper}>
                    <motion.div 
                        className={styles.progressBar}
                        initial={{ width: "0%" }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                    />
                </div>
            </div>
        </div>
    );
};

export default PageLoader;
