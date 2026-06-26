import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";

const UploadIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>);
const FileIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>);

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const firstName = user?.email?.split("@")[0] || "there";

  return (
    <AppLayout>
      <div className="page-header-row">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Good morning, {firstName} 👋</h1>
          <p>Here's what's happening with your documents</p>
        </div>
        <button className="btn-accent" onClick={() => navigate("/upload")} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <UploadIcon /> Upload document
        </button>
      </div>

      <div className="stats-grid">
        {[
          { label: "Documents", value: "0", sub: "uploaded" },
          { label: "Questions asked", value: "0", sub: "total" },
          { label: "Storage used", value: "0 MB", sub: "of 5 GB free" },
        ].map(({ label, value, sub }) => (
          <div className="stat-card" key={label}>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-sub">{sub}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="empty-state">
          <div className="empty-icon"><FileIcon /></div>
          <h3>No documents yet</h3>
          <p>Upload a PDF, DOCX, or TXT file to start asking questions</p>
          <button className="btn-accent" onClick={() => navigate("/upload")}>Upload your first document</button>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
