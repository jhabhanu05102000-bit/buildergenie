// // // import React, { useState, useEffect } from "react";
// // // import styles from "./WizardForm.module.css";

// // // const WizardForm = ({ isLoggedIn = false, userName = "", userPhone = "" }) => {
// // //   // Steps array – each item is one form step.
// // //   const steps = [
// // //     { title: "Basic Info" },
// // //     { title: "Flooring Work" },
// // //     { title: "False Ceiling" },
// // //     { title: "Kitchen Work" },
// // //     { title: "Doors Work" },
// // //     { title: "Wardrobe Work" },
// // //     { title: "TV Unit" },
// // //     { title: "Bathroom Work" },
// // //     { title: "Electrical Work" },
// // //     { title: "Paint Work" },
// // //     { title: "Summary" },
// // //   ];

// // //   // Current step index
// // //   const [currentStep, setCurrentStep] = useState(0);

// // //   // Form data State
// // //   const [formData, setFormData] = useState({
// // //     name: "",
// // //     phone: "",
// // //     flooringType: "",
// // //     ceilingType: "",
// // //     kitchenSpecs: "",
// // //     doorSpecs: "",
// // //     wardrobeSpecs: "",
// // //     tvUnitSpecs: "",
// // //     bathroomSpecs: "",
// // //     electricalSpecs: "",
// // //     paintSpecs: "",
// // //   });

// // //   // Initialize name/phone if logged in
// // //   useEffect(() => {
// // //     if (isLoggedIn) {
// // //       setFormData((prev) => ({
// // //         ...prev,
// // //         name: userName,
// // //         phone: userPhone,
// // //       }));
// // //     }
// // //   }, [isLoggedIn, userName, userPhone]);

// // //   // Generic change handler
// // //   const handleChange = (e) => {
// // //     setFormData({ ...formData, [e.target.name]: e.target.value });
// // //   };

// // //   // Next / Previous
// // //   const goNext = () => {
// // //     if (currentStep < steps.length - 1) {
// // //       setCurrentStep((prev) => prev + 1);
// // //     }
// // //   };
// // //   const goBack = () => {
// // //     if (currentStep > 0) {
// // //       setCurrentStep((prev) => prev - 1);
// // //     }
// // //   };

// // //   // Handle final submit
// // //   const handleSubmit = (e) => {
// // //     e.preventDefault();
// // //     alert("Form submitted! Check console for data.");
// // //     console.log("Form data:", formData);
// // //   };

