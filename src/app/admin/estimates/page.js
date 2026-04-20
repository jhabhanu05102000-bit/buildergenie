"use client";

import React, { useState, useEffect } from "react";
import styles from "../admin.module.css";

const AdminEstimatesPage = () => {
  const [estimates, setEstimates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  
  // Manager assignment state
  const [managers, setManagers] = useState([]);
  const [managersLoading, setManagersLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedEstimate, setSelectedEstimate] = useState(null);
  const [selectedManager, setSelectedManager] = useState('');

  useEffect(() => {
    fetchEstimates();
    fetchManagers();
  }, []);

  const fetchManagers = async () => {
    try {
      setManagersLoading(true);
      console.log('Fetching managers...');
      const response = await fetch("/api/users");
      const data = await response.json();
      console.log('Users API response:', data);
      
      if (response.ok) {
        // Filter only managers (CONSULTANT user type)
        const managerUsers = data.users.filter(user => user.userType === 'CONSULTANT');
        console.log('Filtered managers:', managerUsers);
        setManagers(managerUsers);
      } else {
        console.error('Failed to fetch users:', data);
      }
    } catch (error) {
      console.error("Error fetching managers:", error);
    } finally {
      setManagersLoading(false);
    }
  };

  const fetchEstimates = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/estimates?adminAccess=true");
      const data = await response.json();
      
      if (response.ok) {
        setEstimates(data.estimates || []);
      } else {
        setError(data.error || "Failed to fetch estimates");
      }
    } catch (error) {
      console.error("Error fetching estimates:", error);
      setError("Network error: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConvertToProject = async (estimateId) => {
    try {
      const response = await fetch(`/api/estimates/${estimateId}/convert-to-project`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        fetchEstimates(); // Refresh data
        alert('Estimate converted to project successfully!');
      } else {
        alert('Failed to convert estimate to project');
      }
    } catch (error) {
      console.error('Error converting estimate:', error);
      alert('Network error');
    }
  };

  const openAssignModal = (estimate) => {
    console.log('Opening assign modal for estimate:', estimate);
    console.log('Available managers:', managers);
    setSelectedEstimate(estimate);
    setSelectedManager('');
    setShowAssignModal(true);
  };

  const handleAssignManager = async () => {
    if (!selectedEstimate || !selectedManager) {
      alert('Please select a manager');
      return;
    }

    try {
      const response = await fetch(`/api/estimates/${selectedEstimate.id}/assign-manager`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ managerId: selectedManager })
      });

      if (response.ok) {
        fetchEstimates(); // Refresh data
        setShowAssignModal(false);
        setSelectedEstimate(null);
        setSelectedManager('');
        alert('Manager assigned successfully!');
      } else {
        const errorData = await response.json();
        console.error('Assignment error response:', errorData);
        alert(`Failed to assign manager: ${errorData.details || errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error assigning manager:', error);
      alert('Network error: ' + error.message);
    }
  };

  const closeAssignModal = () => {
    setShowAssignModal(false);
    setSelectedEstimate(null);
    setSelectedManager('');
  };

  const filteredEstimates = estimates.filter(estimate => {
    switch (filter) {
      case 'draft':
        return estimate.status === 'DRAFT';
      case 'submitted':
        return estimate.status === 'SUBMITTED';
      case 'approved':
        return estimate.status === 'APPROVED';
      case 'rejected':
        return estimate.status === 'REJECTED';
      case 'converted':
        return estimate.isConvertedToProject;
      default:
        return true;
    }
  });

  if (isLoading) {
    return <div className={styles.loading}>Loading estimates...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.dashboardContainer}>
      <h1 className={styles.dashboardTitle}>Estimates Management</h1>
      
      {/* Filter Tabs */}
      <div className={styles.filterTabs}>
        <button 
          className={`${styles.filterTab} ${filter === 'all' ? styles.active : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({estimates.length})
        </button>
        <button 
          className={`${styles.filterTab} ${filter === 'draft' ? styles.active : ''}`}
          onClick={() => setFilter('draft')}
        >
          Draft ({estimates.filter(e => e.status === 'DRAFT').length})
        </button>
        <button 
          className={`${styles.filterTab} ${filter === 'submitted' ? styles.active : ''}`}
          onClick={() => setFilter('submitted')}
        >
          Submitted ({estimates.filter(e => e.status === 'SUBMITTED').length})
        </button>
        <button 
          className={`${styles.filterTab} ${filter === 'approved' ? styles.active : ''}`}
          onClick={() => setFilter('approved')}
        >
          Approved ({estimates.filter(e => e.status === 'APPROVED').length})
        </button>
        <button 
          className={`${styles.filterTab} ${filter === 'converted' ? styles.active : ''}`}
          onClick={() => setFilter('converted')}
        >
          Converted ({estimates.filter(e => e.isConvertedToProject).length})
        </button>
      </div>
      
      <div className={styles.estimatesGrid}>
        {filteredEstimates.map((estimate) => (
          <div key={estimate.id} className={styles.estimateCard}>
            <div className={styles.estimateHeader}>
              <h3>{estimate.estimateNumber}</h3>
              <span className={`${styles.status} ${styles[estimate.status.toLowerCase()]}`}>
                {estimate.status}
              </span>
            </div>
            
            <div className={styles.estimateDetails}>
              <div className={styles.detailRow}>
                <span className={styles.label}>Client:</span>
                <span className={styles.value}>{estimate.user?.name}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Property:</span>
                <span className={styles.value}>{estimate.property?.name}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Amount:</span>
                <span className={styles.value}>₹{estimate.totalAmount?.toLocaleString()}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Created:</span>
                <span className={styles.value}>
                  {new Date(estimate.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Status:</span>
                <span className={styles.value}>
                  {estimate.isConvertedToProject ? 'Converted to Project' : 'Active'}
                </span>
              </div>
              {/* Manager assignment will be shown once database is updated */}
            </div>

            <div className={styles.estimateActions}>
              <button 
                onClick={() => window.open(`/dashboard/estimates/${estimate.id}`, '_blank')} 
                className={styles.viewButton}
              >
                View Details
              </button>
              <button 
                onClick={() => openAssignModal(estimate)} 
                className={styles.assignButton}
              >
                Assign Manager
              </button>
              {!estimate.isConvertedToProject && estimate.status === 'APPROVED' && (
                <button 
                  onClick={() => handleConvertToProject(estimate.id)} 
                  className={styles.convertButton}
                >
                  Convert to Project
                </button>
              )}
              <button 
                onClick={() => window.open(`/chat/${estimate.id}`, '_blank')} 
                className={styles.chatButton}
              >
                💬 Chat
              </button>
            </div>
          </div>
        ))}
        
        {filteredEstimates.length === 0 && (
          <div className={styles.emptyState}>
            <h3>No Estimates Found</h3>
            <p>There are no estimates matching the current filter.</p>
          </div>
        )}
      </div>

      {/* Manager Assignment Modal */}
      {showAssignModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>Assign Manager</h2>
              <button className={styles.closeButton} onClick={() => setShowAssignModal(false)}>
                ×
              </button>
            </div>
            
            <div className={styles.assignForm}>
              <div className={styles.formGroup}>
                <label>Estimate:</label>
                <p>{selectedEstimate?.estimateNumber} - {selectedEstimate?.user?.name}</p>
              </div>
              
              <div className={styles.formGroup}>
                <label>Select Manager:</label>
                <select
                  value={selectedManager}
                  onChange={(e) => setSelectedManager(e.target.value)}
                  className={styles.selectInput}
                  disabled={managersLoading}
                >
                  <option value="">
                    {managersLoading ? 'Loading managers...' : 'Choose a manager...'}
                  </option>
                  {managers.length > 0 ? (
                    managers.map((manager) => (
                      <option key={manager.id} value={manager.id}>
                        {manager.name} ({manager.email || manager.phone})
                      </option>
                    ))
                  ) : !managersLoading ? (
                    <option value="" disabled>No managers available</option>
                  ) : null}
                </select>
                {!managersLoading && managers.length === 0 && (
                  <p style={{color: 'red', fontSize: '12px', marginTop: '5px'}}>
                    No managers found. Please add managers from the Users page first.
                  </p>
                )}
              </div>
              
              <div className={styles.buttonRow}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setShowAssignModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={styles.submitButton}
                  onClick={handleAssignManager}
                >
                  Assign Manager
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEstimatesPage;
