import React, { useState, useRef } from "react";
import { registerUser } from "../services/authService";
import { useNavigate, Link } from "react-router-dom";
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiUploadCloud, FiShield } from "react-icons/fi";

import "../styles/register.css";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const getPasswordStrength = () => {
    if (!password) return "None";
    if (password.length < 6) return "Weak";
    if (password.length < 10) return "Medium";
    return "Strong";
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const checkUsername = () => {
    const reserved = ["admin", "test", "root"];
    return !reserved.includes(username.toLowerCase());
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMsg("Please fill in all the required fields.");
      return;
    }

    if (!validateEmail(email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    if (!checkUsername()) {
      setErrorMsg("This username is reserved. Choose another.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setErrorMsg("You must accept the Terms & Conditions.");
      return;
    }

    setIsLoading(true);
    try {
      await registerUser(username, email, password);
      alert("Account Created Successfully!");
      navigate("/login");
    } catch (error: any) {
      const errorData = error.response?.data;
      if (errorData) {
        if (errorData.username) {
          setErrorMsg(errorData.username[0]);
        } else if (errorData.email) {
          setErrorMsg(errorData.email[0]);
        } else if (errorData.password) {
          setErrorMsg(errorData.password[0]);
        } else {
          setErrorMsg(JSON.stringify(errorData));
        }
      } else {
        setErrorMsg("Registration failed. Please check your connection.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const strength = getPasswordStrength();

  return (
    <div className="register-container">
      {/* Decorative Blob Elements */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>

      <div className="register-card">
        <div className="logo">🚀</div>
        <h2>Create Account</h2>
        <p className="subtitle">Join Web Insight Generator</p>

        {errorMsg && (
          <div className="register-error-banner">
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="input-group">
            <FiUser className="input-icon" />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
            />
          </div>
          {username && !checkUsername() && (
            <small className="field-error-text">Username not available</small>
          )}

          {/* Email */}
          <div className="input-group">
            <FiMail className="input-icon" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
          {email && !validateEmail(email) && (
            <small className="field-error-text">Invalid email address</small>
          )}

          {/* Password */}
          <div className="input-group">
            <FiLock className="input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          </div>

          {/* Strength Meter */}
          {password && (
            <div className="strength-meter">
              <span className="strength-label">
                Password Strength:{" "}
                <strong className={`strength-${strength.toLowerCase()}`}>
                  {strength}
                </strong>
              </span>
              <div className="strength-bar-bg">
                <div
                  className={`strength-bar-fill strength-${strength.toLowerCase()}`}
                  style={{
                    width:
                      strength === "Weak"
                        ? "33%"
                        : strength === "Medium"
                        ? "66%"
                        : "100%",
                  }}
                ></div>
              </div>
            </div>
          )}

          {/* Confirm Password */}
          <div className="input-group">
            <FiShield className="input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {/* Custom File Upload Component */}
          <label className="upload-label">Profile Picture (Optional)</label>
          <div className="upload-area" onClick={handleUploadClick}>
            <FiUploadCloud className="upload-icon" />
            <div className="upload-text">
              {profileImage ? profileImage.name : "Choose an image file..."}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept="image/*"
              onChange={(e) => setProfileImage(e.target.files?.[0] || null)}
              disabled={isLoading}
            />
          </div>

          {/* Terms checkbox */}
          <div className="terms">
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                disabled={isLoading}
              />
              <span className="checkmark"></span>
            </label>
            <span className="terms-text">
              I accept the <span>Terms & Conditions</span>
            </span>
          </div>

          {/* Submit */}
          <button type="submit" className="register-submit-btn" disabled={isLoading}>
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="login-link">
          Already have an account?
          <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;