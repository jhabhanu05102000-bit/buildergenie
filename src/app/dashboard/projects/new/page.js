"use client";

import { useState, useEffect, useContext, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./newProject.module.css";
import Navbar from "@/components/shared/navbar/Navbar";
import { BuilderGenieContext } from "@/context/context";

// Force dynamic rendering to prevent build errors
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const NewProjectPageContent = () => {
  const { data } = useContext(BuilderGenieContext);
  const router = useRouter();
  const searchParams = useSearchParams();
  const estimateId = searchParams.get('estimateId');
  
  const [estimates, setEstimates] = useState([]);
  const [selectedEstimate, setSelectedEstimate] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    consultantId: '',
    contractorId: '',
    totalAmount: '',
    advanceAmount: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Check if user is logged in
  if (!data?.user?.id) {
    router.push('/login');
    return null;
  }

  useEffect(() => {
    fetchEstimates();
  }, []);

  const fetchEstimates = async () => {
    try {
      const response = await fetch(`/api/estimates?userId=${data.user.id}`);
      const data = await response.json();
      
      if (response.ok) {
        const availableEstimates = data.estimates.filter(e => !e.isConvertedToProject);
        setEstimates(availableEstimates);
        
        // If estimateId is provided, select it
        if (estimateId) {
          const estimate = availableEstimates.find(e => e.id === estimateId);
          if (estimate) {
            setSelectedEstimate(estimate);
            setFormData(prev => ({
              ...prev,
              title: `${estimate.property?.name || 'Property'} Project`,
              totalAmount: estimate.totalAmount?.toString() || ''
            }));
          }
        }
      }
    } catch (error) {
      console.error('Error fetching estimates:', error);
    }
  };

  const handleEstimateSelect = (estimate) => {
    setSelectedEstimate(estimate);
    setFormData(prev => ({
      ...prev,
      title: `${estimate.property?.name || 'Property'} Project`,
      totalAmount: estimate.totalAmount?.toString() || ''
    }));
  };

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

    if (!selectedEstimate) {
      newErrors.estimate = 'Please select an estimate';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Project title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Project description is required';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate)) {
      newErrors.endDate = 'End date must be after start date';
    }

    if (!formData.totalAmount || parseFloat(formData.totalAmount) <= 0) {
      newErrors.totalAmount = 'Valid total amount is required';
    }

    if (formData.advanceAmount && parseFloat(formData.advanceAmount) > parseFloat(formData.totalAmount)) {
      newErrors.advanceAmount = 'Advance amount cannot exceed total amount';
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
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          estimateId: selectedEstimate.id,
          userId: data.user.id,
          totalAmount: parseFloat(formData.totalAmount),
          advanceAmount: formData.advanceAmount ? parseFloat(formData.advanceAmount) : 0
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Redirect to projects list or show success message
        router.push('/dashboard/projects');
      } else {
        setErrors({ submit: result.error || 'Failed to create project' });
      }
    } catch (error) {
      console.error('Error creating project:', error);
      setErrors({ submit: 'An error occurred while creating the project' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Navbar />
      <div className={styles.content}>
        <div className={styles.header}>
          <h1>Create New Project</h1>
          <p>Convert an estimate into a project and start managing it</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formSection}>
            <h3>Select Estimate</h3>
            <div className={styles.estimateSelector}>
              {estimates.map((estimate) => (
                <div
                  key={estimate.id}
                  className={`${styles.estimateCard} ${
                    selectedEstimate?.id === estimate.id ? styles.selected : ''
                  }`}
                  onClick={() => handleEstimateSelect(estimate)}
                >
                  <div className={styles.estimateInfo}>
                    <h4>{estimate.property?.name || 'Property'}</h4>
                    <p>Total: ₹{estimate.totalAmount?.toLocaleString()}</p>
                    <p>Created: {new Date(estimate.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
            {errors.estimate && <span className={styles.error}>{errors.estimate}</span>}
          </div>

          <div className={styles.formSection}>
            <h3>Project Details</h3>
            
            <div className={styles.formGroup}>
              <label htmlFor="title">Project Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter project title"
                className={errors.title ? styles.errorInput : ''}
              />
              {errors.title && <span className={styles.error}>{errors.title}</span>}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the project scope and requirements"
                rows={4}
                className={errors.description ? styles.errorInput : ''}
              />
              {errors.description && <span className={styles.error}>{errors.description}</span>}
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="startDate">Start Date *</label>
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  className={errors.startDate ? styles.errorInput : ''}
                />
                {errors.startDate && <span className={styles.error}>{errors.startDate}</span>}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="endDate">End Date *</label>
                <input
                  type="date"
                  id="endDate"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  className={errors.endDate ? styles.errorInput : ''}
                />
                {errors.endDate && <span className={styles.error}>{errors.endDate}</span>}
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="totalAmount">Total Amount (₹) *</label>
                <input
                  type="number"
                  id="totalAmount"
                  name="totalAmount"
                  value={formData.totalAmount}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className={errors.totalAmount ? styles.errorInput : ''}
                />
                {errors.totalAmount && <span className={styles.error}>{errors.totalAmount}</span>}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="advanceAmount">Advance Amount (₹)</label>
                <input
                  type="number"
                  id="advanceAmount"
                  name="advanceAmount"
                  value={formData.advanceAmount}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className={errors.advanceAmount ? styles.errorInput : ''}
                />
                {errors.advanceAmount && <span className={styles.error}>{errors.advanceAmount}</span>}
              </div>
            </div>
          </div>

          {errors.submit && (
            <div className={styles.errorMessage}>
              {errors.submit}
            </div>
          )}

          <div className={styles.formActions}>
            <button
              type="button"
              onClick={() => router.back()}
              className={styles.cancelButton}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Creating Project...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Wrap the component in Suspense to handle useSearchParams
const NewProjectPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <NewProjectPageContent />
    </Suspense>
  );
};

export default NewProjectPage;
