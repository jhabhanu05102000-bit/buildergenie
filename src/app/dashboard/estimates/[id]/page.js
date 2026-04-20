"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Navbar from "@/components/shared/navbar/Navbar";
import styles from "./page.module.css";

// Force dynamic rendering to prevent build errors
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const EstimateDetailPage = () => {
  const router = useRouter();
  const params = useParams();
  const estimateId = params.id;
  
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
        router.push('/login');
        return;
      }
    } else {
      router.push('/login');
      return;
    }

    // Fetch estimate data
    if (estimateId) {
      fetchEstimateData();
    }
  }, [estimateId, router]);

  const fetchEstimateData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/estimates/${estimateId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch estimate');
      }
      
      const data = await response.json();
      setEstimate(data.estimate);
    } catch (error) {
      console.error('Error fetching estimate:', error);
      setError('Failed to load estimate data');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToDashboard = () => {
    router.push('/dashboard');
  };

  const handleConvertToProject = async () => {
    try {
      const response = await fetch(`/api/estimates/${estimateId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isConvertedToProject: true
        }),
      });

      if (response.ok) {
        alert('Estimate converted to project successfully!');
        // Refresh estimate data
        fetchEstimateData();
      } else {
        alert('Failed to convert estimate to project');
      }
    } catch (error) {
      console.error('Error converting estimate:', error);
      alert('Error converting estimate to project');
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={styles.container}>
          <div className={styles.loading}>Loading estimate...</div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className={styles.container}>
          <div className={styles.error}>
            <h2>Error</h2>
            <p>{error}</p>
            <button onClick={handleBackToDashboard} className={styles.backButton}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </>
    );
  }

  if (!estimate) {
    return (
      <>
        <Navbar />
        <div className={styles.container}>
          <div className={styles.error}>
            <h2>Estimate Not Found</h2>
            <p>The estimate you're looking for doesn't exist.</p>
            <button onClick={handleBackToDashboard} className={styles.backButton}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.header}>
          <button onClick={handleBackToDashboard} className={styles.backButton}>
            ← Back to Dashboard
          </button>
          <h1>Estimate Details</h1>
        </div>

        <div className={styles.estimateInfo}>
          <div className={styles.estimateHeader}>
            <div className={styles.estimateNumber}>
              <h2>{estimate.estimateNumber}</h2>
              <span className={`${styles.status} ${styles[estimate.status.toLowerCase()]}`}>
                {estimate.status}
              </span>
            </div>
            <div className={styles.estimateActions}>
              {!estimate.isConvertedToProject && (
                <button 
                  onClick={handleConvertToProject}
                  className={styles.convertButton}
                >
                  Convert to Project
                </button>
              )}
              {estimate.isConvertedToProject && (
                <span className={styles.convertedBadge}>
                  ✓ Converted to Project
                </span>
              )}
            </div>
          </div>

          <div className={styles.estimateDetails}>
            <div className={styles.detailRow}>
              <span className={styles.label}>Property:</span>
              <span className={styles.value}>{estimate.property?.name || 'N/A'}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.label}>Total Amount:</span>
              <span className={styles.value}>₹{estimate.totalAmount}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.label}>Currency:</span>
              <span className={styles.value}>{estimate.currency}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.label}>Valid Until:</span>
              <span className={styles.value}>
                {estimate.validUntil ? new Date(estimate.validUntil).toLocaleDateString() : 'Not specified'}
              </span>
            </div>
            {estimate.notes && (
              <div className={styles.detailRow}>
                <span className={styles.label}>Notes:</span>
                <span className={styles.value}>{estimate.notes}</span>
              </div>
            )}
          </div>

          {estimate.categories && estimate.categories.length > 0 && (
            <div className={styles.categoriesSection}>
              <h3>Categories & Services</h3>
              {estimate.categories.map((category) => (
                <div key={category.id} className={styles.category}>
                  <h4>{category.categoryName}</h4>
                  {category.services && category.services.length > 0 && (
                    <div className={styles.services}>
                      {category.services.map((service) => (
                        <div key={service.id} className={styles.service}>
                          <div className={styles.serviceInfo}>
                            <h5>{service.productName}</h5>
                            <p>{service.productDescription}</p>
                            <div className={styles.serviceDetails}>
                              <span>Quantity: {service.quantity}</span>
                              <span>Unit Price: ₹{service.unitPrice}</span>
                              <span>Total: ₹{service.totalPrice}</span>
                            </div>
                          </div>
                          {service.productImageUrl && (
                            <img 
                              src={service.productImageUrl} 
                              alt={service.productName}
                              className={styles.serviceImage}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className={styles.estimateFooter}>
            <div className={styles.createdInfo}>
              <p>Created: {new Date(estimate.createdAt).toLocaleDateString()}</p>
              <p>Last Updated: {new Date(estimate.updatedAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EstimateDetailPage;