// // //   // Render fields for each step
// // //   const renderStepForm = () => {
// // //     switch (currentStep) {
// // //       case 0: // Basic Info
// // //         return (
// // //           <>
// // //             <div className={styles.formGroup}>
// // //               <label className={styles.labelText}>Name</label>
// // //               <input
// // //                 type="text"
// // //                 name="name"
// // //                 className={styles.inputField}
// // //                 value={formData.name}
// // //                 onChange={handleChange}
// // //                 disabled={isLoggedIn} // read-only if logged in?
// // //               />
// // //             </div>
// // //             <div className={styles.formGroup}>
// // //               <label className={styles.labelText}>Mobile Number</label>
// // //               <input
// // //                 type="text"
// // //                 name="phone"
// // //                 className={styles.inputField}
// // //                 value={formData.phone}
// // //                 onChange={handleChange}
// // //                 disabled={isLoggedIn}
// // //               />
// // //             </div>
// // //           </>
// // //         );
// // //       case 1: // Flooring
// // //         return (
// // //           <div className={styles.formGroup}>
// // //             <label className={styles.labelText}>Flooring Type</label>
// // //             <input
// // //               type="text"
// // //               name="flooringType"
// // //               className={styles.inputField}
// // //               placeholder="e.g., Tile, Stone, Laminate"
// // //               value={formData.flooringType}
// // //               onChange={handleChange}
// // //             />
// // //           </div>
// // //         );
// // //       case 2: // Ceiling
// // //         return (
// // //           <div className={styles.formGroup}>
// // //             <label className={styles.labelText}>Ceiling Type</label>
// // //             <input
// // //               type="text"
// // //               name="ceilingType"
// // //               className={styles.inputField}
// // //               placeholder="e.g., Gypsum, POP, Armstrong"
// // //               value={formData.ceilingType}
// // //               onChange={handleChange}
// // //             />
// // //           </div>
// // //         );
// // //       case 3: // Kitchen
// // //         return (
// // //           <div className={styles.formGroup}>
// // //             <label className={styles.labelText}>Kitchen Specs</label>
// // //             <textarea
// // //               name="kitchenSpecs"
// // //               className={styles.textArea}
// // //               placeholder="Describe your kitchen layout, materials, etc."
// // //               value={formData.kitchenSpecs}
// // //               onChange={handleChange}
// // //             />
// // //           </div>
// // //         );
// // //       case 4: // Doors
// // //         return (
// // //           <div className={styles.formGroup}>
// // //             <label className={styles.labelText}>Doors Work</label>
// // //             <textarea
// // //               name="doorSpecs"
// // //               className={styles.textArea}
// // //               placeholder="Number of doors, type, etc."
// // //               value={formData.doorSpecs}
// // //               onChange={handleChange}
// // //             />
// // //           </div>
// // //         );
// // //       case 5: // Wardrobe
// // //         return (
// // //           <div className={styles.formGroup}>
// // //             <label className={styles.labelText}>Wardrobe Specs</label>
// // //             <textarea
// // //               name="wardrobeSpecs"
// // //               className={styles.textArea}
// // //               placeholder="Wardrobe dimensions, material, etc."
// // //               value={formData.wardrobeSpecs}
// // //               onChange={handleChange}
// // //             />
// // //           </div>
// // //         );
// // //       case 6: // TV Unit
// // //         return (
// // //           <div className={styles.formGroup}>
// // //             <label className={styles.labelText}>TV Unit</label>
// // //             <textarea
// // //               name="tvUnitSpecs"
// // //               className={styles.textArea}
// // //               placeholder="TV panel design, storage, etc."
// // //               value={formData.tvUnitSpecs}
// // //               onChange={handleChange}
// // //             />
// // //           </div>
// // //         );
// // //       case 7: // Bathroom
// // //         return (
// // //           <div className={styles.formGroup}>
// // //             <label className={styles.labelText}>Bathroom Specs</label>
// // //             <textarea
// // //               name="bathroomSpecs"
// // //               className={styles.textArea}
// // //               placeholder="Tiling, fixtures, vanity details, etc."
// // //               value={formData.bathroomSpecs}
// // //               onChange={handleChange}
// // //             />
// // //           </div>
// // //         );
// // //       case 8: // Electrical
// // //         return (
// // //           <div className={styles.formGroup}>
// // //             <label className={styles.labelText}>Electrical Work</label>
// // //             <textarea
// // //               name="electricalSpecs"
// // //               className={styles.textArea}
// // //               placeholder="Number of points, wiring, lighting, etc."
// // //               value={formData.electricalSpecs}
// // //               onChange={handleChange}
// // //             />
// // //           </div>
// // //         );
// // //       case 9: // Paint
// // //         return (
// // //           <div className={styles.formGroup}>
// // //             <label className={styles.labelText}>Paint Work</label>
// // //             <textarea
// // //               name="paintSpecs"
// // //               className={styles.textArea}
// // //               placeholder="Interior, exterior, finish type, brand, etc."
// // //               value={formData.paintSpecs}
// // //               onChange={handleChange}
// // //             />
// // //           </div>
// // //         );
// // //       case 10: // Summary
// // //         return (
// // //           <div className={styles.summarySection}>
// // //             <h3 className={styles.summaryTitle}>Final Summary</h3>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Name:</strong> <span>{formData.name}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Phone:</strong> <span>{formData.phone}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Flooring:</strong> <span>{formData.flooringType}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Ceiling:</strong> <span>{formData.ceilingType}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Kitchen:</strong> <span>{formData.kitchenSpecs}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Doors:</strong> <span>{formData.doorSpecs}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Wardrobe:</strong> <span>{formData.wardrobeSpecs}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>TV Unit:</strong> <span>{formData.tvUnitSpecs}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Bathroom:</strong> <span>{formData.bathroomSpecs}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Electrical:</strong>{" "}
// // //               <span>{formData.electricalSpecs}</span>
// // //             </div>
// // //             <div className={styles.summaryRow}>
// // //               <strong>Paint:</strong> <span>{formData.paintSpecs}</span>
// // //             </div>
// // //           </div>
// // //         );
// // //       default:
// // //         return null;
// // //     }
// // //   };

// // //   return (
// // //     <div className={styles.formOverlay}>
// // //       <div className={styles.formContainer}>
// // //         {/* Step Indicator */}
// // //         <div className={styles.stepIndicator}>
// // //           {steps.map((s, idx) => {
// // //             const isActive = idx <= currentStep;
// // //             return (
// // //               <React.Fragment key={idx}>
// // //                 <div
// // //                   className={`${styles.indicatorCircle} ${
// // //                     isActive ? styles.active : ""
// // //                   }`}
// // //                 >
// // //                   {idx + 1}
// // //                   <span className={styles.indicatorTitle}>{s.title}</span>
// // //                 </div>
// // //                 {/* Render a connector line except after final step */}
// // //                 {idx < steps.length - 1 && (
// // //                   <div
// // //                     className={`${styles.connectorLine} ${
// // //                       isActive ? styles.connectorActive : ""
// // //                     }`}
// // //                   />
// // //                 )}
// // //               </React.Fragment>
// // //             );
// // //           })}
// // //         </div>

