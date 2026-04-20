"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./managerDashboard.module.css";

const ManagerDashboard = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [estimates, setEstimates] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('estimates'); // Default to estimates tab
  
  // Contractor assignment modal state
  const [showContractorModal, setShowContractorModal] = useState(false);
  const [selectedEstimate, setSelectedEstimate] = useState(null);
  const [selectedContractor, setSelectedContractor] = useState('');

  // Check if user is logged in and is a manager
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        if (userData.userType === 'CONSULTANT') {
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

  // Fetch manager's assigned projects and estimates
  useEffect(() => {
    if (user?.id) {
      fetchManagerData();
      fetchContractors();
    }
  }, [user]);

  const fetchManagerData = async () => {
    try {
      setLoading(true);
      
      // Fetch projects
      const projectsResponse = await fetch(`/api/projects/manager?managerId=${user.id}`);
      const projectsData = await projectsResponse.json();
      
      // Fetch estimates
      const estimatesResponse = await fetch(`/api/estimates/manager?managerId=${user.id}`);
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
      console.error('Error fetching manager data:', error);
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const fetchManagerProjects = fetchManagerData; // Alias for backward compatibility

  const fetchContractors = async () => {
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      if (response.ok) {
        const contractorUsers = data.users.filter(u => u.userType === 'CONTRACTOR');
        setContractors(contractorUsers);
      }
    } catch (error) {
      console.error('Error fetching contractors:', error);
    }
  };

  const handleAssignContractor = async (estimate) => {
    setSelectedEstimate(estimate);
    setSelectedContractor(estimate.project?.contractor?.id || '');
    setShowContractorModal(true);
  };

  const submitContractorAssignment = async () => {
    if (!selectedEstimate || !selectedContractor) {
      alert('Please select a contractor');
      return;
    }

    try {
      const response = await fetch(`/api/estimates/${selectedEstimate.id}/assign-contractor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractorId: selectedContractor })
      });

      if (response.ok) {
        fetchManagerData();
        setShowContractorModal(false);
        setSelectedEstimate(null);
        setSelectedContractor('');
        alert('Contractor assigned successfully!');
      } else {
        const errorData = await response.json();
        alert(`Failed to assign contractor: ${errorData.details || errorData.error}`);
      }
    } catch (error) {
      console.error('Error assigning contractor:', error);
      alert('Network error: ' + error.message);
    }
  };

  const handleViewProject = (projectId) => {
    router.push(`/manager-dashboard/projects/${projectId}`);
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
        <button onClick={fetchManagerProjects} className={styles.retryButton}>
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
          <h1>Manager Dashboard</h1>
          <p>Welcome, {user?.name || 'Manager'}</p>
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
          <div className={styles.statIcon}>🚧</div>
          <div className={styles.statContent}>
            <h3>{projects.filter(p => p.status === 'IN_PROGRESS').length}</h3>
            <p>In Progress</p>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>✅</div>
          <div className={styles.statContent}>
            <h3>{projects.filter(p => p.status === 'COMPLETED').length}</h3>
            <p>Completed</p>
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
                    {estimate.project?.contractor && (
                      <div className={styles.detailRow}>
                        <span className={styles.label}>Contractor:</span>
                        <span className={styles.value}>{estimate.project.contractor.name}</span>
                      </div>
                    )}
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
                      onClick={() => router.push(`/dashboard/estimates/${estimate.id}`)} 
                      className={styles.viewButton}
                    >
                      View Details
                    </button>
                    <button 
                      onClick={() => handleAssignContractor(estimate)} 
                      className={styles.assignButton}
                    >
                      {estimate.project?.contractor ? '👷 Reassign Contractor' : '👷 Assign Contractor'}
                    </button>
                    {estimate.project ? (
                      <button 
                        onClick={() => router.push(`/manager-dashboard/projects/${estimate.project.id}`)} 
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
                    <span className={`${styles.status} ${styles[project.status?.toLowerCase().replace('_', '-')]}`}>
                      {project.status?.replace('_', ' ')}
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
                      <span className={styles.label}>Contractor:</span>
                      <span className={styles.value}>
                        {project.contractor ? project.contractor.name : 'Not Assigned'}
                      </span>
                    </div>
                  </div>

                  <div className={styles.projectActions}>
                    <button 
                      onClick={() => handleViewProject(project.id)} 
                      className={styles.viewButton}
                    >
                      View Details
                    </button>
                    {!project.contractor && (
                      <button 
                        onClick={() => handleAssignContractor(project.id, 'contractor-id')} 
                        className={styles.assignButton}
                      >
                        Assign Contractor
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
                  <div className={styles.emptyIcon}>📋</div>
                  <h3>No Projects Assigned</h3>
                  <p>You don't have any projects assigned to you yet.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Contractor Assignment Modal */}
      {showContractorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Assign Contractor</h3>
              <button 
                onClick={() => setShowContractorModal(false)} 
                className={styles.closeButton}
              >
                ×
              </button>
            </div>
            
            <div className={styles.assignForm}>
              <div className={styles.formGroup}>
                <label>Select Contractor</label>
                <select
                  value={selectedContractor}
                  onChange={(e) => setSelectedContractor(e.target.value)}
                  className={styles.selectInput}
                >
                  <option value="">Choose a contractor...</option>
                  {contractors.map((contractor) => (
                    <option key={contractor.id} value={contractor.id}>
                      {contractor.name} ({contractor.email || contractor.phone})
                    </option>
                  ))}
                </select>
                {contractors.length === 0 && (
                  <p style={{color: 'red', fontSize: '12px', marginTop: '5px'}}>
                    No contractors available. Please add contractors from admin panel.
                  </p>
                )}
              </div>

              <div className={styles.buttonRow}>
                <button 
                  onClick={() => setShowContractorModal(false)} 
                  className={styles.cancelButton}
                >
                  Cancel
                </button>
                <button 
                  onClick={submitContractorAssignment} 
                  className={styles.submitButton}
                  disabled={!selectedContractor}
                >
                  Assign Contractor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerDashboard;
