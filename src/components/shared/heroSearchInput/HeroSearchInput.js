import { useState, useEffect } from "react";
import styles from "./HeroSearchInput.module.css";
import { ALL_CATEGORIES_DB } from "@/utils/db/db";

const HeroSearchInput = ({ setSearchQuery = () => {} }) => {
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [animate, setAnimate] = useState(false);
  const [isTyping, setIsTyping] = useState(false); // Track user input

  useEffect(() => {
    if (isTyping) return; // Stop animation if user is typing

    const interval = setInterval(() => {
      setAnimate(true);
      setTimeout(() => {
        setPlaceholderIndex((prev) => (prev + 1) % ALL_CATEGORIES_DB.length);
        setAnimate(false);
      }, 500);
    }, 3000);

    return () => clearInterval(interval);
  }, [isTyping]);

  return (
    <div className={styles.heroSearchInputWrapper}>
      <input
        type="text"
        className={styles.heroSearchInput}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setIsTyping(e.target.value.length > 0); // Set typing state
        }}
        onBlur={() => setIsTyping(false)} // Resume animation when input is empty
      />
      {!isTyping && (
        <div className={styles.placeholderWrapper}>
          <span className={styles.staticText}>Search for a service:</span>
          <span
            className={`${styles.placeholder} ${animate ? styles.animate : ""}`}
          >
            {ALL_CATEGORIES_DB[placeholderIndex].name}
          </span>
        </div>
      )}
    </div>
  );
};

export default HeroSearchInput;
