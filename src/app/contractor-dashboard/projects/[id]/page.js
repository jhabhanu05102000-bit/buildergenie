"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import styles from "./projectDetail.module.css";

const ContractorProjectDetailPage = () => {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id;
  
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState(null);

  // Check if user is logged in
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    
    try {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      fetchProject(userData.id);
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/login');
    }
  }, [router, projectId]);

  const fetchProject = async (contractorId) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/projects/contractor?contractorId=${contractorId}`);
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
    router.push('/contractor-dashboard');
  };

  const handleOpenChat = () => {
    router.push(`/chat/${projectId}`);
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loading}>Loading project...</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>{error || 'Project not found'}</div>
        <button onClick={handleBackToDashboard} className={styles.retryButton}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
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
        <button className={styles.chatButton} onClick={handleOpenChat}>
          💬 Chat
        </button>
      </div>

      {/* Project Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>💰</div>
          <div className={styles.statContent}>
            <h3>₹{project.totalAmount?.toLocaleString() || '0'}</h3>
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
          <div className={styles.statIcon}>🏠</div>
          <div className={styles.statContent}>
            <h3>{project.estimate?.property?.bhkCount || 'N/A'} BHK</h3>
            <p>Property Type</p>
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
          className={`${styles.tab} ${activeTab === 'property' ? styles.active : ''}`}
          onClick={() => setActiveTab('property')}
        >
          Property Info
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'estimate' ? styles.active : ''}`}
          onClick={() => setActiveTab('estimate')}
        >
          Estimate Details
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'team' ? styles.active : ''}`}
          onClick={() => setActiveTab('team')}
        >
          Team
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
              <h2>Financial Summary</h2>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <label>Total Amount:</label>
                  <span className={styles.highlight}>₹{project.totalAmount?.toLocaleString()}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Advance Amount:</label>
                  <span>₹{project.advanceAmount?.toLocaleString() || '0'}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Advance Paid:</label>
                  <span>{project.advancePaid ? '✅ Yes' : '❌ No'}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Final Quotation:</label>
                  <span>₹{project.finalQuotationAmount?.toLocaleString() || 'Not provided'}</span>
                </div>
              </div>
            </div>

            <div className={styles.section}>
              <h2>Site Visit Information</h2>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <label>Site Visit Done:</label>
                  <span>{project.siteVisitDone ? '✅ Yes' : '❌ No'}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Site Visit Date:</label>
                  <span>{project.siteVisitDate ? new Date(project.siteVisitDate).toLocaleDateString() : 'Not scheduled'}</span>
                </div>
                <div className={styles.infoItem}>
                  <label>Quotation Approved:</label>
                  <span>{project.quotationApproved ? '✅ Yes' : '❌ No'}</span>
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
        )}

        {activeTab === 'property' && (
          <div className={styles.propertyContent}>
            <h2>Property Information</h2>
            <div className={styles.section}>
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
                <div className={styles.infoItem}>
                  <label>Property Type:</label>
                  <span>{project.estimate?.property?.type || 'Not specified'}</span>
                </div>
              </div>
            </div>

            {project.estimate?.property?.rooms && project.estimate.property.rooms.length > 0 && (
              <div className={styles.section}>
                <h3>Rooms</h3>
                <div className={styles.roomsGrid}>
                  {project.estimate.property.rooms.map((room) => (
                    <div key={room.id} className={styles.roomCard}>
                      <h4>{room.name}</h4>
                      <p>{room.length} × {room.width} {room.unit}</p>
                      <span className={styles.roomType}>{room.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
                  <span className={styles.highlight}>₹{project.estimate?.totalAmount?.toLocaleString()}</span>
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
                {project.estimate?.categories?.map((estimateCategory) => (
                  <div key={estimateCategory.id} className={styles.categoryItem}>
                    <h4>{estimateCategory.category?.name || 'Category'}</h4>
                    <div className={styles.servicesList}>
                      {estimateCategory.services?.map((service) => (
                        <div key={service.id} className={styles.serviceItem}>
                          <div className={styles.serviceInfo}>
                            <strong>{service.subcategory?.name || service.product?.name || 'Product'}</strong>
                            {service.product?.name && service.product.name !== service.subcategory?.name && (
                              <span className={styles.modelName}> - {service.product.name}</span>
                            )}
                            <span className={styles.roomName}>{service.room?.name ? ` (${service.room.name})` : ''}</span>
                          </div>
                          <div className={styles.serviceDetails}>
                            <span>Qty: {service.quantity}</span>
                            <span>Unit: {service.unit || 'N/A'}</span>
                            <span className={styles.servicePrice}>₹{service.price?.toLocaleString() || '0'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {(!project.estimate?.categories || project.estimate.categories.length === 0) && (
                  <div className={styles.emptyState}>
                    <p>No services in this estimate</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'team' && (
          <div className={styles.teamContent}>
            <h2>Project Team</h2>
            <div className={styles.teamGrid}>
              <div className={styles.teamMember}>
                <div className={styles.teamIcon}>👤</div>
                <h4>Client</h4>
                <p className={styles.teamName}>{project.estimate?.user?.name || 'Not assigned'}</p>
                <p className={styles.teamContact}>{project.estimate?.user?.email}</p>
                <p className={styles.teamContact}>{project.estimate?.user?.phone}</p>
              </div>
              <div className={styles.teamMember}>
                <div className={styles.teamIcon}>👨‍💼</div>
                <h4>Admin</h4>
                <p className={styles.teamName}>{project.admin?.name || 'Not assigned'}</p>
                <p className={styles.teamContact}>{project.admin?.email}</p>
                <p className={styles.teamContact}>{project.admin?.phone}</p>
              </div>
              <div className={styles.teamMember}>
                <div className={styles.teamIcon}>👔</div>
                <h4>Consultant/Manager</h4>
                <p className={styles.teamName}>{project.consultant?.name || 'Not assigned'}</p>
                <p className={styles.teamContact}>{project.consultant?.email}</p>
                <p className={styles.teamContact}>{project.consultant?.phone}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractorProjectDetailPage;

