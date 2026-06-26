import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";

const UploadIcon = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>);
const FileIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>);
const XIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>);

const Upload = () => {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();
  const navigate = useNavigate();

  const handleFile = (f) => {
    if (!f) return;
    const allowed = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain"];
    if (!allowed.includes(f.type)) { alert("Only PDF, DOCX, and TXT files are supported."); return; }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const formatSize = (bytes) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Upload document</h1>
        <p>Supported formats: PDF, DOCX, TXT — up to 10 MB</p>
      </div>

      <div style={{ maxWidth: 560 }}>
        <div
          className={`upload-zone${dragging ? " dragging" : ""}`}
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input ref={inputRef} type="file" accept=".pdf,.docx,.txt" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
          <div className="upload-icon"><UploadIcon /></div>
          <h3>Drop your file here</h3>
          <p>or <span>browse to choose</span> a file</p>
        </div>

        {file && (
          <div className="doc-item" style={{ marginTop: 12, cursor: "default" }}>
            <div className="doc-icon"><FileIcon /></div>
            <div className="doc-info">
              <div className="doc-name">{file.name}</div>
              <div className="doc-meta">{formatSize(file.size)}</div>
            </div>
            <button onClick={() => setFile(null)} style={{ background: "none", border: "none", color: "var(--text-muted)", padding: 4, borderRadius: 4 }}>
              <XIcon />
            </button>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          <button className="btn-secondary" onClick={() => navigate("/documents")}>Cancel</button>
          <button className="btn-accent" disabled={!file} onClick={() => alert("Upload pipeline coming in Phase 2!")}>
            Upload & process
          </button>
        </div>
      </div>
    </AppLayout>
  );
};

export default Upload;
