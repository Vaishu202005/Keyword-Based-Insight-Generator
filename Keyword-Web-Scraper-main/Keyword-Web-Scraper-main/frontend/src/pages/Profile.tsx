import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import "../styles/profile.css";

function Profile() {
  const [profile, setProfile] = useState({
    username: "", email: "", joined: "", total_searches: 0, reports: 0,
    favorite_model: "Gemini", bio: "AI Enthusiast & Web Insight Explorer",
    profile_image: "https://cdn-icons-png.flaticon.com/512/149/149071.png",
  });
  const [recentSearches, setRecentSearches] = useState<any[]>([]);
  const [topKeywords, setTopKeywords] = useState<any[]>([]);
  const [modelStats, setModelStats] = useState<any[]>([]);

  // Edit profile state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ username: "", email: "", bio: "" });
  const [editLoading, setEditLoading] = useState(false);
  const [editMsg, setEditMsg] = useState({ text: "", type: "" });

  useEffect(() => { fetchProfile(); fetchActivity(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("profile/");
      setProfile(res.data);
    } catch (e) { console.log(e); }
  };

  const fetchActivity = async () => {
    try {
      const res = await api.get("history/");
      const data = res.data;
      setRecentSearches(data.slice(0, 6));

      const kwMap: any = {};
      const modelMap: any = {};
      data.forEach((item: any) => {
        kwMap[item.keyword] = (kwMap[item.keyword] || 0) + 1;
        const m = item.model_used || "Gemini";
        modelMap[m] = (modelMap[m] || 0) + 1;
      });
      const sorted = Object.entries(kwMap).sort((a: any, b: any) => b[1] - a[1]).slice(0, 6);
      setTopKeywords(sorted.map(([kw, count]) => ({ keyword: kw, count })));
      setModelStats(Object.entries(modelMap).sort((a: any, b: any) => b[1] - a[1]).map(([model, count]) => ({ model, count })));
    } catch (e) { console.log(e); }
  };

  const openEditModal = () => {
    setEditForm({
      username: profile.username,
      email: profile.email,
      bio: profile.bio,
    });
    setEditMsg({ text: "", type: "" });
    setShowEditModal(true);
  };

  const saveProfile = async () => {
    try {
      setEditLoading(true);
      setEditMsg({ text: "", type: "" });
      const res = await api.put("profile/", editForm);
      // Update localStorage
      if (res.data.username) {
        localStorage.setItem("username", res.data.username);
      }
      setEditMsg({ text: "Profile updated successfully! ✅", type: "success" });
      fetchProfile();
      setTimeout(() => setShowEditModal(false), 1200);
    } catch (err: any) {
      const msg = err?.response?.data?.error || "Failed to update profile";
      setEditMsg({ text: msg, type: "error" });
    } finally {
      setEditLoading(false);
    }
  };

  const getMemberBadge = () => {
    const s = profile.total_searches;
    if (s >= 100) return { label: "🏆 Legend", cls: "badge-legend", next: null, progress: 100 };
    if (s >= 50) return { label: "💎 Diamond", cls: "badge-diamond", next: 100, progress: ((s - 50) / 50) * 100 };
    if (s >= 20) return { label: "🥇 Gold", cls: "badge-gold", next: 50, progress: ((s - 20) / 30) * 100 };
    if (s >= 10) return { label: "🥈 Silver", cls: "badge-silver", next: 20, progress: ((s - 10) / 10) * 100 };
    return { label: "🥉 Bronze", cls: "badge-bronze", next: 10, progress: (s / 10) * 100 };
  };

  const badge = getMemberBadge();

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <div className="profile-container">

          {/* Left Card */}
          <div className="profile-card">
            <div className="profile-avatar-wrapper">
              <img src={profile.profile_image} alt="Profile" className="profile-image" />
              <span className="online-indicator"></span>
            </div>
            <h2>{profile.username}</h2>
            <p className="profile-email">{profile.email}</p>
            <span className={`member-badge ${badge.cls}`}>{badge.label}</span>

            {badge.next && (
              <div className="badge-progress-section">
                <div className="badge-progress-bar">
                  <div className="badge-progress-fill" style={{ width: `${badge.progress}%` }}></div>
                </div>
                <span className="badge-progress-text">
                  {profile.total_searches} / {badge.next} searches to next tier
                </span>
              </div>
            )}

            <div className="profile-bio-section">
              <p className="profile-bio">"{profile.bio}"</p>
            </div>
            <button className="edit-btn" onClick={openEditModal}>✏️ Edit Profile</button>
          </div>

          {/* Right Details */}
          <div className="profile-details">

            {/* Account Info */}
            <div className="info-card">
              <h3>📋 Account Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Username</span>
                  <span className="info-value">{profile.username}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Email</span>
                  <span className="info-value">{profile.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Member Since</span>
                  <span className="info-value">{profile.joined}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Favorite AI Model</span>
                  <span className="info-value">{profile.favorite_model}</span>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="profile-stats-row">
              <div className="stat-box"><div className="stat-icon">🔍</div><h4>Searches</h4><h2>{profile.total_searches}</h2></div>
              <div className="stat-box"><div className="stat-icon">📄</div><h4>Reports</h4><h2>{profile.reports}</h2></div>
              <div className="stat-box"><div className="stat-icon">✨</div><h4>AI Model</h4><h2>{profile.favorite_model}</h2></div>
            </div>

            {/* Model Preferences */}
            {modelStats.length > 0 && (
              <div className="info-card">
                <h3>🤖 Model Usage</h3>
                <div className="model-pref-list">
                  {modelStats.map((item: any, idx: number) => {
                    const total = modelStats.reduce((a: number, b: any) => a + b.count, 0);
                    const pct = Math.round((item.count / total) * 100);
                    return (
                      <div className="model-pref-item" key={idx}>
                        <div className="model-pref-info">
                          <span className="model-pref-name">{item.model}</span>
                          <span className="model-pref-count">{item.count} searches ({pct}%)</span>
                        </div>
                        <div className="model-pref-bar">
                          <div className="model-pref-fill" style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Top Keywords */}
            {topKeywords.length > 0 && (
              <div className="info-card">
                <h3>🏷️ Most Searched Keywords</h3>
                <div className="profile-tags">
                  {topKeywords.map((item: any, idx: number) => (
                    <span className="profile-tag" key={idx}>{item.keyword} <small>×{item.count}</small></span>
                  ))}
                </div>
              </div>
            )}

            {/* Activity Timeline */}
            <div className="info-card activity-card">
              <h3>📅 Recent Activity</h3>
              {recentSearches.length > 0 ? (
                <div className="activity-timeline">
                  {recentSearches.map((item: any, index: number) => (
                    <div className="timeline-item" key={item.id || index}>
                      <div className="timeline-dot"></div>
                      <div className="timeline-content">
                        <div className="timeline-left">
                          <span className="timeline-keyword">{item.keyword}</span>
                          <span className="timeline-model-tag">{item.model_used || "Gemini"}</span>
                        </div>
                        <span className="timeline-date">
                          {new Date(item.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-activity">No activity yet. Start searching!</p>
              )}
            </div>
          </div>
        </div>

        {/* Edit Profile Modal */}
        {showEditModal && (
          <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
            <div className="edit-modal" onClick={(e) => e.stopPropagation()}>
              <div className="edit-modal-header">
                <h3>✏️ Edit Profile</h3>
                <button className="modal-close-x" onClick={() => setShowEditModal(false)}>✕</button>
              </div>

              {editMsg.text && (
                <div className={`edit-toast ${editMsg.type}`}>
                  {editMsg.type === "success" ? "✅" : "⚠️"} {editMsg.text}
                </div>
              )}

              <div className="edit-form">
                <div className="edit-field">
                  <label>Username</label>
                  <input type="text" value={editForm.username}
                    onChange={(e) => setEditForm({ ...editForm, username: e.target.value })} />
                </div>
                <div className="edit-field">
                  <label>Email</label>
                  <input type="email" value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                </div>
                <div className="edit-field">
                  <label>Bio</label>
                  <textarea value={editForm.bio} rows={3}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    placeholder="Tell us about yourself..." />
                </div>
                <div className="edit-actions">
                  <button className="edit-save-btn" onClick={saveProfile} disabled={editLoading}>
                    {editLoading ? "Saving..." : "Save Changes"}
                  </button>
                  <button className="edit-cancel-btn" onClick={() => setShowEditModal(false)}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;