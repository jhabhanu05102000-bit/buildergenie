"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter, useParams } from "next/navigation";
import styles from "./projectDetail.module.css";
import Navbar from "@/components/shared/navbar/Navbar";
import { BuilderGenieContext } from "@/context/context";

const ProjectDetailPage = () => {
  const { data } = useContext(BuilderGenieContext);
  const router = useRouter();
  const params = useParams();
  const projectId = params.id;
  
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Check if user is logged in
  useEffect(() => {
    if (!data?.user?.id) {
      router.push('/login');
      return;
    }
    
    fetchProject();
  }, [data?.user?.id, router, projectId]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/projects?userId=${data.user.id}&userType=${data.user.userType || 'CUSTOMER'}`);
      const result = await response.json();
      
      if (response.ok) {
        const foundProject = result.projects.find(p => p.id === projectId);
        if (foundProject) {
          setProject(foundProject);
        } else {
          setError('Project not found');
        }
      } else {
        setError('Failed to fetch project');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToDashboard = () => {
    router.push('/dashboard');
  };

  const handleConvertToProject = () => {
    router.push(`/dashboard/projects/new?estimateId=${project.estimate.id}`);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={styles.loadingContainer}>
          <div className={styles.loading}>Loading project...</div>
        </div>
      </>
    );
  }

  if (error || !project) {
    return (
      <>
        <Navbar />
        <div className={styles.errorContainer}>
          <div className={styles.error}>{error || 'Project not found'}</div>
          <button onClick={handleBackToDashboard} className={styles.retryButton}>
            Back to Dashboard
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <button className={styles.backButton} onClick={handleBackToDashboard}>
            ← Back to Dashboard
          </button>
          <div className={styles.headerContent}>
            <h1>{project.title}</h1>
            <p className={styles.projectNumber}>{project.projectNumber}</p>
            <div className={styles.statusBadge}>
              {project.status.replace('_', ' ')}
            </div>
          </div>
        </div>

        {/* Project Stats */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>💰</div>
            <div className={styles.statContent}>
              <h3>₹{project.totalAmount?.toLocaleString()}</h3>
              <p>Total Amount</p>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>📅</div>
            <div className={styles.statContent}>
              <h3>{project.startDate ? new Date(project.startDate).toLocaleDateString() : 'Not set'}</h3>
              <p>Start Date</p>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🎯</div>
            <div className={styles.statContent}>
              <h3>{project.endDate ? new Date(project.endDate).toLocaleDateString() : 'Not set'}</h3>
              <p>End Date</p>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>👷</div>
            <div className={styles.statContent}>
              <h3>{project.contractor?.name || 'Not assigned'}</h3>
              <p>Contractor</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className={styles.tabContainer}>
          <button 
            className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'milestones' ? styles.active : ''}`}
            onClick={() => setActiveTab('milestones')}
          >
            Milestones
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'details' ? styles.active : ''}`}
            onClick={() => setActiveTab('details')}
          >
            Project Details
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'estimate' ? styles.active : ''}`}
            onClick={() => setActiveTab('estimate')}
          >
            Estimate Details
          </button>
        </div>

        {/* Tab Content */}
        <div className={styles.tabContent}>
          {activeTab === 'overview' && (
            <div className={styles.overviewContent}>
              <div className={styles.section}>
                <h2>Project Information</h2>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <label>Project Title:</label>
                    <span>{project.title}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>Description:</label>
                    <span>{project.description || 'No description provided'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>Status:</label>
                    <span className={styles.statusText}>{project.status.replace('_', ' ')}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>Created:</label>
                    <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h2>Property Information</h2>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <label>Property Name:</label>
                    <span>{project.estimate?.property?.name}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>Address:</label>
                    <span>{project.estimate?.property?.address || 'No address provided'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>Total Area:</label>
                    <span>{project.estimate?.property?.totalArea} {project.estimate?.property?.areaUnit}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>BHK Count:</label>
                    <span>{project.estimate?.property?.bhkCount}</span>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h2>Team</h2>
                <div className={styles.teamGrid}>
                  <div className={styles.teamMember}>
                    <h4>Admin</h4>
                    <p>{project.admin?.name || 'Not assigned'}</p>
                    <p>{project.admin?.email}</p>
                  </div>
                  <div className={styles.teamMember}>
                    <h4>Consultant</h4>
                    <p>{project.consultant?.name || 'Not assigned'}</p>
                    <p>{project.consultant?.email}</p>
                  </div>
                  <div className={styles.teamMember}>
                    <h4>Contractor</h4>
                    <p>{project.contractor?.name || 'Not assigned'}</p>
                    <p>{project.contractor?.email}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'milestones' && (
            <div className={styles.milestonesContent}>
              <h2>Project Milestones</h2>
              <div className={styles.milestonesList}>
                {project.milestones?.map((milestone, index) => (
                  <div key={milestone.id} className={styles.milestoneItem}>
                    <div className={styles.milestoneHeader}>
                      <div className={styles.milestoneNumber}>{index + 1}</div>
                      <div className={styles.milestoneInfo}>
                        <h3>{milestone.title}</h3>
                        <p>{milestone.description}</p>
                      </div>
                      <div className={styles.milestoneStatus}>
                        <span className={`${styles.status} ${styles[milestone.status.toLowerCase()]}`}>
                          {milestone.status}
                        </span>
                      </div>
                    </div>
                    <div className={styles.milestoneDetails}>
                      <div className={styles.milestoneDetail}>
                        <label>Due Date:</label>
                        <span>{new Date(milestone.dueDate).toLocaleDateString()}</span>
                      </div>
                      <div className={styles.milestoneDetail}>
                        <label>Amount:</label>
                        <span>₹{milestone.amount?.toLocaleString() || '0'}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {(!project.milestones || project.milestones.length === 0) && (
                  <div className={styles.emptyState}>
                    <p>No milestones defined for this project</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'details' && (
            <div className={styles.detailsContent}>
              <h2>Project Details</h2>
              <div className={styles.detailsGrid}>
                <div className={styles.detailSection}>
                  <h3>Financial Information</h3>
                  <div className={styles.infoGrid}>
                    <div className={styles.infoItem}>
                      <label>Total Amount:</label>
                      <span>₹{project.totalAmount?.toLocaleString()}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <label>Advance Amount:</label>
                      <span>₹{project.advanceAmount?.toLocaleString() || '0'}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <label>Advance Paid:</label>
                      <span>{project.advancePaid ? 'Yes' : 'No'}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <label>Payment Method:</label>
                      <span>{project.advancePaymentMethod || 'Not specified'}</span>
                    </div>
                  </div>
                </div>

                <div className={styles.detailSection}>
                  <h3>Site Visit Information</h3>
                  <div className={styles.infoGrid}>
                    <div className={styles.infoItem}>
                      <label>Site Visit Done:</label>
                      <span>{project.siteVisitDone ? 'Yes' : 'No'}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <label>Site Visit Date:</label>
                      <span>{project.siteVisitDate ? new Date(project.siteVisitDate).toLocaleDateString() : 'Not scheduled'}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <label>Final Quotation Amount:</label>
                      <span>₹{project.finalQuotationAmount?.toLocaleString() || 'Not provided'}</span>
                    </div>
                    <div className={styles.infoItem}>
                      <label>Quotation Approved:</label>
                      <span>{project.quotationApproved ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                  {project.siteVisitNotes && (
                    <div className={styles.notesSection}>
                      <label>Site Visit Notes:</label>
                      <p>{project.siteVisitNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'estimate' && (
            <div className={styles.estimateContent}>
              <h2>Estimate Details</h2>
              <div className={styles.estimateInfo}>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <label>Estimate Number:</label>
                    <span>{project.estimate?.estimateNumber}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>Total Amount:</label>
                    <span>₹{project.estimate?.totalAmount?.toLocaleString()}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>Currency:</label>
                    <span>{project.estimate?.currency}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <label>Valid Until:</label>
                    <span>{project.estimate?.validUntil ? new Date(project.estimate.validUntil).toLocaleDateString() : 'Not specified'}</span>
                  </div>
                </div>

                {project.estimate?.notes && (
                  <div className={styles.notesSection}>
                    <label>Notes:</label>
                    <p>{project.estimate.notes}</p>
                  </div>
                )}

                <div className={styles.categoriesSection}>
                  <h3>Service Categories</h3>
                  {project.estimate?.categories?.map((category, index) => (
                    <div key={index} className={styles.categoryItem}>
                      <h4>{category.categoryName}</h4>
                      <div className={styles.servicesList}>
                        {category.services?.map((service, serviceIndex) => (
                          <div key={serviceIndex} className={styles.serviceItem}>
                            <div className={styles.serviceInfo}>
                              <strong>{service.productName}</strong>
                              <span>{service.subcategoryName}</span>
                            </div>
                            <div className={styles.serviceDetails}>
                              <span>Qty: {service.quantity}</span>
                              <span>₹{service.totalPrice?.toLocaleString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProjectDetailPage;
