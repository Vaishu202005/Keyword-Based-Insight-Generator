import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import SearchChart from "../components/SearchChart";
import PieChart from "../components/PieChart";

import api from "../services/api";
import "../styles/dashboard.css";

function Dashboard() {
  const [username, setUsername] = useState("");
  const [dashboardData, setDashboardData] = useState({
    total_searches: 0,
    reports: 0,
    keywords: 0,
    last_search: "None",
    today_searches: 0,
    total_words_analyzed: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [modelUsage, setModelUsage] = useState<any[]>([]);
  const [topKeywords, setTopKeywords] = useState<any[]>([]);
  const [recentSearches, setRecentSearches] = useState<any[]>([]);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return { text: "Good Morning", emoji: "☀️" };
    if (h < 17) return { text: "Good Afternoon", emoji: "🌤️" };
    return { text: "Good Evening", emoji: "🌙" };
  };

  useEffect(() => {
    const u = localStorage.getItem("username");
    if (u) setUsername(u);
    fetchDashboardData();
    fetchRecentSearches();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const r = await api.get("dashboard/");
      setDashboardData({
        total_searches: r.data.total_searches,
        reports: r.data.reports,
        keywords: r.data.keywords,
        last_search: r.data.last_search,
        today_searches: r.data.today_searches || 0,
        total_words_analyzed: r.data.total_words_analyzed || 0,
      });
      setChartData(r.data.chart_data);
      setModelUsage(
        (r.data.model_usage || []).map((i: any) => ({
          name: i.model_used || "Unknown",
          value: i.count,
        }))
      );
      setTopKeywords(r.data.top_keywords || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchRecentSearches = async () => {
    try {
      const r = await api.get("history/");
      setRecentSearches(r.data.slice(0, 6));
    } catch (e) {
      console.error(e);
    }
  };

  const fmt = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return n.toString();
  };

  const greeting = getGreeting();

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="main-content">
        <Navbar />

        {/* Unified Dashboard Hero Banner */}
        <div className="dashboard-hero-banner">
          <div className="hero-welcome-info">
            <span className="hero-greeting-label">
              {greeting.emoji} {greeting.text}
            </span>
            <h1 className="hero-title">
              Welcome back, <span className="hero-name">{username}</span>
            </h1>
            <p className="hero-desc">
              Access real-time keyword scrapers, analyze metrics, and manage generated insights.
            </p>
            <div className="hero-quick-badges">
              <span className="hero-badge badge-today">
                📅 Today: <strong>{dashboardData.today_searches} searches</strong>
              </span>
              <span className="hero-badge badge-last">
                ⏱ Last Search: <strong>{dashboardData.last_search}</strong>
              </span>
            </div>
            <Link to="/search" className="hero-cta-btn">
              <span>🔍</span> Start Scraper
            </Link>
          </div>

          <div className="hero-inline-stats">
            <div className="inline-stat-card">
              <span className="stat-icon icon-searches">🔍</span>
              <div className="stat-data">
                <h3>{dashboardData.total_searches}</h3>
                <p>Total Searches</p>
              </div>
            </div>
            <div className="inline-stat-card">
              <span className="stat-icon icon-reports">📄</span>
              <div className="stat-data">
                <h3>{dashboardData.reports}</h3>
                <p>Reports Created</p>
              </div>
            </div>
            <div className="inline-stat-card">
              <span className="stat-icon icon-keywords">🏷️</span>
              <div className="stat-data">
                <h3>{dashboardData.keywords}</h3>
                <p>Unique Topics</p>
              </div>
            </div>
            <div className="inline-stat-card">
              <span className="stat-icon icon-words">📊</span>
              <div className="stat-data">
                <h3>{fmt(dashboardData.total_words_analyzed)}</h3>
                <p>Words Analyzed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="charts-row">
          <div className="chart-card chart-line">
            <div className="chart-card-header">
              <h3>📈 Search Activity History</h3>
              <span className="chart-subtitle">Daily frequency of search requests</span>
            </div>
            <div className="chart-wrapper">
              <SearchChart data={chartData} />
            </div>
          </div>
          <div className="chart-card chart-pie">
            <div className="chart-card-header">
              <h3>🤖 AI Model Distribution</h3>
              <span className="chart-subtitle">Different AI model generation share</span>
            </div>
            <div className="chart-wrapper">
              {modelUsage.length > 0 ? (
                <PieChart data={modelUsage} />
              ) : (
                <div className="chart-empty">
                  <span>📊</span>
                  <p>No model usage data available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Row - 2-Column Split */}
        <div className="bottom-row-split">
          {/* Recent Searches */}
          <div className="split-card recent-searches-card">
            <div className="split-card-header">
              <h3>🕐 Recent Searches</h3>
              <Link to="/reports" className="see-all-link">
                View All Reports →
              </Link>
            </div>
            {recentSearches.length > 0 ? (
              <div className="recent-feed">
                {recentSearches.map((item: any, i: number) => (
                  <div className="feed-item" key={item.id || i}>
                    <div className="feed-dot-line">
                      <span className="feed-dot"></span>
                      {i < recentSearches.length - 1 && <span className="feed-line"></span>}
                    </div>
                    <div className="feed-content">
                      <div className="feed-top">
                        <span className="feed-keyword">{item.keyword}</span>
                        <span className="feed-model-tag">{item.model_used || "Gemini"}</span>
                      </div>
                      <span className="feed-date">
                        {new Date(item.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="chart-empty">
                <span>🔍</span>
                <p>No search history found</p>
                <Link to="/search">Create a search now →</Link>
              </div>
            )}
          </div>

          {/* Top Keywords */}
          <div className="split-card keywords-card">
            <div className="split-card-header">
              <h3>🏷️ Trending Keywords</h3>
            </div>
            {topKeywords.length > 0 ? (
              <div className="kw-list">
                {topKeywords.map((item: any, i: number) => {
                  const maxCount = topKeywords[0]?.count || 1;
                  const pct = Math.round((item.count / maxCount) * 100);
                  return (
                    <div className="kw-item" key={i}>
                      <div className="kw-info">
                        <span className="kw-rank">#{i + 1}</span>
                        <span className="kw-text">{item.keyword}</span>
                        <span className="kw-count">{item.count} searches</span>
                      </div>
                      <div className="kw-bar">
                        <div className="kw-bar-fill" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="chart-empty">
                <span>🏷️</span>
                <p>No keywords tracked yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;