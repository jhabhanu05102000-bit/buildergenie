"use client";

import React, { useState, useEffect } from "react";
import styles from "../admin.module.css";

const AdminProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [managers, setManagers] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      const [projectsRes, managersRes, contractorsRes] = await Promise.all([
        fetch("/api/projects"),
        fetch("/api/users?userType=CONSULTANT"),
        fetch("/api/users?userType=CONTRACTOR")
      ]);

      const [projectsData, managersData, contractorsData] = await Promise.all([
        projectsRes.json(),
        managersRes.json(),
        contractorsRes.json()
      ]);

      setProjects(projectsData.projects || []);
      setManagers(managersData.users || []);
      setContractors(contractorsData.users || []);

    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to fetch data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssignManager = async (projectId, managerId) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/assign-manager`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ managerId })
      });

      if (response.ok) {
        fetchData(); // Refresh data
        setShowAssignModal(false);
        setSelectedProject(null);
        alert('Manager assigned successfully!');
      } else {
        alert('Failed to assign manager');
      }
    } catch (error) {
      console.error('Error assigning manager:', error);
      alert('Network error');
    }
  };

  const handleAssignContractor = async (projectId, contractorId) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/assign-contractor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractorId })
      });

      if (response.ok) {
        fetchData(); // Refresh data
        setShowAssignModal(false);
        setSelectedProject(null);
        alert('Contractor assigned successfully!');
      } else {
        alert('Failed to assign contractor');
      }
    } catch (error) {
      console.error('Error assigning contractor:', error);
      alert('Network error');
    }
  };

  const openAssignModal = (project) => {
    setSelectedProject(project);
    setShowAssignModal(true);
  };

  if (isLoading) {
    return <div className={styles.loading}>Loading projects...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.dashboardContainer}>
      <h1 className={styles.dashboardTitle}>Projects Management</h1>
      
      <div className={styles.projectsGrid}>
        {projects.map((project) => (
          <div key={project.id} className={styles.projectCard}>
            <div className={styles.projectHeader}>
              <h3>{project.title}</h3>
              <span className={`${styles.status} ${styles[project.status.toLowerCase().replace('_', '-')]}`}>
                {project.status.replace('_', ' ')}
              </span>
            </div>
            
            <div className={styles.projectDetails}>
              <div className={styles.detailRow}>
                <span className={styles.label}>Project #:</span>
                <span className={styles.value}>{project.projectNumber}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Property:</span>
                <span className={styles.value}>{project.estimate?.property?.name}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Amount:</span>
                <span className={styles.value}>₹{project.totalAmount?.toLocaleString()}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Manager:</span>
                <span className={styles.value}>
                  {project.consultant ? project.consultant.name : 'Not Assigned'}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Contractor:</span>
                <span className={styles.value}>
                  {project.contractor ? project.contractor.name : 'Not Assigned'}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Created:</span>
                <span className={styles.value}>
                  {new Date(project.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className={styles.projectActions}>
              <button 
                onClick={() => openAssignModal(project)} 
                className={styles.assignButton}
              >
                Assign Team
              </button>
              <button 
                onClick={() => window.open(`/chat/${project.id}`, '_blank')} 
                className={styles.chatButton}
              >
                💬 Chat
              </button>
            </div>
          </div>
        ))}
        
        {projects.length === 0 && (
          <div className={styles.emptyState}>
            <h3>No Projects Found</h3>
            <p>There are no projects in the system yet.</p>
          </div>
        )}
      </div>

      {/* Assignment Modal */}
      {showAssignModal && selectedProject && (
        <AssignmentModal
          project={selectedProject}
          managers={managers}
          contractors={contractors}
          onAssignManager={handleAssignManager}
          onAssignContractor={handleAssignContractor}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedProject(null);
          }}
        />
      )}
    </div>
  );
};

// Assignment Modal Component
const AssignmentModal = ({ project, managers, contractors, onAssignManager, onAssignContractor, onClose }) => {
  const [selectedManager, setSelectedManager] = useState(project.consultant?.id || '');
  const [selectedContractor, setSelectedContractor] = useState(project.contractor?.id || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (selectedManager && selectedManager !== project.consultant?.id) {
      onAssignManager(project.id, selectedManager);
    }
    
    if (selectedContractor && selectedContractor !== project.contractor?.id) {
      onAssignContractor(project.id, selectedContractor);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h3>Assign Team - {project.title}</h3>
          <button onClick={onClose} className={styles.closeButton}>×</button>
        </div>
        
        <form onSubmit={handleSubmit} className={styles.assignForm}>
          <div className={styles.formGroup}>
            <label>Assign Manager</label>
            <select
              value={selectedManager}
              onChange={(e) => setSelectedManager(e.target.value)}
              className={styles.selectInput}
            >
              <option value="">Select Manager</option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.name} ({manager.email || manager.phone})
                </option>
              ))}
            </select>
          </div>
          
          <div className={styles.formGroup}>
            <label>Assign Contractor</label>
            <select
              value={selectedContractor}
              onChange={(e) => setSelectedContractor(e.target.value)}
              className={styles.selectInput}
            >
              <option value="">Select Contractor</option>
              {contractors.map((contractor) => (
                <option key={contractor.id} value={contractor.id}>
                  {contractor.name} ({contractor.email || contractor.phone})
                </option>
              ))}
            </select>
          </div>
          
          <div className={styles.buttonRow}>
            <button type="button" onClick={onClose} className={styles.cancelButton}>
              Cancel
            </button>
            <button type="submit" className={styles.submitButton}>
              Assign Team
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProjectsPage;
