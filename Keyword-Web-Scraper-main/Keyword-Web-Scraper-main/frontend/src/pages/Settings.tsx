import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { updateSettings } from "../services/settingsService";
import { useTheme } from "../contexts/ThemeContext";
import "../styles/settings.css";

function Settings() {
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [defaultModel, setDefaultModel] = useState(() => localStorage.getItem("defaultModel") || "Gemini");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const saveSettings = async () => {
    if (!email && !password) { setMessage("Please enter email or password to update"); setMessageType("error"); return; }
    if (password && password !== confirmPassword) { setMessage("Passwords do not match"); setMessageType("error"); return; }
    if (password && password.length < 6) { setMessage("Password must be at least 6 characters"); setMessageType("error"); return; }
    try {
      setLoading(true); setMessage("");
      await updateSettings({ email, password });
      setMessage("Settings updated successfully! ✅"); setMessageType("success");
      setEmail(""); setPassword(""); setConfirmPassword("");
    } catch { setMessage("Failed to update settings. Please try again."); setMessageType("error"); }
    finally { setLoading(false); }
  };

  const handleModelChange = (model: string) => {
    setDefaultModel(model);
    localStorage.setItem("defaultModel", model);
  };

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <div className="settings-container">
          <div className="settings-panel">
            <div className="settings-header">
              <h2>⚙️ Settings</h2>
              <p>Manage your account preferences and appearance</p>
            </div>

            {/* Appearance */}
            <div className="settings-section">
              <div className="section-title"><span className="section-icon">🎨</span><h3>Appearance</h3></div>
              <div className="theme-switch-container">
                <div className="theme-switch-info">
                  <div className="theme-switch-icon">{theme === "dark" ? "🌙" : "☀️"}</div>
                  <div className="theme-switch-text">
                    <h4>{theme === "dark" ? "Dark Mode" : "Light Mode"}</h4>
                    <p>{theme === "dark" ? "Easier on the eyes in low light" : "Clean and bright interface"}</p>
                  </div>
                </div>
                <div className={`theme-switch-large ${theme === "light" ? "active" : ""}`} onClick={toggleTheme}
                  role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") toggleTheme(); }} aria-label="Toggle theme">
                  <div className="knob">{theme === "dark" ? "🌙" : "☀️"}</div>
                </div>
              </div>
            </div>

            {/* Default AI Model */}
            <div className="settings-section">
              <div className="section-title"><span className="section-icon">🤖</span><h3>Default AI Model</h3></div>
              <p className="section-desc">Choose which model is pre-selected when you search</p>
              <div className="model-select-grid">
                {[
                  { id: "Gemini", icon: "✨", desc: "Structured analysis" },
                  { id: "OpenAI", icon: "🤖", desc: "Conversational summary" },
                  { id: "Grok", icon: "⚡", desc: "Fast & concise" },
                  { id: "Claude", icon: "🧠", desc: "Deep analytical" },
                  { id: "Ollama", icon: "🦙", desc: "Technical extraction" },
                ].map((m) => (
                  <div key={m.id} className={`model-select-card ${defaultModel === m.id ? "active" : ""}`}
                    onClick={() => handleModelChange(m.id)}>
                    <span className="model-select-icon">{m.icon}</span>
                    <span className="model-select-name">{m.id}</span>
                    <span className="model-select-desc">{m.desc}</span>
                    {defaultModel === m.id && <span className="model-select-check">✓</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Account Security */}
            <div className="settings-section">
              <div className="section-title"><span className="section-icon">🔒</span><h3>Account Security</h3></div>
              {message && (
                <div className={`settings-toast ${messageType}`}>
                  <span>{messageType === "success" ? "✅" : "⚠️"}</span>{message}
                </div>
              )}
              <div className="settings-form">
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" placeholder="Enter new email address" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input type="password" placeholder="Enter new password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input type="password" placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                </div>
                <button onClick={saveSettings} disabled={loading} className="save-btn">
                  {loading ? (<><span className="btn-spinner-sm"></span>Saving...</>) : "Save Changes"}
                </button>
              </div>
            </div>

            {/* Notifications */}
            <div className="settings-section">
              <div className="section-title"><span className="section-icon">🔔</span><h3>Notifications</h3></div>
              <div className="notification-option">
                <div className="notification-info"><h4>Email Notifications</h4><p>Receive updates about your searches via email</p></div>
                <div className="toggle-pill active" role="button" tabIndex={0}><div className="toggle-pill-knob"></div></div>
              </div>
              <div className="notification-option">
                <div className="notification-info"><h4>Search Alerts</h4><p>Get notified when search analysis is complete</p></div>
                <div className="toggle-pill active" role="button" tabIndex={0}><div className="toggle-pill-knob"></div></div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="settings-section danger-section">
              <div className="section-title"><span className="section-icon danger-icon">⚠️</span><h3>Danger Zone</h3></div>
              <div className="danger-option">
                <div className="danger-info">
                  <h4>Delete Account</h4>
                  <p>Permanently delete your account and all associated data. This action cannot be undone.</p>
                </div>
                {!showDeleteConfirm ? (
                  <button className="danger-btn" onClick={() => setShowDeleteConfirm(true)}>Delete Account</button>
                ) : (
                  <div className="danger-confirm">
                    <p>Are you sure? This is irreversible.</p>
                    <div className="danger-confirm-btns">
                      <button className="danger-btn-confirm">Yes, Delete</button>
                      <button className="danger-btn-cancel" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* About */}
            <div className="settings-section about-section">
              <div className="section-title"><span className="section-icon">ℹ️</span><h3>About</h3></div>
              <div className="about-grid">
                <div className="about-item"><span className="about-label">App</span><span className="about-value">Web Insight Generator</span></div>
                <div className="about-item"><span className="about-label">Version</span><span className="about-value">2.0.0</span></div>
                <div className="about-item"><span className="about-label">Stack</span><span className="about-value">React + Django + NLP</span></div>
                <div className="about-item"><span className="about-label">AI Models</span><span className="about-value">5 integrated</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;