// // //         {/* Form content */}
// // //         <form onSubmit={handleSubmit} className={styles.formArea}>
// // //           <h2 className={styles.stepTitle}>{steps[currentStep].title}</h2>
// // //           {renderStepForm()}

// // //           {/* Navigation buttons */}
// // //           <div className={styles.btnGroup}>
// // //             {currentStep > 0 && (
// // //               <button
// // //                 type="button"
// // //                 className={`${styles.btn} ${styles.btnPrev}`}
// // //                 onClick={goBack}
// // //               >
// // //                 Previous
// // //               </button>
// // //             )}
// // //             {currentStep < steps.length - 1 ? (
// // //               <button
// // //                 type="button"
// // //                 className={`${styles.btn} ${styles.btnNext}`}
// // //                 onClick={goNext}
// // //               >
// // //                 Next
// // //               </button>
// // //             ) : (
// // //               <button
// // //                 type="submit"
// // //                 className={`${styles.btn} ${styles.btnSubmit}`}
// // //               >
// // //                 Submit
// // //               </button>
// // //             )}
// // //           </div>
// // //         </form>
// // //       </div>
// // //     </div>
// // //   );
// // // };

// // // export default WizardForm;

// // import React, { useState, useEffect } from "react";
// // import styles from "./WizardForm.module.css";

// // const WizardForm = ({ isLoggedIn = false, userName = "", userPhone = "" }) => {
// //   const steps = [
// //     { title: "Basic Info" },
// //     { title: "Flooring Work" },
// //     { title: "False Ceiling" },
// //     { title: "Kitchen Work" },
// //     { title: "Doors Work" },
// //     { title: "Wardrobe Work" },
// //     { title: "TV Unit" },
// //     { title: "Bathroom Work" },
// //     { title: "Electrical Work" },
// //     { title: "Paint Work" },
// //     { title: "Summary" },
// //   ];

// //   const [currentStep, setCurrentStep] = useState(0);

// //   const [formData, setFormData] = useState({
// //     name: "",
// //     phone: "",
// //     flooringType: "",
// //     ceilingType: "",
// //     kitchenSpecs: "",
// //     doorSpecs: "",
// //     wardrobeSpecs: "",
// //     tvUnitSpecs: "",
// //     bathroomSpecs: "",
// //     electricalSpecs: "",
// //     paintSpecs: "",
// //   });

// //   useEffect(() => {
// //     if (isLoggedIn) {
// //       setFormData((prev) => ({
// //         ...prev,
// //         name: userName,
// //         phone: userPhone,
// //       }));
// //     }
// //   }, [isLoggedIn, userName, userPhone]);

// //   const handleChange = (e) => {
// //     setFormData({ ...formData, [e.target.name]: e.target.value });
// //   };

// //   const goNext = () => {
// //     if (currentStep < steps.length - 1) {
// //       setCurrentStep((prev) => prev + 1);
// //     }
// //   };
// //   const goBack = () => {
// //     if (currentStep > 0) {
// //       setCurrentStep((prev) => prev - 1);
// //     }
// //   };

// //   const handleSubmit = (e) => {
// //     e.preventDefault();
// //     alert("Form submitted! Check console for data.");
// //     console.log("Form data:", formData);
// //   };

