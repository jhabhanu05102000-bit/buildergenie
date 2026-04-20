"use client";

import React, { useState } from "react";
import styles from "./FAQs.module.css";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

const FAQs = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      id: 1,
      question: "What services does Builder Genie offer?",
      answer:
        "We provide complete end-to-end home interior and renovation services—covering everything from design and planning to execution and finishing. This includes modular kitchens, wardrobes, false ceilings, painting, flooring, carpentry, and civil work.",
    },
    {
      id: 2,
      question: "How is Builder Genie different from local contractors?",
      answer:
        "We offer one-stop project management with expert supervision, transparent pricing, detailed BOQs, and timely delivery—so you don't have to deal with multiple vendors or unexpected costs.",
    },
    {
      id: 3,
      question: "Is there a site visit before the project starts?",
      answer:
        "Yes, we conduct a detailed site inspection before finalizing the scope, measurements, and design. This helps us plan better and avoid on-site surprises.",
    },
    {
      id: 4,
      question: "Do you help with design and 3D visualizations?",
      answer:
        "Absolutely! Our in-house designers work closely with you to create layout plans and 3D renders so you can visualize the space before execution begins.",
    },
    {
      id: 5,
      question: "What materials do you use?",
      answer:
        "We use industry-grade materials—plywood, laminates, hardware, paints, etc.—from reputed brands to ensure durability, finish, and quality.",
    },
    {
      id: 6,
      question: "Is Builder Genie's pricing negotiable?",
      answer: "We offer competitive and transparent pricing from the start. Since our quotes are based on exact quantities and labor efforts, there's little room for unexpected revisions.",
    },
    {
      id: 7,
      question: "How do you ensure on-time delivery?",
      answer: "Each project comes with a fixed timeline, progress schedule, and regular updates. Delays are minimized through professional planning and a dedicated execution team.",
    },
    {
      id: 8,
      question: "How do I get started with Builder Genie?",
      answer: "Choose a design that fits your taste and budget, and proceed to book the service. You'll receive an instant estimate that includes a 10% tolerance range—this means the final price may vary slightly within that limit. Once confirmed, our expert will visit the site to inspect for any unforeseen requirements or costs. After the inspection, we finalize and kick off your project with complete clarity.",
    }
  ];

  const toggleFaq = (id) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  return (
    <section className={styles.faqs}>
      <div className={styles.header}>
        <h2 className={styles.heading}>Frequently Asked Questions</h2>
        <p className={styles.description}>
          Find answers to common questions about our construction and interior design services.
        </p>
      </div>
      <div className={styles.container}>
        {faqs.map((faq) => (
          <div
            key={faq.id}
            className={`${styles.faqItem} ${
              openFaq === faq.id ? styles.active : ""
            }`}
            onClick={() => toggleFaq(faq.id)}
          >
            <div className={styles.questionWrapper}>
              <div className={styles.questionContent}>
                <span className={styles.faqNumber}>{faq.id}</span>
                <h3 className={styles.question}>{faq.question}</h3>
              </div>
              <span className={styles.chevron}>
                {openFaq === faq.id ? (
                  <FaChevronUp className={styles.chevronIcon} />
                ) : (
                  <FaChevronDown className={styles.chevronIcon} />
                )}
              </span>
            </div>
            <div
              className={`${styles.answerWrapper} ${
                openFaq === faq.id ? styles.open : ""
              }`}
            >
              <p className={styles.answer}>{faq.answer}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FAQs;
