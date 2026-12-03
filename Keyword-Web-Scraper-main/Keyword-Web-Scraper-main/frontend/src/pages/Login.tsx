import React, { useState, useEffect } from "react";
import { loginUser } from "../services/authService";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { FiUser, FiLock, FiEye, FiEyeOff, FiCheckCircle } from "react-icons/fi";

import "../styles/Login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const [toastMessage, setToastMessage] = useState(
    searchParams.get("logout") === "success" ? "Session secured. You've been logged out safely." : ""
  );

  const navigate = useNavigate();

  // Handle toast clear
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage("");
        setSearchParams({}, { replace: true });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage, setSearchParams]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!username.trim() || !password.trim()) {
      setErrorMsg("Please enter both username and password.");
      return;
    }

    setIsLoading(true);
    try {
      await loginUser(username, password);
      navigate("/dashboard");
    } catch (error) {
      setErrorMsg("Invalid username or password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Decorative Aurora Blob Elements */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>
      <div className="blob blob-4"></div>

      {/* Floating Logout Toast */}
      {toastMessage && (
        <div className="logout-toast">
          <FiCheckCircle className="toast-icon" />
          <span>{toastMessage}</span>
          <button className="toast-close" onClick={() => { setToastMessage(""); setSearchParams({}, { replace: true }); }}>&times;</button>
        </div>
      )}

      <div className="login-card">
        <div className="login-logo-glow">🔍</div>
        <h2>Web Insight Generator</h2>
        <p className="subtitle">
          Keyword Based Web Data Scraper and Insight Generator
        </p>

        {errorMsg && (
          <div className="login-error-banner">
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={submit}>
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

          <button type="submit" className="login-submit-btn" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Login to Workspace"}
          </button>

          <div className="register-link">
            <p>Don't have an account?</p>
            <Link to="/register">Create New Account</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;