import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import styles from "./AuthPopup.module.css";
import { 
  FaUserIcon, 
  FaEnvelopeIcon, 
  FaLockIcon, 
  FaPhoneAltIcon, 
  IoCloseIcon 
} from "../shared/icons/Icons";

const AuthPopup = ({ onClose, onLoginSuccess }) => {
  const { login, register, startPhoneLogin } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  // Form states
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
    otp: "",
  });

  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!formData.email && !formData.mobile) {
      setError("Please enter your email or mobile number first");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      const result = await startPhoneLogin(formData.mobile || formData.email);
      if (result.success) {
        setOtpSent(true);
        setSuccessMessage("OTP sent successfully to your " + (formData.mobile ? "mobile" : "email") + "!");
      } else {
        setError(result.error || "Failed to send OTP");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Create a mock reset password API call or use register as a base
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: formData.email || formData.mobile,
          password: formData.password,
          otp: formData.otp
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccessMessage("Password reset successfully! Please login.");
        setIsForgotPassword(false);
        setIsLogin(true);
        setOtpSent(false);
        setFormData(prev => ({ ...prev, password: "", confirmPassword: "", otp: "" }));
      } else {
        setError(data.error || "Failed to reset password");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // OTP is required for registration and forgot password flows
    if ((isForgotPassword || !isLogin) && !otpSent) {
      handleSendOtp(e);
      return;
    }

    if (isForgotPassword && !otpVerified) {
      // Mock OTP verification for reset password flow
      if (formData.otp.length === 6) {
        setOtpVerified(true);
        setError("");
        setSuccessMessage("OTP verified successfully! You can now reset your password.");
      } else {
        setError("Please enter a valid 6-digit OTP");
      }
      return;
    }


    if (isForgotPassword) {
      handleResetPassword(e);
      return;
    }

    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      if (isLogin) {
        const result = await login(formData.email, formData.password);
        if (result.success) {
          onLoginSuccess(result.user);
          onClose();
        } else {
          setError(result.error || "Login failed");
        }
      } else {
        const result = await register({
          name: formData.name,
          phone: formData.mobile,
          email: formData.email,
          password: formData.password,
          otp: formData.otp,
          userType: 'CUSTOMER'
        });
        
        if (result.success) {
          setSuccessMessage("User created successfully! Please login with your credentials.");
          setIsLogin(true);
          // Keep email for easier login, clear others
          setFormData(prev => ({
            ...prev,
            name: "",
            mobile: "",
            password: ""
          }));
        } else {
          setError(result.error || "Registration failed");
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.popupOverlay} onClick={onClose}>
      <div className={styles.authContainer} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
          &times;
        </button>

        <div className={styles.authContent}>
          <h1 className={styles.title}>
            {isForgotPassword 
              ? "Reset Password" 
              : isLogin 
                ? "Welcome Back" 
                : "Create Account"}
          </h1>
          <p className={styles.subtitle}>
            {isForgotPassword
              ? "Verify your account to set a new password"
              : isLogin 
                ? "Login to access your profile" 
                : "Register to get started with Builder Genie"}
          </p>

          <form className={styles.form} onSubmit={handleSubmit}>
            {isForgotPassword ? (
              <>
                <div className={styles.inputGroup}>
                  <span className={styles.icon}>
                    <FaUserIcon />
                  </span>
                  <input
                    type="text"
                    name="email"
                    placeholder="Email or Mobile Number"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={otpSent}
                  />
                </div>
                {!otpSent && (
                  <>
                    <div className={styles.inputGroup}>
                      <span className={styles.icon}>
                        <FaLockIcon />
                      </span>
                      <input
                        type="password"
                        name="password"
                        placeholder="New Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className={styles.inputGroup}>
                      <span className={styles.icon}>
                        <FaLockIcon />
                      </span>
                      <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm New Password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </>
                )}
                {otpSent && !otpVerified && (
                  <div className={styles.inputGroup}>
                    <span className={styles.icon}>
                      <FaLockIcon />
                    </span>
                    <input
                      type="text"
                      name="otp"
                      placeholder="Enter OTP (123456)"
                      value={formData.otp}
                      onChange={handleChange}
                      required
                    />
                  </div>
                )}
                {otpVerified && (
                  <div className={styles.verifiedInfo}>
                    <p>Account: {formData.email}</p>
                    <p>Password: ••••••••</p>
                  </div>
                )}

              </>
            ) : (
              <>
                {!isLogin && (
                  <div className={styles.inputGroup}>
                    <span className={styles.icon}>
                      <FaUserIcon />
                    </span>
                    <input
                      type="text"
                      name="name"
                      placeholder="Full Name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                )}

                {!isLogin && (
                  <div className={styles.inputGroup}>
                    <span className={styles.icon}>
                      <FaPhoneAltIcon />
                    </span>
                    <input
                      type="tel"
                      name="mobile"
                      placeholder="Mobile Number"
                      value={formData.mobile}
                      onChange={handleChange}
                      required
                    />
                  </div>
                )}

                {isLogin ? (
                  <>
                    <div className={styles.inputGroup}>
                      <span className={styles.icon}>
                        <FaUserIcon />
                      </span>
                      <input
                        type="text"
                        name="email"
                        placeholder="Email or Mobile Number"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled={otpSent}
                      />
                    </div>
                    <div className={styles.inputGroup}>
                      <span className={styles.icon}>
                        <FaLockIcon />
                      </span>
                      <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        disabled={otpSent}
                      />
                    </div>
                    {isLogin && !isForgotPassword && (
                      <div className={styles.forgotPasswordContainer}>
                        <span 
                          className={styles.forgotLink}
                          onClick={() => {
                            setIsForgotPassword(true);
                            setOtpSent(false);
                            setError("");
                            setSuccessMessage("");
                          }}
                        >
                          Forgot Password?
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className={styles.inputGroup}>
                      <span className={styles.icon}>
                        <FaEnvelopeIcon />
                      </span>
                      <input
                        type="email"
                        name="email"
                        placeholder="Email (Optional)"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                    <div className={styles.inputGroup}>
                      <span className={styles.icon}>
                        <FaLockIcon />
                      </span>
                      <input
                        type="password"
                        name="password"
                        placeholder="Create Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    {otpSent && (
                      <div className={styles.inputGroup}>
                        <span className={styles.icon}>
                          <FaLockIcon />
                        </span>
                        <input
                          type="text"
                          name="otp"
                          placeholder="Verification OTP (123456)"
                          value={formData.otp}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    )}
                  </>
                )}
              </>
            )}



            {error && <p className={styles.errorText}>{error}</p>}
            {successMessage && <p className={styles.successText}>{successMessage}</p>}

            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading 
                ? "Processing..." 
                : isForgotPassword
                  ? (!otpSent ? "Send OTP" : (otpVerified ? "Reset Password" : "Verify OTP"))
                  : isLogin
                    ? "Login"
                    : !otpSent 
                      ? "Send OTP"
                      : "Register"}
            </button>
          </form>

          <div className={styles.footer}>
            {isForgotPassword ? (
              <p>
                Remembered your password?{" "}
                <span className={styles.link} onClick={() => {
                  setIsForgotPassword(false);
                  setIsLogin(true);
                  setOtpSent(false);
                }}>
                  Login here
                </span>
              </p>
            ) : isLogin ? (
              <p>
                New user?{" "}
                <span className={styles.link} onClick={() => {
                  setIsLogin(false);
                  setOtpSent(false);
                }}>
                  Register here
                </span>
              </p>
            ) : (
              <p>
                Already have an account?{" "}
                <span className={styles.link} onClick={() => {
                  setIsLogin(true);
                  setOtpSent(false);
                }}>
                  Login here
                </span>
              </p>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};

export default AuthPopup;
