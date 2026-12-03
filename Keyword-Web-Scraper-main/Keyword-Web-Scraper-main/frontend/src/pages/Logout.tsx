import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css"; // Reuse login background animations

function Logout() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Preparing secure sign-out...");

  useEffect(() => {
    // Perform cleanup immediately
    localStorage.clear();

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 10;
      });
    }, 150);

    return () => clearInterval(progressInterval);
  }, []);

  useEffect(() => {
    if (progress < 30) {
      setStatusText("Securing your workspace...");
    } else if (progress < 60) {
      setStatusText("Clearing local session cookies...");
    } else if (progress < 90) {
      setStatusText("Safely disconnecting...");
    } else {
      setStatusText("Session secured! Redirecting...");
    }

    if (progress >= 100) {
      const timeout = setTimeout(() => {
        navigate("/login?logout=success");
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [progress, navigate]);

  return (
    <div className="login-container">
      {/* Dynamic Background Blobs */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>

      <div className="login-card" style={{ maxWidth: "400px" }}>
        <div style={{ marginBottom: "24px" }}>
          <div className="logout-spinner-container">
            <svg className="logout-svg" viewBox="0 0 100 100">
              <circle
                className="logout-circle-bg"
                cx="50"
                cy="50"
                r="45"
              />
              <circle
                className="logout-circle-progress"
                cx="50"
                cy="50"
                r="45"
                strokeDasharray="283"
                strokeDashoffset={283 - (283 * progress) / 100}
              />
            </svg>
            <div className="logout-percentage">{progress}%</div>
          </div>
        </div>

        <h2 style={{ fontSize: "24px", marginBottom: "12px" }}>
          Signing Out
        </h2>
        <p style={{ minHeight: "24px", color: "var(--text-secondary)", transition: "all 0.3s ease" }}>
          {statusText}
        </p>
      </div>
    </div>
  );
}

export default Logout;
