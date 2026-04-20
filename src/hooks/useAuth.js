import { useContext, useState } from "react";
import { BuilderGenieContext } from "../context/context";

/**
 * useAuth hook refactored for local development.
 * Communicates with the BuilderGenieContext object structure.
 */
export const useAuth = () => {
  const context = useContext(BuilderGenieContext);
  
  // Local state for loading and errors since they aren't in the global context
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!context) {
    console.error("useAuth must be used within a BuilderGenieProvider");
    return { loading, error };
  }

  const { data, setJwtTokenHandler } = context;

  /**
   * Simplified local login (Mocks sending OTP)
   */
  const startPhoneLogin = async (phoneNumber) => {
    try {
      setLoading(true);
      setError(null);

      console.log(`Local Mode: Faking OTP send to ${phoneNumber}`);
      
      // In local mode, we just return success immediately
      setLoading(false);
      return { success: true };
    } catch (error) {
      setError(error.message);
      setLoading(false);
      return { success: false, error: error.message };
    }
  };

  /**
   * Simplified local verification (Mocks verifying OTP)
   */
  const verifyPhoneOTP = async (otp, name, phoneNumber) => {
    try {
      setLoading(true);
      setError(null);

      console.log(`Local Mode: Verifying OTP ${otp}`);

      // 1. Check/Create user in local PostgreSQL
      const rawPhone = phoneNumber.replace(/\D/g, '').slice(-10);
      
      // Try to create/get user via local API
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name || 'Local User', phone: rawPhone, userType: 'CUSTOMER' }),
      });

      if (!response.ok) {
        throw new Error("Failed to sync user with local database");
      }

      const userData = await response.json();
      const user = userData.user || userData; // Handle different API response shapes

      // 2. Set global state
      if (setJwtTokenHandler) {
        setJwtTokenHandler({ jwtToken: "local-dev-token" });
      }

      // 3. Persistence
      localStorage.setItem('user', JSON.stringify(user));

      setLoading(false);
      return { success: true, user };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  /**
   * Login with email/phone, password and OTP
   */
  const login = async (identifier, password, otp = undefined) => {
    try {
      setLoading(true);
      setError(null);

      const payload = { identifier, password };
      if (otp) payload.otp = otp;

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      // Set global state
      if (setJwtTokenHandler) {
        setJwtTokenHandler({ jwtToken: "local-dev-token" });
      }

      // Persistence
      localStorage.setItem('user', JSON.stringify(data.user));

      setLoading(false);
      return { success: true, user: data.user };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  /**
   * Register a new user
   */
  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      // Set global state
      if (setJwtTokenHandler) {
        setJwtTokenHandler({ jwtToken: "local-dev-token" });
      }

      // Persistence
      localStorage.setItem('user', JSON.stringify(data.user));

      setLoading(false);
      return { success: true, user: data.user };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  /**
   * Delete the current user account
   */
  const deleteAccount = async (userId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/users?id=${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete account");
      }

      // Cleanup local state
      localStorage.removeItem('user');
      if (setJwtTokenHandler) {
        setJwtTokenHandler({ jwtToken: "" });
      }

      setLoading(false);
      window.location.href = '/'; // Hard redirect to home
      return { success: true };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      console.log("Local Mode: Logging out");
      localStorage.removeItem('user');
      
      if (setJwtTokenHandler) {
        setJwtTokenHandler({ jwtToken: "" });
      }

      setLoading(false);
      window.location.reload();
      return { success: true };
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  return {
    user: data?.loginUserData,
    isAuthenticated: !!data?.jwtToken,
    loading,
    error,
    login,
    register,
    deleteAccount,
    startPhoneLogin,
    verifyPhoneOTP,
    handleLogout,
  };
};
