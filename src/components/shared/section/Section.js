import styles from "./Section.module.css";

const Section = ({ children }) => {
  return <section className={styles.sectionWrapper}>{children}</section>;
};

export default Section;
