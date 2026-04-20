"use client";
import React, { useRef } from "react";
import styles from "./WhyChooseUs.module.css";

const data = [
  {
    icon: "🛡️",
    title: "End-to-End Execution",
    desc: "From concept to completion, we manage the entire process seamlessly—so you can relax while we take care of every detail.",
  },
  {
    icon: "👥",
    title: "Expertise That Delivers",
    desc: "Our experienced professionals bring proven skills and on-ground knowledge to ensure results you can truly rely on.",
  },
  {
    icon: "₹",
    title: "Transparent Pricing",
    desc: "No hidden costs, no last-minute surprises. Get clear, upfront pricing with complete clarity at every stage.",
  },
  {
    icon: "⏱️",
    title: "On-Time Delivery, Always",
    desc: "We value your time. With structured timelines and regular updates, your project stays on track—every time.",
  },
];

const WhyChooseUs = () => {
  const scrollRef = useRef();

  return (
    <section className={styles.wrapper}>
      <h2 className={styles.heading}>Why Choose Us</h2>
      <p className={styles.subtext}>
        From concept to completion, we transform your space with meticulous attention to detail
      </p>

      <div className={styles.carousel} ref={scrollRef}>
        {data.map((item, i) => (
          <div className={styles.card} key={i}>
            <div className={styles.icon}>{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default WhyChooseUs;