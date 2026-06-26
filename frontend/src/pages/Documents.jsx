import React from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";

const FileIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>);
const UploadIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>);

const Documents = () => {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="page-header-row">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>My documents</h1>
          <p>All your uploaded documents in one place</p>
        </div>
        <button className="btn-accent" onClick={() => navigate("/upload")} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <UploadIcon /> Upload
        </button>
      </div>

      <div className="card">
        <div className="empty-state">
          <div className="empty-icon"><FileIcon /></div>
          <h3>No documents yet</h3>
          <p>Upload a document to get started — PDF, DOCX, or TXT supported</p>
          <button className="btn-accent" onClick={() => navigate("/upload")}>Upload document</button>
        </div>
      </div>
    </AppLayout>
  );
};

export default Documents;
