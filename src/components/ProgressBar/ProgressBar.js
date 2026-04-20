import React from "react";
import styles from "./ProgressBar.module.css";

const ProgressBar = ({ steps, currentStep, onStepClick, labels = true }) => {
  const progress = (currentStep / (steps.length - 1)) * 100;

  return (
    <div className={styles.progressBarContainer}>
      <div className={styles.progressBar}>
        <div
          className={styles.progressFill}
          style={{ width: `${progress}%` }}
        />

        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;

          return (
            <div
              key={index}
              className={`${styles.stepIndicator} ${
                isActive ? styles.active : ""
              } ${isCompleted ? styles.completed : ""}`}
              style={{ left: `${(index / (steps.length - 1)) * 100}%` }}
              onClick={() => onStepClick(index)}
              role="button"
              tabIndex={0}
            >
              {isCompleted ? (
                <svg className={styles.checkmark} viewBox="0 0 24 24">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                </svg>
              ) : (
                <span>{index + 1}</span>
              )}

              {labels && <span className={styles.stepLabel}>{step}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressBar;
