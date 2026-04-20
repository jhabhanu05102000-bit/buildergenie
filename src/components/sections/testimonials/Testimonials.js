"use client";

import React, { useState, useEffect, useCallback } from "react";
import styles from "./Testimonials.module.css";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import useMediaQuery from "@/hooks/useMediaQuery";
import { 
  FaShieldAlt, 
  FaUsers, 
  FaRupeeSign, 
  FaClock 
} from "react-icons/fa";

const whyChooseUsData = [
  {
    id: 1,
    icon: FaShieldAlt,
    title: "End-to-End Execution",
    description: "From concept to completion, we manage the entire process seamlessly—so you can relax while we take care of every detail.",
  },
  {
    id: 2,
    icon: FaUsers,
    title: "Expertise That Delivers",
    description: "Our experienced professionals bring proven skills and on-ground knowledge to ensure results you can truly rely on.",
  },
  {
    id: 3,
    icon: FaRupeeSign,
    title: "Transparent Pricing",
    description: "No hidden costs, no last-minute surprises. Get clear, upfront pricing with complete clarity at every stage.",
  },
  {
    id: 4,
    icon: FaClock,
    title: "On-Time Delivery, Always",
    description: "We value your time. With structured timelines and regular updates, your project stays on track—every time.",
  },
];

const Testimonials = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "start",
    },
    [Autoplay({ delay: 4000, stopOnMouseEnter: false })]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  return (
    <section className={styles.whyChooseUs}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.heading}>Why Choose Us</h2>
          <p className={styles.subtitle}>
            From concept to completion, we transform your space with meticulous attention to detail
          </p>
        </div>

        {isDesktop ? (
          <div className={styles.cardsGrid}>
            {whyChooseUsData.map((item) => {
              const IconComponent = item.icon;
              return (
                <div key={item.id} className={styles.card}>
                  <div className={styles.iconWrapper}>
                    <IconComponent className={styles.icon} />
                  </div>
                  <h3 className={styles.cardTitle}>{item.title}</h3>
                  <p className={styles.cardDescription}>{item.description}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <>
            <div className={styles.carouselViewport} ref={emblaRef}>
              <div className={styles.carouselContainer}>
                {whyChooseUsData.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <div key={item.id} className={styles.carouselSlide}>
                      <div className={styles.card}>
                        <div className={styles.iconWrapper}>
                          <IconComponent className={styles.icon} />
                        </div>
                        <h3 className={styles.cardTitle}>{item.title}</h3>
                        <p className={styles.cardDescription}>{item.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className={styles.pagination}>
              {whyChooseUsData.map((_, index) => (
                <button
                  key={index}
                  className={`${styles.paginationDot} ${
                    index === selectedIndex ? styles.paginationDotActive : ""
                  }`}
                  onClick={() => emblaApi?.scrollTo(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