// //   const renderStepForm = () => {
// //     switch (currentStep) {
// //       case 0:
// //         return (
// //           <>
// //             <div className={styles.formGroup}>
// //               <label className={styles.labelText}>Name</label>
// //               <input
// //                 type="text"
// //                 className={styles.inputField}
// //                 name="name"
// //                 value={formData.name}
// //                 onChange={handleChange}
// //                 disabled={isLoggedIn}
// //               />
// //             </div>
// //             <div className={styles.formGroup}>
// //               <label className={styles.labelText}>Mobile Number</label>
// //               <input
// //                 type="text"
// //                 className={styles.inputField}
// //                 name="phone"
// //                 value={formData.phone}
// //                 onChange={handleChange}
// //                 disabled={isLoggedIn}
// //               />
// //             </div>
// //           </>
// //         );
// //       case 1:
// //         return (
// //           <div className={styles.formGroup}>
// //             <label className={styles.labelText}>Flooring Type</label>
// //             <input
// //               type="text"
// //               className={styles.inputField}
// //               name="flooringType"
// //               placeholder="e.g., Tile, Stone, Laminate"
// //               value={formData.flooringType}
// //               onChange={handleChange}
// //             />
// //           </div>
// //         );
// //       case 2:
// //         return (
// //           <div className={styles.formGroup}>
// //             <label className={styles.labelText}>Ceiling Type</label>
// //             <input
// //               type="text"
// //               className={styles.inputField}
// //               name="ceilingType"
// //               placeholder="e.g., Gypsum, POP, Armstrong"
// //               value={formData.ceilingType}
// //               onChange={handleChange}
// //             />
// //           </div>
// //         );
// //       case 3:
// //         return (
// //           <div className={styles.formGroup}>
// //             <label className={styles.labelText}>Kitchen Specs</label>
// //             <textarea
// //               className={styles.textArea}
// //               name="kitchenSpecs"
// //               placeholder="Describe your kitchen layout, materials, etc."
// //               value={formData.kitchenSpecs}
// //               onChange={handleChange}
// //             />
// //           </div>
// //         );
// //       case 4:
// //         return (
// //           <div className={styles.formGroup}>
// //             <label className={styles.labelText}>Doors Work</label>
// //             <textarea
// //               className={styles.textArea}
// //               name="doorSpecs"
// //               placeholder="Number of doors, type, etc."
// //               value={formData.doorSpecs}
// //               onChange={handleChange}
// //             />
// //           </div>
// //         );
// //       case 5:
// //         return (
// //           <div className={styles.formGroup}>
// //             <label className={styles.labelText}>Wardrobe Specs</label>
// //             <textarea
// //               className={styles.textArea}
// //               name="wardrobeSpecs"
// //               placeholder="Wardrobe dimensions, material, etc."
// //               value={formData.wardrobeSpecs}
// //               onChange={handleChange}
// //             />
// //           </div>
// //         );
// //       case 6:
// //         return (
// //           <div className={styles.formGroup}>
// //             <label className={styles.labelText}>TV Unit</label>
// //             <textarea
// //               className={styles.textArea}
// //               name="tvUnitSpecs"
// //               placeholder="TV panel design, storage, etc."
// //               value={formData.tvUnitSpecs}
// //               onChange={handleChange}
// //             />
// //           </div>
// //         );
// //       case 7:
// //         return (
// //           <div className={styles.formGroup}>
// //             <label className={styles.labelText}>Bathroom Specs</label>
// //             <textarea
// //               className={styles.textArea}
// //               name="bathroomSpecs"
// //               placeholder="Tiling, fixtures, vanity details, etc."
// //               value={formData.bathroomSpecs}
// //               onChange={handleChange}
// //             />
// //           </div>
// //         );
// //       case 8:
// //         return (
// //           <div className={styles.formGroup}>
// //             <label className={styles.labelText}>Electrical Work</label>
// //             <textarea
// //               className={styles.textArea}
// //               name="electricalSpecs"
// //               placeholder="Number of points, wiring, lighting, etc."
// //               value={formData.electricalSpecs}
// //               onChange={handleChange}
// //             />
// //           </div>
// //         );
// //       case 9:
// //         return (
// //           <div className={styles.formGroup}>
// //             <label className={styles.labelText}>Paint Work</label>
// //             <textarea
// //               className={styles.textArea}
// //               name="paintSpecs"
// //               placeholder="Interior, exterior, finish type, brand, etc."
// //               value={formData.paintSpecs}
// //               onChange={handleChange}
// //             />
// //           </div>
// //         );
// //       case 10:
// //         return (
// //           <div className={styles.summarySection}>
// //             <h3 className={styles.summaryTitle}>Final Summary</h3>
// //             <div className={styles.summaryRow}>
// //               <strong>Name:</strong> <span>{formData.name}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>Phone:</strong> <span>{formData.phone}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>Flooring:</strong> <span>{formData.flooringType}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>Ceiling:</strong> <span>{formData.ceilingType}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>Kitchen:</strong> <span>{formData.kitchenSpecs}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>Doors:</strong> <span>{formData.doorSpecs}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>Wardrobe:</strong> <span>{formData.wardrobeSpecs}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>TV Unit:</strong> <span>{formData.tvUnitSpecs}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>Bathroom:</strong> <span>{formData.bathroomSpecs}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>Electrical:</strong>{" "}
// //               <span>{formData.electricalSpecs}</span>
// //             </div>
// //             <div className={styles.summaryRow}>
// //               <strong>Paint:</strong> <span>{formData.paintSpecs}</span>
// //             </div>
// //           </div>
// //         );
// //       default:
// //         return null;
// //     }
// //   };

// //   return (
// //     <div className={styles.formOverlay}>
// //       <div className={styles.formContainer}>
// //         {/* STEP INDICATOR */}
// //         <div className={styles.stepIndicator}>
// //           {steps.map((step, idx) => {
// //             const isActive = idx <= currentStep;
// //             return (
// //               <React.Fragment key={idx}>
// //                 <div className={styles.indicatorItem}>
// //                   <div
// //                     className={`${styles.indicatorCircle} ${
// //                       isActive ? styles.active : ""
// //                     }`}
// //                   >
// //                     {idx + 1}
// //                   </div>
// //                   <div className={styles.indicatorTitle}>{step.title}</div>
// //                 </div>
// //                 {idx < steps.length - 1 && (
// //                   <div
// //                     className={`${styles.connectorLine} ${
// //                       isActive ? styles.connectorActive : ""
// //                     }`}
// //                   />
// //                 )}
// //               </React.Fragment>
// //             );
// //           })}
// //         </div>

