import { auth } from './firebase';
import { 
  signOut 
} from "firebase/auth";

/**
 * Mock Authentication Service for Local Development
 * This allows testing the application without hitting real Firebase Auth limits or billing.
 */

export const setupRecaptcha = () => {
  console.log("Mock: Recaptcha setup skipped in local mode");
  return true;
};

export const sendOTP = async (phoneNumber) => {
  console.log(`Mock: Sending OTP to ${phoneNumber}`);
  // In dev mode, we always succeed
  return { success: true, verificationId: "mock-verification-id" };
};

export const verifyOTP = async (otp) => {
  console.log(`Mock: Verifying OTP: ${otp}`);
  
  // In dev mode, any OTP works. 
  // We'll return a mock user object that matches Firebase's structure
  return { 
    success: true, 
    user: {
      uid: "mock-user-uid-123",
      phoneNumber: "+919876543210",
      email: "mockuser@example.com",
      displayName: "Local Developer"
    } 
  };
};

export const checkUserRole = async (email) => {
  console.log(`Mock: Checking role for ${email}`);
  
  try {
    const response = await fetch(`/api/users/check?email=${email}`);
    const data = await response.json();
    return data.role || 'CUSTOMER';
  } catch (error) {
    console.error("Mock: Error checking user role, defaulting to CUSTOMER", error);
    return 'CUSTOMER';
  }
};

export const logout = async () => {
  console.log("Mock: Logging out");
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    console.error("Logout error:", error);
    return { success: false, error: error.message };
  }
};
