"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";
import styles from "./dashboard.module.css";
import Navbar from "@/components/shared/navbar/Navbar";
import { BuilderGenieContext } from "@/context/context";

// Force dynamic rendering to prevent build errors
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const DashboardPage = () => {
  const { data } = useContext(BuilderGenieContext);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [properties, setProperties] = useState([]);
  const [estimates, setEstimates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    otp: ""
  });
  const [passwordOtpSent, setPasswordOtpSent] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState({ loading: false, error: null, success: null });

  // Check if user is logged in from localStorage and redirect based on role
  useEffect(() => {
    console.log('Dashboard: Checking authentication...');
    const storedUser = localStorage.getItem('user');
    console.log('Dashboard: localStorage user data:', storedUser);
    
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        console.log('Dashboard: User loaded from localStorage:', userData);
        
        // Redirect non-customer users to their appropriate dashboards
        if (userData.userType === 'CONSULTANT') {
          console.log('Dashboard: Manager detected, redirecting to manager dashboard');
          router.push('/manager-dashboard');
          return;
        } else if (userData.userType === 'CONTRACTOR') {
          console.log('Dashboard: Contractor detected, redirecting to contractor dashboard');
          router.push('/contractor-dashboard');
          return;
        } else if (userData.userType === 'ADMIN' || userData.userType === 'VENDOR') {
          console.log('Dashboard: Admin/Vendor detected, redirecting to admin portal');
          router.push('/admin');
          return;
        } else if (userData.userType === 'CUSTOMER') {
          // Customer can stay on this dashboard
          console.log('Dashboard: Customer user, loading dashboard');
          setUser(userData);
        } else {
          // Unknown user type, allow them to stay but log warning
          console.warn('Dashboard: Unknown userType:', userData.userType);
          setUser(userData);
        }
      } catch (error) {
        console.error('Dashboard: Error parsing user data from localStorage:', error);
        router.push('/login');
        return;
      }
    } else {
      console.log('Dashboard: No user found in localStorage, redirecting to login');
      router.push('/login');
      return;
    }
  }, [router]);

  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardType, setWizardType] = useState('estimate'); // 'property' or 'estimate'
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardArea, setWizardArea] = useState('');
  const [wizardSearch, setWizardSearch] = useState('');
  const [allCategories, setAllCategories] = useState([]);

  // Filter categories based on search term
  const filteredCategories = allCategories.filter(cat => 
    cat.name.toLowerCase().includes(wizardSearch.toLowerCase())
  );

  const closeWizard = () => {
    setIsWizardOpen(false);
    setWizardSearch('');
    setWizardStep(1);
    setWizardArea('');
  };

  // Fetch dashboard data when user is available
  useEffect(() => {
    if (user?.id) {
      fetchDashboardData();
      fetchCategories();
    }
  }, [user]);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      
      // Filter out sub-categories or hidden ones
      const filtered = (data.categories || []).filter((cat) => {
        const name = cat.name?.toLowerCase() || '';
        return !name.includes('wc') && !name.includes('wall surface');
      });
      
      setAllCategories(filtered);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const userId = user.id;

      // Fetch properties
      const propertiesRes = await fetch(`/api/properties?userId=${userId}`);
      const propertiesData = await propertiesRes.json();
      setProperties(propertiesData.properties || []);

      // Fetch estimates
      const estimatesRes = await fetch(`/api/estimates?userId=${userId}`);
      const estimatesData = await estimatesRes.json();
      setEstimates(estimatesData.estimates || []);

      // Fetch projects
      const projectsRes = await fetch(`/api/projects?userId=${userId}`);
      const projectsData = await projectsRes.json();
      setProjects(projectsData.projects || []);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProperty = () => {
    setWizardType('property');
    setWizardStep(1);
    setIsWizardOpen(true);
  };

  const handleCreateEstimate = () => {
    setWizardType('estimate');
    setWizardStep(1); // For estimate, we jump straight to category
    setIsWizardOpen(true);
  };

  const handleNextStep = () => {
    if (wizardType === 'property' && wizardStep === 1) {
      if (!wizardArea) {
        alert("Please enter the area size");
        return;
      }
      setWizardStep(2);
    }
  };

  const handleCategorySelect = (categorySlug) => {
    const areaParam = wizardType === 'property' ? `&area=${wizardArea}` : '';
    router.push(`/categories?category=${categorySlug}${areaParam}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  const handleViewProject = (projectId) => {
    router.push(`/dashboard/projects/${projectId}`);
  };

  const handleViewEstimate = (estimateId) => {
    router.push(`/dashboard/estimates/${estimateId}`);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordStatus({ loading: true, error: null, success: null });

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({ loading: false, error: "New passwords do not match", success: null });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordStatus({ loading: false, error: "Password must be at least 6 characters long", success: null });
      return;
    }

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
          otp: passwordForm.otp,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setPasswordStatus({ loading: false, error: null, success: "Password updated successfully!" });
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "", otp: "" });
        setPasswordOtpSent(false);
      } else {
        setPasswordStatus({ loading: false, error: data.error || "Failed to update password", success: null });
      }
    } catch (error) {
      console.error("Error changing password:", error);
      setPasswordStatus({ loading: false, error: "An error occurred. Please try again.", success: null });
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={styles.loadingContainer}>
          <div className={styles.loading}>Loading dashboard...</div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className={styles.errorContainer}>
          <div className={styles.error}>{error}</div>
          <button onClick={fetchDashboardData} className={styles.retryButton}>
            Retry
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className={styles.dashboardContainer}>
        {/* Header */}
        <div className={styles.dashboardHeader}>
          <div className={styles.headerContent}>
            <h1>Welcome back, {user?.name || 'User'}!</h1>
            <p>Manage your properties, estimates, and projects</p>
          </div>
          <div className={styles.headerActions}>
            <button onClick={handleCreateProperty} className={styles.primaryButton}>
              + Add Property
            </button>
            <button onClick={handleCreateEstimate} className={styles.secondaryButton}>
              + New Estimate
            </button>
            {user ? (
              <button onClick={handleLogout} className={styles.logoutButton}>
                🚪 Logout
              </button>
            ) : (
              <button onClick={() => router.push('/login')} className={styles.loginButton}>
                🔐 Login
              </button>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🏠</div>
            <div className={styles.statContent}>
              <h3>{properties.length}</h3>
              <p>Properties</p>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>📊</div>
            <div className={styles.statContent}>
              <h3>{estimates.length}</h3>
              <p>Estimates</p>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🚀</div>
            <div className={styles.statContent}>
              <h3>{projects.length}</h3>
              <p>Projects</p>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>💰</div>
            <div className={styles.statContent}>
              <h3>₹{projects.reduce((sum, p) => sum + parseFloat(p.totalAmount || 0), 0).toLocaleString()}</h3>
              <p>Total Value</p>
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
            className={`${styles.tab} ${activeTab === 'properties' ? styles.active : ''}`}
            onClick={() => setActiveTab('properties')}
          >
            Properties ({properties.length})
          </button>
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
          <button 
            className={`${styles.tab} ${activeTab === 'settings' ? styles.active : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className={styles.tabContent}>
          {activeTab === 'overview' && (
            <div className={styles.overviewContent}>
              {/* Recent Properties */}
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <h2>Recent Properties</h2>
                  <button onClick={() => setActiveTab('properties')} className={styles.viewAllButton}>
                    View All
                  </button>
                </div>
                <div className={styles.propertiesGrid}>
                  {properties.slice(0, 3).map((property) => (
                    <div key={property.id} className={styles.propertyCard}>
                      <div className={styles.propertyHeader}>
                        <h3>{property.name}</h3>
                        <span className={styles.propertyType}>{property.propertyType || 'Residential'}</span>
                      </div>
                      <div className={styles.propertyDetails}>
                        <p><strong>Area:</strong> {property.totalArea} {property.areaUnit}</p>
                        <p><strong>BHK:</strong> {property.bhkCount}</p>
                        <p><strong>Address:</strong> {property.address || 'Not specified'}</p>
                      </div>
                      <div className={styles.propertyActions}>
                        <button className={styles.actionButton}>View Details</button>
                      </div>
                    </div>
                  ))}
                  {properties.length === 0 && (
                    <div className={styles.emptyState}>
                      <p>No properties yet</p>
                      <button onClick={handleCreateProperty} className={styles.createButton}>
                        Create Your First Property
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Estimates */}
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <h2>Recent Estimates</h2>
                  <button onClick={() => setActiveTab('estimates')} className={styles.viewAllButton}>
                    View All
                  </button>
                </div>
                <div className={styles.estimatesGrid}>
                  {estimates.slice(0, 3).map((estimate) => (
                    <div key={estimate.id} className={styles.estimateCard}>
                      <div className={styles.estimateHeader}>
                        <h3>{estimate.estimateNumber}</h3>
                        <span className={`${styles.status} ${styles[estimate.status.toLowerCase()]}`}>
                          {estimate.status}
                        </span>
                      </div>
                      <div className={styles.estimateDetails}>
                        <p><strong>Property:</strong> {estimate.property?.name}</p>
                        <p><strong>Amount:</strong> ₹{estimate.totalAmount?.toLocaleString()}</p>
                        <p><strong>Created:</strong> {new Date(estimate.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className={styles.estimateActions}>
                        <button onClick={() => handleViewEstimate(estimate.id)} className={styles.actionButton}>
                          View Details
                        </button>
                        {!estimate.isConvertedToProject && (
                          <button className={styles.convertButton}>Convert to Project</button>
                        )}
                      </div>
                    </div>
                  ))}
                  {estimates.length === 0 && (
                    <div className={styles.emptyState}>
                      <p>No estimates yet</p>
                      <button onClick={handleCreateEstimate} className={styles.createButton}>
                        Create Your First Estimate
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Active Projects */}
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <h2>Active Projects</h2>
                  <button onClick={() => setActiveTab('projects')} className={styles.viewAllButton}>
                    View All
                  </button>
                </div>
                <div className={styles.projectsGrid}>
                  {projects.filter(p => p.status !== 'COMPLETED' && p.status !== 'CANCELLED').slice(0, 3).map((project) => (
                    <div key={project.id} className={styles.projectCard}>
                      <div className={styles.projectHeader}>
                        <h3>{project.title}</h3>
                        <span className={`${styles.status} ${styles[project.status.toLowerCase().replace('_', '-')]}`}>
                          {project.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className={styles.projectDetails}>
                        <p><strong>Project:</strong> {project.projectNumber}</p>
                        <p><strong>Amount:</strong> ₹{project.totalAmount?.toLocaleString()}</p>
                        <p><strong>Status:</strong> {project.status.replace('_', ' ')}</p>
                      </div>
                      <div className={styles.projectActions}>
                        <button onClick={() => handleViewProject(project.id)} className={styles.actionButton}>
                          View Project
                        </button>
                      </div>
                    </div>
                  ))}
                  {projects.filter(p => p.status !== 'COMPLETED' && p.status !== 'CANCELLED').length === 0 && (
                    <div className={styles.emptyState}>
                      <p>No active projects</p>
                      <p className={styles.emptySubtext}>Convert an estimate to start a project</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'properties' && (
            <div className={styles.propertiesContent}>
              <div className={styles.contentHeader}>
                <h2>My Properties</h2>
                <button onClick={handleCreateProperty} className={styles.primaryButton}>
                  + Add Property
                </button>
              </div>
              <div className={styles.propertiesGrid}>
                {properties.map((property) => (
                  <div key={property.id} className={styles.propertyCard}>
                    <div className={styles.propertyHeader}>
                      <h3>{property.name}</h3>
                      <span className={styles.propertyType}>{property.propertyType || 'Residential'}</span>
                    </div>
                    <div className={styles.propertyDetails}>
                      <p><strong>Area:</strong> {property.totalArea} {property.areaUnit}</p>
                      <p><strong>BHK:</strong> {property.bhkCount}</p>
                      <p><strong>Address:</strong> {property.address || 'Not specified'}</p>
                      <p><strong>Created:</strong> {new Date(property.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className={styles.propertyActions}>
                      <button className={styles.actionButton}>View Details</button>
                      <button className={styles.actionButton}>Edit</button>
                      <button className={styles.actionButton}>Delete</button>
                    </div>
                  </div>
                ))}
                {properties.length === 0 && (
                  <div className={styles.emptyState}>
                    <p>No properties yet</p>
                    <button onClick={handleCreateProperty} className={styles.createButton}>
                      Create Your First Property
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'estimates' && (
            <div className={styles.estimatesContent}>
              <div className={styles.contentHeader}>
                <h2>My Estimates</h2>
                <button onClick={handleCreateEstimate} className={styles.primaryButton}>
                  + New Estimate
                </button>
              </div>
              <div className={styles.estimatesGrid}>
                {estimates.map((estimate) => (
                  <div key={estimate.id} className={styles.estimateCard}>
                    <div className={styles.estimateHeader}>
                      <h3>{estimate.estimateNumber}</h3>
                      <span className={`${styles.status} ${styles[estimate.status.toLowerCase()]}`}>
                        {estimate.status}
                      </span>
                    </div>
                    <div className={styles.estimateDetails}>
                      <p><strong>Property:</strong> {estimate.property?.name}</p>
                      <p><strong>Amount:</strong> ₹{estimate.totalAmount?.toLocaleString()}</p>
                      <p><strong>Created:</strong> {new Date(estimate.createdAt).toLocaleDateString()}</p>
                      <p><strong>Status:</strong> {estimate.isConvertedToProject ? 'Converted to Project' : 'Active'}</p>
                    </div>
                    <div className={styles.estimateActions}>
                      <button onClick={() => handleViewEstimate(estimate.id)} className={styles.actionButton}>
                        View Details
                      </button>
                      {!estimate.isConvertedToProject && (
                        <button className={styles.convertButton}>Convert to Project</button>
                      )}
                    </div>
                  </div>
                ))}
                {estimates.length === 0 && (
                  <div className={styles.emptyState}>
                    <p>No estimates yet</p>
                    <button onClick={handleCreateEstimate} className={styles.createButton}>
                      Create Your First Estimate
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className={styles.projectsContent}>
              <div className={styles.contentHeader}>
                <h2>My Projects</h2>
              </div>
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
                      <p><strong>Project:</strong> {project.projectNumber}</p>
                      <p><strong>Property:</strong> {project.estimate?.property?.name}</p>
                      <p><strong>Amount:</strong> ₹{project.totalAmount?.toLocaleString()}</p>
                      <p><strong>Status:</strong> {project.status.replace('_', ' ')}</p>
                      <p><strong>Created:</strong> {new Date(project.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className={styles.projectActions}>
                      <button onClick={() => handleViewProject(project.id)} className={styles.actionButton}>
                        View Project
                      </button>
                      <button onClick={() => router.push(`/chat/${project.id}`)} className={styles.chatButton}>
                        💬 Chat
                      </button>
                    </div>
                  </div>
                ))}
                {projects.length === 0 && (
                  <div className={styles.emptyState}>
                    <p>No projects yet</p>
                    <p className={styles.emptySubtext}>Convert an estimate to start a project</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className={styles.settingsContent}>
              <div className={styles.contentHeader}>
                <h2>Account Settings</h2>
              </div>
              
              <div className={styles.settingsSection}>
                <h3>Change Password</h3>
                <form onSubmit={handlePasswordChange} className={styles.passwordForm}>
                  <div className={styles.formGroup}>
                    <label htmlFor="currentPassword">Current Password</label>
                    <input
                      type="password"
                      id="currentPassword"
                      className={styles.formInput}
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="newPassword">New Password</label>
                    <input
                      type="password"
                      id="newPassword"
                      className={styles.formInput}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="confirmPassword">Confirm New Password</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      className={styles.formInput}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label htmlFor="otp">Verification OTP</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input
                        type="text"
                        id="otp"
                        className={styles.formInput}
                        placeholder="Enter 6-digit OTP"
                        value={passwordForm.otp}
                        onChange={(e) => setPasswordForm({ ...passwordForm, otp: e.target.value })}
                        required
                      />
                      {!passwordOtpSent ? (
                        <button 
                          type="button" 
                          className={styles.secondaryButton}
                          style={{ whiteSpace: 'nowrap', padding: '10px 15px' }}
                          onClick={() => {
                            setPasswordOtpSent(true);
                            setPasswordStatus({ ...passwordStatus, success: "OTP sent to your registered mobile/email (Use 123456)" });
                          }}
                        >
                          Send OTP
                        </button>
                      ) : (
                        <button 
                          type="button" 
                          className={styles.secondaryButton}
                          style={{ whiteSpace: 'nowrap', padding: '10px 15px', borderColor: '#38a169', color: '#38a169' }}
                          onClick={() => setPasswordOtpSent(false)}
                        >
                          Resend
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {passwordStatus.error && <div className={styles.errorText}>{passwordStatus.error}</div>}
                  {passwordStatus.success && <div className={styles.successText}>{passwordStatus.success}</div>}
                  
                  <button 
                    type="submit" 
                    className={styles.submitButton}
                    disabled={passwordStatus.loading}
                  >
                    {passwordStatus.loading ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Wizard Modal */}
      {isWizardOpen && (
        <div className={styles.modalOverlay} onClick={closeWizard}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={closeWizard}>&times;</button>
            
            <div className={styles.modalHeader}>
              <h2>{wizardType === 'property' ? 'Add New Property' : 'Create New Estimate'}</h2>
              <p>
                {wizardType === 'property' 
                  ? (wizardStep === 1 ? 'Step 1: Property Details' : 'Step 2: Select Category')
                  : 'Select a category to start your estimate'}
              </p>
            </div>

            <div className={styles.modalBody}>
              {wizardType === 'property' && wizardStep === 1 ? (
                <div className={styles.stepContent}>
                  <label className={styles.label}>Total Area (sq. ft.)</label>
                  <input 
                    type="number" 
                    className={styles.modalInput} 
                    placeholder="e.g. 1200" 
                    value={wizardArea}
                    onChange={(e) => setWizardArea(e.target.value)}
                    autoFocus
                  />
                  <button onClick={handleNextStep} className={styles.modalPrimaryBtn}>
                    Next: Select Category
                  </button>
                </div>
              ) : (
                <div className={styles.categoryWorkflow}>
                  <div className={styles.searchContainer}>
                    <input 
                      type="text"
                      className={styles.searchInput}
                      placeholder="Search categories..."
                      value={wizardSearch}
                      onChange={(e) => setWizardSearch(e.target.value)}
                      autoFocus
                    />
                  </div>
                  <div className={styles.categoryGridScroll}>
                    <div className={styles.categoryGrid}>
                      {filteredCategories.map((cat) => (
                        <div 
                          key={cat.id} 
                          className={styles.categoryItem}
                          onClick={() => handleCategorySelect(cat.slug)}
                        >
                          <div className={styles.categoryIcon}>
                            {cat.imageUrl ? <img src={cat.imageUrl} alt={cat.name} /> : '🏗️'}
                          </div>
                          <span className={styles.categoryName}>{cat.name}</span>
                        </div>
                      ))}
                    </div>
                    {filteredCategories.length === 0 && (
                      <div className={styles.noResults}>
                        <p>No categories found for "{wizardSearch}"</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardPage;
