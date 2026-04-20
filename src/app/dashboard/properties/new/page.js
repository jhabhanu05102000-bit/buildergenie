"use client";

import { useState, useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./newProperty.module.css";
import Navbar from "@/components/shared/navbar/Navbar";
import { BuilderGenieContext } from "@/context/context";

// Force dynamic rendering to prevent build errors
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NewPropertyPage = () => {
  const { data } = useContext(BuilderGenieContext);
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    totalArea: '',
    areaUnit: 'sqft',
    bhkCount: '',
    propertyType: 'residential'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [user, setUser] = useState(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Mark component as mounted on client
    setIsClient(true);
    
    // Load user from localStorage safely
    try {
      if (typeof window !== 'undefined') {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        } else {
          // If no user, redirect to login
          router.push('/login');
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      router.push('/login');
    }
  }, [router]);

  // Don't render anything until client-side
  if (!isClient) {
    return null;
  }

  // Check if user is logged in
  if (!user?.id) {
    return null; // Will redirect in useEffect
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Property name is required';
    }

    if (!formData.totalArea || parseFloat(formData.totalArea) <= 0) {
      newErrors.totalArea = 'Valid total area is required';
    }

    if (!formData.bhkCount || parseInt(formData.bhkCount) <= 0) {
      newErrors.bhkCount = 'Valid BHK count is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          userId: user.id,
          totalArea: parseFloat(formData.totalArea),
          bhkCount: parseInt(formData.bhkCount)
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Redirect to dashboard with success message
        router.push('/dashboard?message=Property created successfully');
      } else {
        setErrors({ submit: result.error || 'Failed to create property' });
      }
    } catch (error) {
      console.error('Error creating property:', error);
      setErrors({ submit: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    router.push('/dashboard');
  };

  return (
    <>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.formContainer}>
          <div className={styles.formHeader}>
            <h1>Add New Property</h1>
            <p>Enter your property details to get started</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {/* Property Name */}
            <div className={styles.formGroup}>
              <label htmlFor="name" className={styles.label}>
                Property Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`${styles.input} ${errors.name ? styles.error : ''}`}
                placeholder="e.g., My Dream Home, Apartment 101"
              />
              {errors.name && <span className={styles.errorText}>{errors.name}</span>}
            </div>

            {/* Property Type */}
            <div className={styles.formGroup}>
              <label htmlFor="propertyType" className={styles.label}>
                Property Type *
              </label>
              <select
                id="propertyType"
                name="propertyType"
                value={formData.propertyType}
                onChange={handleInputChange}
                className={styles.select}
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="industrial">Industrial</option>
                <option value="land">Land</option>
              </select>
            </div>

            {/* BHK Count */}
            <div className={styles.formGroup}>
              <label htmlFor="bhkCount" className={styles.label}>
                BHK Count *
              </label>
              <select
                id="bhkCount"
                name="bhkCount"
                value={formData.bhkCount}
                onChange={handleInputChange}
                className={`${styles.select} ${errors.bhkCount ? styles.error : ''}`}
              >
                <option value="">Select BHK</option>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4 BHK</option>
                <option value="5">5 BHK</option>
                <option value="6">6+ BHK</option>
              </select>
              {errors.bhkCount && <span className={styles.errorText}>{errors.bhkCount}</span>}
            </div>

            {/* Total Area */}
            <div className={styles.formGroup}>
              <label htmlFor="totalArea" className={styles.label}>
                Total Area *
              </label>
              <div className={styles.areaInputGroup}>
                <input
                  type="number"
                  id="totalArea"
                  name="totalArea"
                  value={formData.totalArea}
                  onChange={handleInputChange}
                  className={`${styles.input} ${styles.areaInput} ${errors.totalArea ? styles.error : ''}`}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                />
                <select
                  name="areaUnit"
                  value={formData.areaUnit}
                  onChange={handleInputChange}
                  className={styles.unitSelect}
                >
                  <option value="sqft">sq ft</option>
                  <option value="sqm">sq m</option>
                  <option value="sqyard">sq yard</option>
                  <option value="acre">acre</option>
                </select>
              </div>
              {errors.totalArea && <span className={styles.errorText}>{errors.totalArea}</span>}
            </div>

            {/* Address */}
            <div className={styles.formGroup}>
              <label htmlFor="address" className={styles.label}>
                Address
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className={styles.textarea}
                placeholder="Enter complete address"
                rows="3"
              />
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <div className={styles.submitError}>
                {errors.submit}
              </div>
            )}

            {/* Form Actions */}
            <div className={styles.formActions}>
              <button
                type="button"
                onClick={handleCancel}
                className={styles.cancelButton}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={styles.submitButton}
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Property'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default NewPropertyPage;
