"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./contractorDashboard.module.css";

const ContractorDashboard = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('estimates');
  const [selectedProject, setSelectedProject] = useState(null);
  const [showMeasurementForm, setShowMeasurementForm] = useState(false);

  // Check if user is logged in and is a contractor
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        if (userData.userType === 'CONTRACTOR') {
          setUser(userData);
        } else {
          router.push('/login');
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        router.push('/login');
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  // Fetch contractor's assigned projects and estimates
  useEffect(() => {
    if (user?.id) {
      fetchContractorData();
    }
  }, [user]);

  const fetchContractorData = async () => {
    try {
      setLoading(true);
      
      // Fetch projects
      const projectsResponse = await fetch(`/api/projects/contractor?contractorId=${user.id}`);
      const projectsData = await projectsResponse.json();
      
      // Fetch estimates
      const estimatesResponse = await fetch(`/api/estimates/contractor?contractorId=${user.id}`);
      const estimatesData = await estimatesResponse.json();
      
      if (projectsResponse.ok) {
        setProjects(projectsData.projects || []);
      }
      
      if (estimatesResponse.ok) {
        setEstimates(estimatesData.estimates || []);
      }
      
      if (!projectsResponse.ok && !estimatesResponse.ok) {
        setError('Failed to fetch data');
      }
    } catch (error) {
      console.error('Error fetching contractor data:', error);
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const fetchContractorProjects = fetchContractorData; // Alias for backward compatibility

  const handleUpdateMeasurements = (project) => {
    setSelectedProject(project);
    setShowMeasurementForm(true);
  };

  const handleSubmitMeasurements = async (measurements) => {
    try {
      // Determine if this is a project or estimate
      const isProject = selectedProject.projectNumber !== undefined;
      const apiUrl = isProject 
        ? `/api/projects/${selectedProject.id}/update-measurements`
        : `/api/estimates/${selectedProject.id}/update-measurements`;
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ measurements })
      });
      
      if (response.ok) {
        setShowMeasurementForm(false);
        setSelectedProject(null);
        fetchContractorData();
        alert('Measurements updated successfully!');
      } else {
        const errorData = await response.json();
        alert(`Failed to update measurements: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error updating measurements:', error);
      alert('Network error: ' + error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loading}>Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>{error}</div>
        <button onClick={fetchContractorProjects} className={styles.retryButton}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={styles.dashboardContainer}>
      {/* Mobile Header */}
      <div className={styles.mobileHeader}>
        <div className={styles.headerContent}>
          <h1>Contractor Dashboard</h1>
          <p>Welcome, {user?.name || 'Contractor'}</p>
        </div>
        <button onClick={handleLogout} className={styles.logoutButton}>
          Logout
        </button>
      </div>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>📋</div>
          <div className={styles.statContent}>
            <h3>{estimates.length}</h3>
            <p>Assigned Estimates</p>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>🚀</div>
          <div className={styles.statContent}>
            <h3>{projects.length}</h3>
            <p>Active Projects</p>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>📏</div>
          <div className={styles.statContent}>
            <h3>{projects.filter(p => p.siteVisitDone).length}</h3>
            <p>Site Visits Done</p>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>⏳</div>
          <div className={styles.statContent}>
            <h3>{projects.filter(p => !p.siteVisitDone).length}</h3>
            <p>Pending Visits</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabContainer}>
        <button 
          className={`${styles.tab} ${activeTab === 'estimates' ? styles.active : ''}`}
          onClick={() => setActiveTab('estimates')}
        >
          Estimates ({estimates.length})
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'projects' ? styles.active : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          Projects ({projects.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className={styles.contentSection}>
        {activeTab === 'estimates' && (
          <div className={styles.estimatesSection}>
            <h2>Assigned Estimates</h2>
            <div className={styles.estimatesList}>
              {estimates.map((estimate) => (
                <div key={estimate.id} className={styles.estimateCard}>
                  <div className={styles.estimateHeader}>
                    <h3>Estimate #{estimate.estimateNumber}</h3>
                    <span className={`${styles.status} ${styles[estimate.status?.toLowerCase().replace('_', '-')]}`}>
                      {estimate.status?.replace('_', ' ') || 'DRAFT'}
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
                      <span className={styles.label}>Address:</span>
                      <span className={styles.value}>{estimate.property?.address || 'N/A'}</span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.label}>Area:</span>
                      <span className={styles.value}>{estimate.property?.totalArea} {estimate.property?.areaUnit}</span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.label}>Total Amount:</span>
                      <span className={styles.value}>₹{estimate.totalAmount?.toLocaleString()}</span>
                    </div>
                    {estimate.project && (
                      <div className={styles.detailRow}>
                        <span className={styles.label}>Project Status:</span>
                        <span className={styles.value} style={{color: '#10b981', fontWeight: 600}}>
                          Converted to Project
                        </span>
                      </div>
                    )}
                  </div>

                  <div className={styles.estimateActions}>
                    <button 
                      onClick={() => router.push(`/contractor-dashboard/estimates/${estimate.id}`)} 
                      className={styles.measureButton}
                    >
                      📏 Edit Estimate
                    </button>
                    {estimate.project ? (
                      <button 
                        onClick={() => router.push(`/contractor-dashboard/projects/${estimate.project.id}`)} 
                        className={styles.projectButton}
                      >
                        View Project
                      </button>
                    ) : null}
                    <button 
                      onClick={() => router.push(`/chat/${estimate.project?.id || estimate.id}`)} 
                      className={styles.chatButton}
                    >
                      💬 Chat
                    </button>
                  </div>
                </div>
              ))}
              
              {estimates.length === 0 && (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon}>📋</div>
                  <h3>No Estimates Assigned</h3>
                  <p>You don't have any estimates assigned to you yet.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className={styles.projectsSection}>
            <h2>Assigned Projects</h2>
        <div className={styles.projectsList}>
          {projects.map((project) => (
            <div key={project.id} className={styles.projectCard}>
              <div className={styles.projectHeader}>
                <h3>{project.title}</h3>
                <span className={`${styles.status} ${project.siteVisitDone ? styles.completed : styles.pending}`}>
                  {project.siteVisitDone ? 'Visit Done' : 'Visit Pending'}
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
                  <span className={styles.value}>{project.consultant?.name || 'Not Assigned'}</span>
                </div>
                {project.siteVisitDate && (
                  <div className={styles.detailRow}>
                    <span className={styles.label}>Visit Date:</span>
                    <span className={styles.value}>
                      {new Date(project.siteVisitDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              <div className={styles.projectActions}>
                <button 
                  onClick={() => router.push(`/contractor-dashboard/projects/${project.id}`)} 
                  className={styles.viewButton}
                >
                  View Details
                </button>
                {!project.siteVisitDone && (
                  <button 
                    onClick={() => handleUpdateMeasurements(project)} 
                    className={styles.measureButton}
                  >
                    📏 Update Measurements
                  </button>
                )}
                <button 
                  onClick={() => router.push(`/chat/${project.id}`)} 
                  className={styles.chatButton}
                >
                  💬 Chat
                </button>
              </div>
            </div>
          ))}
          
          {projects.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>👷</div>
              <h3>No Projects Assigned</h3>
              <p>You don't have any projects assigned to you yet.</p>
            </div>
          )}
        </div>
          </div>
        )}
      </div>

      {/* Measurement Form Modal */}
      {showMeasurementForm && selectedProject && (
        <MeasurementFormModal
          project={selectedProject}
          onSubmit={handleSubmitMeasurements}
          onClose={() => {
            setShowMeasurementForm(false);
            setSelectedProject(null);
          }}
        />
      )}
    </div>
  );
};

// Measurement Form Modal Component
const MeasurementFormModal = ({ project, onSubmit, onClose }) => {
  const [measurements, setMeasurements] = useState({});
  const [notes, setNotes] = useState('');

  // Determine if this is a project or estimate
  const isProject = project.projectNumber !== undefined;
  const title = isProject 
    ? project.title 
    : `Estimate ${project.estimateNumber} - ${project.property?.name || 'Property'}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      measurements,
      notes,
      siteVisitDone: true,
      siteVisitDate: new Date().toISOString()
    });
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h3>Update Measurements - {title}</h3>
          <button onClick={onClose} className={styles.closeButton}>×</button>
        </div>
        
        <form onSubmit={handleSubmit} className={styles.measurementForm}>
          <div className={styles.formGroup}>
            <label>Site Visit Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter site visit observations and notes..."
              rows={4}
            />
          </div>
          
          <div className={styles.formGroup}>
            <label>Final Quotation Amount</label>
            <input
              type="number"
              value={measurements.finalAmount || ''}
              onChange={(e) => setMeasurements({...measurements, finalAmount: e.target.value})}
              placeholder="Enter final quotation amount"
            />
          </div>
          
          <div className={styles.buttonRow}>
            <button type="button" onClick={onClose} className={styles.cancelButton}>
              Cancel
            </button>
            <button type="submit" className={styles.submitButton}>
              Submit Measurements
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContractorDashboard;
