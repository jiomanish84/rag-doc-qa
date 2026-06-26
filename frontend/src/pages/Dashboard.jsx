import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import { useGetDocumentsQuery } from "../store/documentsApi";

const UploadIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>);
const FileIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>);
const ChatIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>);

const formatSize = (bytes) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const { data, isLoading } = useGetDocumentsQuery();

  const documents = data?.documents || [];
  const readyDocs = documents.filter((d) => d.status === "ready");
  const totalSize = documents.reduce((acc, d) => acc + (d.fileSize || 0), 0);
  const firstName = user?.email?.split("@")[0] || "there";

  return (
    <AppLayout>
      <div className="page-header-row">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Good morning, {firstName} 👋</h1>
          <p>Here's what's happening with your documents</p>
        </div>
        <button className="btn-accent" onClick={() => navigate("/upload")}
          style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <UploadIcon /> Upload document
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Documents</div>
          <div className="stat-value">{isLoading ? "—" : documents.length}</div>
          <div className="stat-sub">uploaded</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Ready to query</div>
          <div className="stat-value">{isLoading ? "—" : readyDocs.length}</div>
          <div className="stat-sub">processed</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Storage used</div>
          <div className="stat-value" style={{ fontSize: 20 }}>{isLoading ? "—" : formatSize(totalSize)}</div>
          <div className="stat-sub">of 5 GB free</div>
        </div>
      </div>

      {/* Recent documents */}
      <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>Recent documents</h2>
        {documents.length > 0 && (
          <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => navigate("/documents")}>
            View all →
          </button>
        )}
      </div>

      {documents.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><FileIcon /></div>
            <h3>No documents yet</h3>
            <p>Upload a PDF, DOCX, or TXT file to start asking questions</p>
            <button className="btn-accent" onClick={() => navigate("/upload")}>Upload your first document</button>
          </div>
        </div>
      ) : (
        <div className="doc-list">
          {documents.slice(0, 5).map((doc) => (
            <div key={doc._id} className="doc-item"
              onClick={() => doc.status === "ready" && navigate(`/documents/${doc._id}/chat`)}
              style={{ cursor: doc.status === "ready" ? "pointer" : "default" }}>
              <div className="doc-icon"><FileIcon /></div>
              <div className="doc-info">
                <div className="doc-name">{doc.name}</div>
                <div className="doc-meta">{doc.fileType.toUpperCase()} · {formatSize(doc.fileSize)}</div>
              </div>
              <span className="doc-badge" style={
                doc.status === "ready" ? { background: "var(--success-light)", color: "#15803D" } :
                doc.status === "processing" ? { background: "#FEF9C3", color: "#854D0E" } :
                { background: "var(--danger-light)", color: "var(--danger)" }
              }>
                {doc.status === "ready" ? "Ready" : doc.status === "processing" ? "Processing..." : doc.status}
              </span>
              {doc.status === "ready" && (
                <button onClick={(e) => { e.stopPropagation(); navigate(`/documents/${doc._id}/chat`); }}
                  style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", background: "var(--accent-light)", color: "var(--accent)", border: "none", borderRadius: "var(--radius-md)", fontSize: 12, fontWeight: 500, cursor: "pointer", marginLeft: 8 }}>
                  <ChatIcon /> Ask
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default Dashboard;
