import { useState, useEffect } from "react";

/**
 * Local Authorization Component
 * Cloud-based Firebase Auth has been removed.
 */
const Authorization = () => {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [user, setUser] = useState(null);

  const isValidPhoneNumber = (phone) => {
    const phoneRegex = /^[0-9]{10}$/; // Simple 10-digit check
    return phoneRegex.test(phone);
  };

  const sendOtp = async () => {
    try {
      if (!isValidPhoneNumber(phone)) {
        alert("Invalid phone number format. Please enter a 10-digit number.");
        return;
      }

      console.log(`Local Mode: Faking OTP send to ${phone}`);
      setIsOtpSent(true);
      alert("Local Mode: OTP sent! (Enter any 6 digits)");
    } catch (error) {
      console.error("OTP sending error:", error);
    }
  };

  const verifyOtp = async () => {
    try {
      console.log(`Local Mode: Verifying OTP ${otp}`);
      // In local mode, any phone number works
      setUser({ phoneNumber: phone });
    } catch (error) {
      console.error("OTP verification error:", error);
    }
  };

  return (
    <div>
      {user ? (
        <div>
          <p>Logged in as: {user.phoneNumber}</p>
        </div>
      ) : (
        <div>
          <input
            type="text"
            placeholder="Enter 10-digit phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            maxLength={10}
          />
          <button onClick={sendOtp}>Send OTP</button>

          {isOtpSent && (
            <>
              <input
                type="text"
                placeholder="Enter any 6 digits"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                maxLength={6}
              />
              <button onClick={verifyOtp}>Verify OTP</button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Authorization;