// //         {/* MAIN FORM */}
// //         <form onSubmit={handleSubmit} className={styles.formArea}>
// //           <h2 className={styles.stepTitle}>{steps[currentStep].title}</h2>
// //           {renderStepForm()}

// //           {/* NAV BUTTONS */}
// //           <div className={styles.btnGroup}>
// //             {currentStep > 0 && (
// //               <button
// //                 type="button"
// //                 className={`${styles.btn} ${styles.btnPrev}`}
// //                 onClick={goBack}
// //               >
// //                 Previous
// //               </button>
// //             )}
// //             {currentStep < steps.length - 1 ? (
// //               <button
// //                 type="button"
// //                 className={`${styles.btn} ${styles.btnNext}`}
// //                 onClick={goNext}
// //               >
// //                 Next
// //               </button>
// //             ) : (
// //               <button
// //                 type="submit"
// //                 className={`${styles.btn} ${styles.btnSubmit}`}
// //               >
// //                 Submit
// //               </button>
// //             )}
// //           </div>
// //         </form>
// //       </div>
// //     </div>
// //   );
// // };

// // export default WizardForm;

// import React, { useState, useEffect, useRef } from "react";
// import styles from "./WizardForm.module.css";

// const WizardForm = ({ isLoggedIn = false, userName = "", userPhone = "" }) => {
//   const steps = [
//     { title: "Basic Info" },
//     { title: "Flooring Work" },
//     { title: "False Ceiling" },
//     { title: "Kitchen Work" },
//     { title: "Doors Work" },
//     { title: "Wardrobe Work" },
//     { title: "TV Unit" },
//     { title: "Bathroom Work" },
//     { title: "Electrical Work" },
//     { title: "Paint Work" },
//     { title: "Summary" },
//   ];

//   // Array of refs, one for each step indicator
//   const stepRefs = useRef(steps.map(() => React.createRef()));

//   const [currentStep, setCurrentStep] = useState(0);

//   const [formData, setFormData] = useState({
//     name: "",
//     phone: "",
//     flooringType: "",
//     ceilingType: "",
//     kitchenSpecs: "",
//     doorSpecs: "",
//     wardrobeSpecs: "",
//     tvUnitSpecs: "",
//     bathroomSpecs: "",
//     electricalSpecs: "",
//     paintSpecs: "",
//   });

//   useEffect(() => {
//     if (isLoggedIn) {
//       setFormData((prev) => ({
//         ...prev,
//         name: userName,
//         phone: userPhone,
//       }));
//     }
//   }, [isLoggedIn, userName, userPhone]);

