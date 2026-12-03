import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import jsPDF from "jspdf";
import "../styles/reports.css";

function Reports() {
  const [reports, setReports] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const reportsPerPage = 10;

  useEffect(() => { fetchReports(); }, []);

  const fetchReports = async () => {
    try {
      const response = await api.get("history/");
      setReports(response.data);
    } catch (error) { console.error(error); }
  };

  const deleteReport = async (id: number) => {
    if (!window.confirm("Delete this report?")) return;
    try {
      await api.delete(`history/${id}/`);
      fetchReports();
    } catch (error) { console.error(error); }
  };

  const downloadPDF = (report: any) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Web Insight Report", 20, 20);
    doc.setFontSize(12);
    doc.text(`Keyword: ${report.keyword}`, 20, 35);
    doc.text(`Model: ${report.model_used || "Gemini"}`, 20, 43);
    doc.text(`Date: ${new Date(report.created_at).toLocaleString()}`, 20, 51);
    doc.text(`Words: ${report.word_count || 0}`, 20, 59);
    doc.line(20, 64, 190, 64);
    const text = doc.splitTextToSize(report.summary, 170);
    doc.text(text, 20, 72);
    doc.save(`${report.keyword}.pdf`);
  };

  const exportCSV = () => {
    const headers = ["ID", "Keyword", "Model", "Words", "Date", "Summary"];
    const rows = reports.map((r: any) => [
      r.id,
      `"${r.keyword}"`,
      r.model_used || "Gemini",
      r.word_count || 0,
      new Date(r.created_at).toLocaleString(),
      `"${(r.summary || "").replace(/"/g, '""').slice(0, 200)}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r: any) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reports.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredReports = reports
    .filter((r: any) =>
      r.keyword.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.summary.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a: any, b: any) => {
      if (sortOrder === "newest") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });

  const indexOfLast = currentPage * reportsPerPage;
  const indexOfFirst = indexOfLast - reportsPerPage;
  const currentReports = filteredReports.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredReports.length / reportsPerPage);

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="main-content">
        <Navbar />

        <div className="reports-header">
          <div>
            <h2>📄 Reports</h2>
            <p className="reports-subtitle">{reports.length} total reports generated</p>
          </div>
          {reports.length > 0 && (
            <button className="csv-btn" onClick={exportCSV}>📥 Export CSV</button>
          )}
        </div>

        <div className="report-controls">
          <input type="text" placeholder="🔍 Search reports..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} />
          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {currentReports.length > 0 ? (
          <div className="report-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Keyword</th>
                  <th>Model</th>
                  <th>Words</th>
                  <th>Summary</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentReports.map((report: any) => (
                  <tr key={report.id}>
                    <td><span className="report-id">#{report.id}</span></td>
                    <td><strong>{report.keyword}</strong></td>
                    <td><span className="report-model-tag">{report.model_used || "Gemini"}</span></td>
                    <td>{report.word_count || "—"}</td>
                    <td>{report.summary?.slice(0, 80)}...</td>
                    <td>{new Date(report.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="action-btns">
                        <button className="view-btn" onClick={() => setSelectedReport(report)}>👁 View</button>
                        <button className="pdf-btn" onClick={() => downloadPDF(report)}>📄 PDF</button>
                        <button className="delete-btn" onClick={() => deleteReport(report.id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="reports-empty">
            <div className="empty-icon">📋</div>
            <h3>No Reports Yet</h3>
            <p>Your search reports will appear here once you start searching.</p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>← Previous</button>
            <span>Page {currentPage} of {totalPages}</span>
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>Next →</button>
          </div>
        )}

        {/* Enhanced Modal */}
        {selectedReport && (
          <div className="modal-overlay" onClick={() => setSelectedReport(null)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>📋 {selectedReport.keyword}</h3>
                <button className="modal-close" onClick={() => setSelectedReport(null)}>✕</button>
              </div>
              <div className="modal-meta">
                <span className="modal-meta-item">🤖 {selectedReport.model_used || "Gemini"}</span>
                <span className="modal-meta-item">📅 {new Date(selectedReport.created_at).toLocaleString()}</span>
                <span className="modal-meta-item">📝 {selectedReport.word_count || 0} words</span>
              </div>
              <div className="modal-section">
                <h4>AI Generated Insights</h4>
                <pre className="modal-summary">{selectedReport.summary}</pre>
              </div>
              {selectedReport.scraped_content && (
                <div className="modal-section">
                  <h4>Scraped Source Content</h4>
                  <p className="modal-content">{selectedReport.scraped_content.slice(0, 2000)}</p>
                </div>
              )}
              <div className="modal-actions">
                <button className="pdf-btn" onClick={() => downloadPDF(selectedReport)}>📄 Download PDF</button>
                <button className="modal-close-btn" onClick={() => setSelectedReport(null)}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
