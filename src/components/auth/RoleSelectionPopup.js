import { useState } from "react";
import styles from "./RoleSelectionPopup.module.css";

const RoleSelectionPopup = ({ onRoleSelect, onClose }) => {
  const [selectedRole, setSelectedRole] = useState("");

  const roles = [
    {
      value: "CUSTOMER",
      label: "Client",
      description: "Manage your properties, estimates, and projects",
      icon: "👤",
      color: "#667eea"
    },
    {
      value: "ADMIN",
      label: "Admin",
      description: "Manage categories, products, and assign projects",
      icon: "👨‍💼",
      color: "#764ba2"
    },
    {
      value: "VENDOR",
      label: "Vendor",
      description: "Manage products and categories",
      icon: "🏪",
      color: "#f093fb"
    },
    {
      value: "CONSULTANT",
      label: "Manager",
      description: "Manage assigned projects and contractors",
      icon: "👨‍💻",
      color: "#4facfe"
    },
    {
      value: "CONTRACTOR",
      label: "Contractor",
      description: "Update measurements and site visits",
      icon: "👷",
      color: "#43e97b"
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedRole) {
      onRoleSelect(selectedRole);
    }
  };

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popupContent}>
        <button className={styles.closeButton} onClick={onClose} aria-label="Close">
          ×
        </button>
        <h2 className={styles.popupTitle}>Select Your Role</h2>
        <p className={styles.popupSubtitle}>Choose how you want to access the platform</p>
        
        <form className={styles.roleForm} onSubmit={handleSubmit}>
          <div className={styles.roleOptions}>
            {roles.map((role) => (
              <div
                key={role.value}
                className={`${styles.roleOption} ${selectedRole === role.value ? styles.selected : ''}`}
                onClick={() => setSelectedRole(role.value)}
              >
                <input
                  type="radio"
                  name="role"
                  value={role.value}
                  checked={selectedRole === role.value}
                  onChange={() => setSelectedRole(role.value)}
                  className={styles.radioInput}
                />
                <div className={styles.roleContent}>
                  <div className={styles.roleIcon} style={{ backgroundColor: role.color }}>
                    {role.icon}
                  </div>
                  <div className={styles.roleInfo}>
                    <h3 className={styles.roleLabel}>{role.label}</h3>
                    <p className={styles.roleDescription}>{role.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className={styles.buttonRow}>
            <button 
              type="button" 
              className={styles.cancelButton} 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className={styles.submitButton}
              disabled={!selectedRole}
            >
              Continue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoleSelectionPopup;