//   // When currentStep changes, scroll the corresponding indicator into view
//   useEffect(() => {
//     // Scroll the new step ref into view (centered horizontally if possible)
//     stepRefs.current[currentStep].current?.scrollIntoView({
//       behavior: "smooth",
//       inline: "center",
//     });
//   }, [currentStep]);

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const goNext = () => {
//     setCurrentStep((prev) => {
//       if (prev < steps.length - 1) {
//         return prev + 1;
//       }
//       return prev;
//     });
//   };

//   const goBack = () => {
//     setCurrentStep((prev) => {
//       if (prev > 0) {
//         return prev - 1;
//       }
//       return prev;
//     });
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     alert("Form submitted! Check console for data.");
//     console.log("Form data:", formData);
//   };

//   // Renders the fields for each step
//   const renderStepForm = () => {
//     switch (currentStep) {
//       case 0:
//         return (
//           <>
//             <div className={styles.formGroup}>
//               <label className={styles.labelText}>Name</label>
//               <input
//                 type="text"
//                 className={styles.inputField}
//                 name="name"
//                 value={formData.name}
//                 onChange={handleChange}
//                 disabled={isLoggedIn}
//               />
//             </div>
//             <div className={styles.formGroup}>
//               <label className={styles.labelText}>Mobile Number</label>
//               <input
//                 type="text"
//                 className={styles.inputField}
//                 name="phone"
//                 value={formData.phone}
//                 onChange={handleChange}
//                 disabled={isLoggedIn}
//               />
//             </div>
//           </>
//         );
//       case 1:
//         return (
//           <div className={styles.formGroup}>
//             <label className={styles.labelText}>Flooring Type</label>
//             <input
//               type="text"
//               className={styles.inputField}
//               name="flooringType"
//               placeholder="e.g., Tile, Stone, Laminate"
//               value={formData.flooringType}
//               onChange={handleChange}
//             />
//           </div>
//         );
//       case 2:
//         return (
//           <div className={styles.formGroup}>
//             <label className={styles.labelText}>Ceiling Type</label>
//             <input
//               type="text"
//               className={styles.inputField}
//               name="ceilingType"
//               placeholder="e.g., Gypsum, POP, Armstrong"
//               value={formData.ceilingType}
//               onChange={handleChange}
//             />
//           </div>
//         );
//       case 3:
//         return (
//           <div className={styles.formGroup}>
//             <label className={styles.labelText}>Kitchen Specs</label>
//             <textarea
//               className={styles.textArea}
//               name="kitchenSpecs"
//               placeholder="Describe your kitchen layout, materials, etc."
//               value={formData.kitchenSpecs}
//               onChange={handleChange}
//             />
//           </div>
//         );
//       case 4:
//         return (
//           <div className={styles.formGroup}>
//             <label className={styles.labelText}>Doors Work</label>
//             <textarea
//               className={styles.textArea}
//               name="doorSpecs"
//               placeholder="Number of doors, type, etc."
//               value={formData.doorSpecs}
//               onChange={handleChange}
//             />
//           </div>
//         );
//       case 5:
//         return (
//           <div className={styles.formGroup}>
//             <label className={styles.labelText}>Wardrobe Specs</label>
//             <textarea
//               className={styles.textArea}
//               name="wardrobeSpecs"
//               placeholder="Wardrobe dimensions, material, etc."
//               value={formData.wardrobeSpecs}
//               onChange={handleChange}
//             />
//           </div>
//         );
//       case 6:
//         return (
//           <div className={styles.formGroup}>
//             <label className={styles.labelText}>TV Unit</label>
//             <textarea
//               className={styles.textArea}
//               name="tvUnitSpecs"
//               placeholder="TV panel design, storage, etc."
//               value={formData.tvUnitSpecs}
//               onChange={handleChange}
//             />
//           </div>
//         );
//       case 7:
//         return (
//           <div className={styles.formGroup}>
//             <label className={styles.labelText}>Bathroom Specs</label>
//             <textarea
//               className={styles.textArea}
//               name="bathroomSpecs"
//               placeholder="Tiling, fixtures, vanity details, etc."
//               value={formData.bathroomSpecs}
//               onChange={handleChange}
//             />
//           </div>
//         );
//       case 8:
//         return (
//           <div className={styles.formGroup}>
//             <label className={styles.labelText}>Electrical Work</label>
//             <textarea
//               className={styles.textArea}
//               name="electricalSpecs"
//               placeholder="Number of points, wiring, lighting, etc."
//               value={formData.electricalSpecs}
//               onChange={handleChange}
//             />
//           </div>
//         );
//       case 9:
//         return (
//           <div className={styles.formGroup}>
//             <label className={styles.labelText}>Paint Work</label>
//             <textarea
//               className={styles.textArea}
//               name="paintSpecs"
//               placeholder="Interior, exterior, finish type, brand, etc."
//               value={formData.paintSpecs}
//               onChange={handleChange}
//             />
//           </div>
//         );
//       case 10:
//         return (
//           <div className={styles.summarySection}>
//             <h3 className={styles.summaryTitle}>Final Summary</h3>
//             <div className={styles.summaryRow}>
//               <strong>Name:</strong> <span>{formData.name}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>Phone:</strong> <span>{formData.phone}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>Flooring:</strong> <span>{formData.flooringType}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>Ceiling:</strong> <span>{formData.ceilingType}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>Kitchen:</strong> <span>{formData.kitchenSpecs}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>Doors:</strong> <span>{formData.doorSpecs}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>Wardrobe:</strong> <span>{formData.wardrobeSpecs}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>TV Unit:</strong> <span>{formData.tvUnitSpecs}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>Bathroom:</strong> <span>{formData.bathroomSpecs}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>Electrical:</strong>{" "}
//               <span>{formData.electricalSpecs}</span>
//             </div>
//             <div className={styles.summaryRow}>
//               <strong>Paint:</strong> <span>{formData.paintSpecs}</span>
//             </div>
//           </div>
//         );
//       default:
//         return null;
//     }
//   };

//   return (
//     <div className={styles.formOverlay}>
//       <div className={styles.formContainer}>
//         {/* STEP INDICATOR */}
//         <div className={styles.stepIndicator}>
//           {steps.map((step, idx) => {
//             const isActive = idx <= currentStep;
//             return (
//               <React.Fragment key={idx}>
//                 <div
//                   ref={stepRefs.current[idx]}
//                   className={styles.indicatorItem}
//                 >
//                   <div
//                     className={`${styles.indicatorCircle} ${
//                       isActive ? styles.active : ""
//                     }`}
//                   >
//                     {idx + 1}
//                   </div>
//                   <div className={styles.indicatorTitle}>{step.title}</div>
//                 </div>
//                 {idx < steps.length - 1 && (
//                   <div
//                     className={`${styles.connectorLine} ${
//                       isActive ? styles.connectorActive : ""
//                     }`}
//                   />
//                 )}
//               </React.Fragment>
//             );
//           })}
//         </div>

//         {/* MAIN FORM */}
//         <form onSubmit={handleSubmit} className={styles.formArea}>
//           <h2 className={styles.stepTitle}>{steps[currentStep].title}</h2>
//           {renderStepForm()}

//           {/* NAV BUTTONS */}
//           <div className={styles.btnGroup}>
//             {currentStep > 0 && (
//               <button
//                 type="button"
//                 className={`${styles.btn} ${styles.btnPrev}`}
//                 onClick={goBack}
//               >
//                 Previous
//               </button>
//             )}
//             {currentStep < steps.length - 1 ? (
//               <button
//                 type="button"
//                 className={`${styles.btn} ${styles.btnNext}`}
//                 onClick={goNext}
//               >
//                 Next
//               </button>
//             ) : (
//               <button
//                 type="submit"
//                 className={`${styles.btn} ${styles.btnSubmit}`}
//               >
//                 Submit
//               </button>
//             )}
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default WizardForm;

import React, { useState, useEffect, useRef } from "react";
import styles from "./WizardForm.module.css";

/**
 * Props:
 *  - isOpen (boolean): true to show form, false to hide
 *  - onClose (function): callback to close the form
 *  - isLoggedIn (boolean): if user is logged in
 *  - userName, userPhone (string): prefill name/phone if logged in
 */
const WizardForm = ({
  isOpen,
  onClose,
  isLoggedIn = false,
  userName = "",
  userPhone = "",
}) => {
  const steps = [
    { title: "Basic Info" },
    { title: "Flooring Work" },
    { title: "False Ceiling" },
    { title: "Kitchen Work" },
    { title: "Doors Work" },
    { title: "Wardrobe Work" },
    { title: "TV Unit" },
    { title: "Bathroom Work" },
    { title: "Electrical Work" },
    { title: "Paint Work" },
    { title: "Summary" },
  ];

  // Array of refs, one for each step indicator
  const stepRefs = useRef(steps.map(() => React.createRef()));

  const [currentStep, setCurrentStep] = useState(0);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    flooringType: "",
    ceilingType: "",
    kitchenSpecs: "",
    doorSpecs: "",
    wardrobeSpecs: "",
    tvUnitSpecs: "",
    bathroomSpecs: "",
    electricalSpecs: "",
    paintSpecs: "",
  });

  // If the modal isn't open, return null to avoid rendering
  if (!isOpen) {
    return null;
  }

  useEffect(() => {
    if (isLoggedIn) {
      setFormData((prev) => ({
        ...prev,
        name: userName,
        phone: userPhone,
      }));
    }
  }, [isLoggedIn, userName, userPhone]);

  // When currentStep changes, scroll that ref into view
  useEffect(() => {
    stepRefs.current[currentStep].current?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
    });
  }, [currentStep]);

  // Generic handlers
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const goNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };
  const goBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Form submitted! Check console for data.");
    console.log("Form data:", formData);
    // Potentially call onClose() here if you want to auto-close on submit
  };

  // Close if user clicks the overlay
  const handleOverlayClick = () => {
    // call the parent onClose
    onClose();
  };

  // Prevent form click from triggering overlay close
  const handleFormClick = (e) => {
    e.stopPropagation();
  };

  const renderStepForm = () => {
    switch (currentStep) {
      case 0:
        return (
          <>
            <div className={styles.formGroup}>
              <label className={styles.labelText}>Name</label>
              <input
                type="text"
                className={styles.inputField}
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={isLoggedIn}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.labelText}>Mobile Number</label>
              <input
                type="text"
                className={styles.inputField}
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={isLoggedIn}
              />
            </div>
          </>
        );
      case 1:
        return (
          <div className={styles.formGroup}>
            <label className={styles.labelText}>Flooring Type</label>
            <input
              type="text"
              className={styles.inputField}
              name="flooringType"
              placeholder="e.g., Tile, Stone, Laminate"
              value={formData.flooringType}
              onChange={handleChange}
            />
          </div>
        );
      case 2:
        return (
          <div className={styles.formGroup}>
            <label className={styles.labelText}>Ceiling Type</label>
            <input
              type="text"
              className={styles.inputField}
              name="ceilingType"
              placeholder="e.g., Gypsum, POP, Armstrong"
              value={formData.ceilingType}
              onChange={handleChange}
            />
          </div>
        );
      case 3:
        return (
          <div className={styles.formGroup}>
            <label className={styles.labelText}>Kitchen Specs</label>
            <textarea
              className={styles.textArea}
              name="kitchenSpecs"
              placeholder="Describe your kitchen layout, materials, etc."
              value={formData.kitchenSpecs}
              onChange={handleChange}
            />
          </div>
        );
      case 4:
        return (
          <div className={styles.formGroup}>
            <label className={styles.labelText}>Doors Work</label>
            <textarea
              className={styles.textArea}
              name="doorSpecs"
              placeholder="Number of doors, type, etc."
              value={formData.doorSpecs}
              onChange={handleChange}
            />
          </div>
        );
      case 5:
        return (
          <div className={styles.formGroup}>
            <label className={styles.labelText}>Wardrobe Specs</label>
            <textarea
              className={styles.textArea}
              name="wardrobeSpecs"
              placeholder="Wardrobe dimensions, material, etc."
              value={formData.wardrobeSpecs}
              onChange={handleChange}
            />
          </div>
        );
      case 6:
        return (
          <div className={styles.formGroup}>
            <label className={styles.labelText}>TV Unit</label>
            <textarea
              className={styles.textArea}
              name="tvUnitSpecs"
              placeholder="TV panel design, storage, etc."
              value={formData.tvUnitSpecs}
              onChange={handleChange}
            />
          </div>
        );
      case 7:
        return (
          <div className={styles.formGroup}>
            <label className={styles.labelText}>Bathroom Specs</label>
            <textarea
              className={styles.textArea}
              name="bathroomSpecs"
              placeholder="Tiling, fixtures, vanity details, etc."
              value={formData.bathroomSpecs}
              onChange={handleChange}
            />
          </div>
        );
      case 8:
        return (
          <div className={styles.formGroup}>
            <label className={styles.labelText}>Electrical Work</label>
            <textarea
              className={styles.textArea}
              name="electricalSpecs"
              placeholder="Number of points, wiring, lighting, etc."
              value={formData.electricalSpecs}
              onChange={handleChange}
            />
          </div>
        );
      case 9:
        return (
          <div className={styles.formGroup}>
            <label className={styles.labelText}>Paint Work</label>
            <textarea
              className={styles.textArea}
              name="paintSpecs"
              placeholder="Interior, exterior, finish type, brand, etc."
              value={formData.paintSpecs}
              onChange={handleChange}
            />
          </div>
        );
      case 10:
        return (
          <div className={styles.summarySection}>
            <h3 className={styles.summaryTitle}>Final Summary</h3>
            <div className={styles.summaryRow}>
              <strong>Name:</strong> <span>{formData.name}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>Phone:</strong> <span>{formData.phone}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>Flooring:</strong> <span>{formData.flooringType}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>Ceiling:</strong> <span>{formData.ceilingType}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>Kitchen:</strong> <span>{formData.kitchenSpecs}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>Doors:</strong> <span>{formData.doorSpecs}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>Wardrobe:</strong> <span>{formData.wardrobeSpecs}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>TV Unit:</strong> <span>{formData.tvUnitSpecs}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>Bathroom:</strong> <span>{formData.bathroomSpecs}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>Electrical:</strong>{" "}
              <span>{formData.electricalSpecs}</span>
            </div>
            <div className={styles.summaryRow}>
              <strong>Paint:</strong> <span>{formData.paintSpecs}</span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles.formOverlay} onClick={handleOverlayClick}>
      <div className={styles.formContainer} onClick={handleFormClick}>
        {/* Cross Button */}
        <button className={styles.closeBtn} onClick={onClose}>
          &times;
        </button>

        {/* STEP INDICATOR */}
        <div className={styles.stepIndicator}>
          {steps.map((step, idx) => {
            const isActive = idx <= currentStep;
            return (
              <React.Fragment key={idx}>
                <div
                  ref={stepRefs.current[idx]}
                  className={styles.indicatorItem}
                >
                  <div
                    className={`${styles.indicatorCircle} ${
                      isActive ? styles.active : ""
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className={styles.indicatorTitle}>{step.title}</div>
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={`${styles.connectorLine} ${
                      isActive ? styles.connectorActive : ""
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* MAIN FORM */}
        <form onSubmit={handleSubmit} className={styles.formArea}>
          <h2 className={styles.stepTitle}>{steps[currentStep].title}</h2>
          {renderStepForm()}

          {/* NAV BUTTONS */}
          <div className={styles.btnGroup}>
            {currentStep > 0 && (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrev}`}
                onClick={goBack}
              >
                Previous
              </button>
            )}
            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnNext}`}
                onClick={goNext}
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                className={`${styles.btn} ${styles.btnSubmit}`}
              >
                Submit
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default WizardForm;
