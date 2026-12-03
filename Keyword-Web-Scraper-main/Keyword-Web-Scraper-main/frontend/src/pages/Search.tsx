import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import "../styles/search.css";

function Search() {
  const [keyword, setKeyword] = useState("");
  const [model, setModel] = useState(() => localStorage.getItem("defaultModel") || "Gemini");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [searchMeta, setSearchMeta] = useState<any>(null);
  const [recentSearches, setRecentSearches] = useState<any[]>([]);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("summary");

  useEffect(() => { fetchRecent(); }, []);

  const fetchRecent = async () => {
    try { const res = await api.get("history/"); setRecentSearches(res.data.slice(0, 8)); }
    catch { /* ignore */ }
  };

  const searchKeyword = async () => {
    if (!keyword.trim()) { setError("Please enter a keyword to search"); return; }
    try {
      setLoading(true); setSummary(""); setContent(""); setImages([]);
      setError(""); setSearchMeta(null); setShowContent(false);
      const response = await api.post("search/", { keyword, model });
      setSummary(response.data.summary || "");
      setContent(response.data.content || "");
      setImages(response.data.images || []);
      setSearchMeta({
        processingTime: response.data.processing_time,
        contentWords: response.data.content_word_count,
        summaryWords: response.data.summary_word_count,
        model: response.data.model,
      });
      setActiveTab("summary");
      fetchRecent();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Something went wrong. Please try again.");
    } finally { setLoading(false); }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadFromHistory = (item: any) => {
    setKeyword(item.keyword);
    setSummary(item.summary || "");
    setContent(item.scraped_content || "");
    setImages([]);
    setSearchMeta({
      model: item.model_used || "Gemini",
      contentWords: item.word_count || 0,
      summaryWords: item.summary ? item.summary.split(" ").length : 0,
      processingTime: null,
    });
    setShowContent(false); setError("");
    setActiveTab("summary");
  };

  const models = [
    { id: "Gemini", icon: "✨", label: "Gemini", desc: "Structured" },
    { id: "OpenAI", icon: "🤖", label: "GPT", desc: "Conversational" },
    { id: "Grok", icon: "⚡", label: "Grok", desc: "Fast & Direct" },
    { id: "Claude", icon: "🧠", label: "Claude", desc: "Deep Analysis" },
    { id: "Ollama", icon: "🦙", label: "Ollama", desc: "Technical" },
  ];

  const suggestions = [
    "Artificial Intelligence",
    "Space Exploration",
    "Quantum Computing",
    "Climate Change",
    "Blockchain",
    "Neural Networks",
    "Cybersecurity",
    "Biotechnology",
  ];

  const getModelColor = (modelName: string) => {
    const map: Record<string, string> = {
      Gemini: "var(--color-gemini)",
      OpenAI: "var(--color-gpt)",
      Grok: "var(--color-grok)",
      Claude: "var(--color-claude)",
      Ollama: "var(--color-ollama)",
    };
    return map[modelName] || "var(--accent-violet)";
  };

  const tabs = [
    { id: "summary", icon: "✨", label: "Summary" },
    { id: "images", icon: "🖼️", label: "Images", count: images.length },
    { id: "source", icon: "📄", label: "Source" },
    { id: "stats", icon: "📊", label: "Stats" },
  ];

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <div className="search-layout">

          {/* Main Area */}
          <div className="search-main">

            {/* Hero Search */}
            <div className="search-hero">
              {/* Floating Particles */}
              <div className="hero-particle p1"></div>
              <div className="hero-particle p2"></div>
              <div className="hero-particle p3"></div>
              <div className="hero-particle p4"></div>
              <div className="search-hero-bg"></div>
              <div className="search-hero-content">
                <h1>🔍 AI-Powered Search</h1>
                <p>Enter any topic and get intelligent insights powered by multiple AI models</p>

                {/* Search Input */}
                <div className="search-input-group">
                  <div className="search-input-box">
                    <span className="si-icon">🔍</span>
                    <input type="text"
                      placeholder="Search anything... (e.g., Artificial Intelligence, Space Exploration)"
                      value={keyword}
                      onChange={(e) => { setKeyword(e.target.value); if (error) setError(""); }}
                      onKeyDown={(e) => { if (e.key === "Enter") searchKeyword(); }}
                    />
                  </div>
                  <button onClick={searchKeyword} disabled={loading} className="search-go-btn">
                    {loading ? (<><span className="go-spinner"></span></>) : "Search →"}
                  </button>
                </div>

                {/* Model Selector */}
                <div className="model-selector">
                  {models.map((m) => (
                    <button key={m.id}
                      className={`model-pill ${model === m.id ? "selected" : ""}`}
                      data-model={m.id}
                      onClick={() => setModel(m.id)} type="button">
                      <span className="mp-icon">{m.icon}</span>
                      <div className="mp-info">
                        <span className="mp-name">{m.label}</span>
                        <span className="mp-desc">{m.desc}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Suggestion Chips */}
                <div className="suggestion-chips">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      className="suggestion-chip"
                      onClick={() => setKeyword(s)}
                      type="button"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Error */}
            {error && <div className="search-error"><span>⚠️</span> {error}</div>}

            {/* Loading — Animated Pipeline */}
            {loading && (
              <div className="search-loading-card">
                <div className="pipeline-loader">
                  <div className="pipeline-step step-active" data-color="cyan">
                    <div className="pipeline-circle">
                      <span>🌐</span>
                    </div>
                    <span className="pipeline-label">Scraping</span>
                  </div>
                  <div className="pipeline-connector">
                    <div className="connector-flow"></div>
                  </div>
                  <div className="pipeline-step step-pending" data-color="violet">
                    <div className="pipeline-circle">
                      <span>🧠</span>
                    </div>
                    <span className="pipeline-label">Analyzing</span>
                  </div>
                  <div className="pipeline-connector">
                    <div className="connector-flow delay-2"></div>
                  </div>
                  <div className="pipeline-step step-pending" data-color="pink">
                    <div className="pipeline-circle">
                      <span>✨</span>
                    </div>
                    <span className="pipeline-label">Generating</span>
                  </div>
                </div>
                <h3>Analyzing with {model}...</h3>
                <p>Scraping the web and generating intelligent insights</p>
              </div>
            )}

            {/* Results — Tabbed Interface */}
            {searchMeta && summary && (
              <div className="results-section">

                {/* Tab Bar */}
                <div className="results-tab-bar">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      className={`result-tab ${activeTab === tab.id ? "active" : ""}`}
                      onClick={() => setActiveTab(tab.id)}
                      type="button"
                    >
                      <span className="tab-icon">{tab.icon}</span>
                      <span className="tab-label">{tab.label}</span>
                      {tab.count !== undefined && tab.count > 0 && (
                        <span className="tab-count">{tab.count}</span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="tab-content-wrapper">

                  {/* Summary Tab */}
                  {activeTab === "summary" && (
                    <div className="tab-panel summary-panel">
                      <div className="insights-card">
                        <div className="insights-header">
                          <div className="insights-title">
                            <h3>🤖 AI Generated Insights</h3>
                            <span className="insights-keyword">Keyword: {keyword}</span>
                          </div>
                          <div className="insights-actions">
                            <button className="ia-btn copy" onClick={copyToClipboard}>
                              {copied ? "✅ Copied!" : "📋 Copy"}
                            </button>
                            <span className="ia-model-badge" style={{ background: getModelColor(model) }}>
                              {model}
                            </span>
                          </div>
                        </div>

                        {images.length > 0 && (
                          <div className="images-gallery" style={{padding: '10px 24px 0 24px'}}>
                            {images.map((url, idx) => {
                              return (
                                <div key={idx} className="gallery-item" onClick={() => setLightboxImg(url)}>
                                  <img 
                                    src={url} 
                                    alt={`${keyword} ${idx + 1}`}
                                    referrerPolicy="no-referrer"
                                    onError={(e) => { 
                                      const img = e.currentTarget;
                                      img.onerror = null; 
                                      img.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80";
                                    }} 
                                  />
                                  <div className="gallery-overlay">
                                    <span>🔍 View</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div className="insights-body">
                          {summary.split("\n\n").map((paragraph, idx) => (
                            <p key={idx} className="insight-paragraph">
                              {paragraph}
                            </p>
                          ))}
                        </div>
                        <div className="insights-footer">
                          <span>✅ Analysis Complete</span>
                          <span>{new Date().toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Images Tab */}
                  {activeTab === "images" && (
                    <div className="tab-panel images-panel">
                      {images.length > 0 ? (
                        <div className="images-section">
                          <div className="images-section-header">
                            <h3>🖼 Related Images</h3>
                            <span className="image-count-badge">{images.length} found</span>
                          </div>
                          <div className="images-gallery">
                            {images.map((url, idx) => {
                              return (
                                <div key={idx} className="gallery-item" onClick={() => setLightboxImg(url)}>
                                  <img 
                                    src={url} 
                                    alt={`${keyword} ${idx + 1}`}
                                    referrerPolicy="no-referrer"
                                    onError={(e) => { 
                                      const img = e.currentTarget;
                                      img.onerror = null; // Prevent infinite loop if Unsplash also fails
                                      img.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80";
                                    }} 
                                  />
                                  <div className="gallery-overlay">
                                    <span>🔍 View</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="empty-tab">
                          <span className="empty-tab-icon">🖼️</span>
                          <p>No images found for this search</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Source Tab */}
                  {activeTab === "source" && (
                    <div className="tab-panel source-panel">
                      {content ? (
                        <div className="source-card">
                          <div className="source-header" onClick={() => setShowContent(!showContent)}>
                            <h3>📄 Scraped Source Content</h3>
                            <button className="source-toggle">
                              {showContent ? "▲ Collapse" : "▼ Expand"} ({content.split(" ").length} words)
                            </button>
                          </div>
                          {showContent && (
                            <div className="source-body"><p>{content}</p></div>
                          )}
                          {!showContent && (
                            <div className="source-preview">
                              <p>{content.substring(0, 500)}...</p>
                              <button className="source-expand-btn" onClick={() => setShowContent(true)}>
                                Read Full Source →
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="empty-tab">
                          <span className="empty-tab-icon">📄</span>
                          <p>No source content available</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Stats Tab */}
                  {activeTab === "stats" && (
                    <div className="tab-panel stats-panel">
                      <div className="stats-grid">
                        <div className="stat-card" data-accent="violet">
                          <div className="stat-icon-wrap">🤖</div>
                          <div className="stat-info">
                            <span className="stat-label">AI Model</span>
                            <strong className="stat-value">{searchMeta.model}</strong>
                          </div>
                        </div>
                        {searchMeta.processingTime && (
                          <div className="stat-card" data-accent="cyan">
                            <div className="stat-icon-wrap">⏱️</div>
                            <div className="stat-info">
                              <span className="stat-label">Processing Time</span>
                              <strong className="stat-value">{searchMeta.processingTime}s</strong>
                            </div>
                          </div>
                        )}
                        <div className="stat-card" data-accent="pink">
                          <div className="stat-icon-wrap">📝</div>
                          <div className="stat-info">
                            <span className="stat-label">Summary Words</span>
                            <strong className="stat-value">{searchMeta.summaryWords}</strong>
                          </div>
                        </div>
                        <div className="stat-card" data-accent="emerald">
                          <div className="stat-icon-wrap">📄</div>
                          <div className="stat-info">
                            <span className="stat-label">Source Words</span>
                            <strong className="stat-value">{searchMeta.contentWords}</strong>
                          </div>
                        </div>
                        {images.length > 0 && (
                          <div className="stat-card" data-accent="amber">
                            <div className="stat-icon-wrap">🖼️</div>
                            <div className="stat-info">
                              <span className="stat-label">Images Found</span>
                              <strong className="stat-value">{images.length}</strong>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}
          </div>

          {/* History Sidebar */}
          <div className="history-sidebar">
            <div className="hs-header">
              <h3>🕐 History</h3>
              <span className="hs-count">{recentSearches.length}</span>
            </div>
            {recentSearches.length > 0 ? (
              <div className="hs-list">
                {recentSearches.map((item: any, idx: number) => (
                  <div
                    className="hs-item"
                    key={item.id || idx}
                    onClick={() => loadFromHistory(item)}
                    data-model={item.model_used || "Gemini"}
                  >
                    <div className="hs-item-keyword">{item.keyword}</div>
                    <div className="hs-item-bottom">
                      <span className="hs-model">{item.model_used || "Gemini"}</span>
                      <span className="hs-date">{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="hs-empty"><p>🔍</p><span>No searches yet</span></div>
            )}
          </div>
        </div>

        {/* Lightbox */}
        {lightboxImg && (
          <div className="lightbox-overlay" onClick={() => setLightboxImg(null)}>
            <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
              <button className="lightbox-close" onClick={() => setLightboxImg(null)}>✕</button>
              <img 
                src={lightboxImg} 
                alt="Full size" 
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  img.onerror = null;
                  img.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80";
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Search;