import React, { useState, useEffect } from "react";
import Image from "next/image";
import styles from "./CategoryCarousel.module.css";

const CategoryCarousel = ({ categories }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  // Auto-cycle through categories every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % categories.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [categories.length]);

  const prevIndex = (activeIndex - 1 + categories.length) % categories.length;
  const nextIndex = (activeIndex + 1) % categories.length;

  return (
    <div className={styles.carouselContainer}>
      <div className={styles.imagesContainer}>
        <div className={styles.sideImage}>
          <Image
            src={categories[prevIndex].imageUrl}
            alt={categories[prevIndex].name}
            width={80}
            height={80}
            style={{ objectFit: "contain" }}
          />
        </div>
        <div className={styles.centerImage}>
          <Image
            src={categories[activeIndex].imageUrl}
            alt={categories[activeIndex].name}
            width={120}
            height={120}
            style={{ objectFit: "contain" }}
          />
        </div>
        <div className={styles.sideImage}>
          <Image
            src={categories[nextIndex].imageUrl}
            alt={categories[nextIndex].name}
            width={80}
            height={80}
            style={{ objectFit: "contain" }}
          />
        </div>
      </div>
      <div className={styles.nameContainer}>
        <h3 className={styles.categoryName}>{categories[activeIndex].name}</h3>
      </div>
    </div>
  );
};

export default CategoryCarousel;
