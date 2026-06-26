import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import { useUploadDocumentMutation } from "../store/documentsApi";

const UploadIcon = () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>);
const FileIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>);
const XIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>);
const CheckIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>);

const ALLOWED_TYPES = {
  "application/pdf": true,
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": true,
  "text/plain": true,
};

const formatSize = (bytes) => bytes < 1024 * 1024
  ? `${(bytes / 1024).toFixed(1)} KB`
  : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const Upload = () => {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef();
  const navigate = useNavigate();

  const [uploadDocument, { isLoading, isSuccess, isError, error }] = useUploadDocumentMutation();

  const handleFile = (f) => {
    if (!f) return;
    if (!ALLOWED_TYPES[f.type]) { setErrorMsg("Only PDF, DOCX, and TXT files are supported."); return; }
    if (f.size > 10 * 1024 * 1024) { setErrorMsg("File must be under 10 MB."); return; }
    setErrorMsg("");
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    try {
      await uploadDocument(file).unwrap();
      setTimeout(() => navigate("/documents"), 1800);
    } catch (err) {
      setErrorMsg(err?.data?.message || "Upload failed. Please try again.");
    }
  };

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Upload document</h1>
        <p>PDF, DOCX, or TXT — up to 10 MB. Text is extracted and indexed automatically.</p>
      </div>

      <div style={{ maxWidth: 560 }}>

        {/* Idle — show dropzone */}
        {!isLoading && !isSuccess && (
          <>
            <div
              className={`upload-zone${dragging ? " dragging" : ""}`}
              onClick={() => inputRef.current.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <input ref={inputRef} type="file" accept=".pdf,.docx,.txt"
                style={{ display: "none" }}
                onChange={(e) => handleFile(e.target.files[0])} />
              <div className="upload-icon"><UploadIcon /></div>
              <h3>Drop your file here</h3>
              <p>or <span>browse to choose</span> a file</p>
            </div>

            {(errorMsg || isError) && (
              <div className="error-msg" style={{ marginTop: 12 }}>
                {errorMsg || error?.data?.message || "Upload failed"}
              </div>
            )}

            {file && (
              <div className="doc-item" style={{ marginTop: 12, cursor: "default" }}>
                <div className="doc-icon"><FileIcon /></div>
                <div className="doc-info">
                  <div className="doc-name">{file.name}</div>
                  <div className="doc-meta">{formatSize(file.size)}</div>
                </div>
                <button onClick={() => setFile(null)}
                  style={{ background: "none", border: "none", color: "var(--text-muted)", padding: 4, cursor: "pointer" }}>
                  <XIcon />
                </button>
              </div>
            )}

            <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
              <button className="btn-secondary" onClick={() => navigate("/documents")}>Cancel</button>
              <button className="btn-accent" disabled={!file} onClick={handleUpload}>
                Upload & process
              </button>
            </div>
          </>
        )}

        {/* Uploading / processing */}
        {isLoading && (
          <div className="card" style={{ textAlign: "center", padding: 48 }}>
            <div style={{
              width: 44, height: 44,
              border: "3px solid var(--accent)",
              borderTopColor: "transparent",
              borderRadius: "50%",
              margin: "0 auto 16px",
              animation: "spin 0.8s linear infinite"
            }} />
            <p style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>
              Uploading & processing...
            </p>
            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Extracting text, chunking, generating embeddings
            </p>
          </div>
        )}

        {/* Success */}
        {isSuccess && (
          <div className="card" style={{ textAlign: "center", padding: 48 }}>
            <div style={{
              width: 48, height: 48,
              background: "var(--success-light)",
              borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px",
              color: "var(--success)"
            }}>
              <CheckIcon />
            </div>
            <p style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4 }}>
              Document uploaded!
            </p>
            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Processing in background — redirecting to documents...
            </p>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </AppLayout>
  );
};

export default Upload;
