import React from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import { useGetDocumentsQuery, useDeleteDocumentMutation } from "../store/documentsApi";

const FileIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>);
const UploadIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>);
const TrashIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>);
const ChatIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>);

const formatSize = (bytes) => bytes < 1024 * 1024
  ? `${(bytes / 1024).toFixed(1)} KB`
  : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const StatusBadge = ({ status }) => {
  const config = {
    ready: { label: "Ready", style: { background: "var(--success-light)", color: "#15803D" } },
    processing: { label: "Processing...", style: { background: "#FEF9C3", color: "#854D0E" } },
    pending: { label: "Pending", style: { background: "#F4F4F5", color: "#71717A" } },
    failed: { label: "Failed", style: { background: "var(--danger-light)", color: "var(--danger)" } },
  };
  const { label, style } = config[status] || config.pending;
  return <span className="doc-badge" style={style}>{label}</span>;
};

const Documents = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetDocumentsQuery();
  const [deleteDocument, { isLoading: isDeleting }] = useDeleteDocumentMutation();

  const documents = data?.documents || [];

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Delete this document? This cannot be undone.")) return;
    await deleteDocument(id);
  };

  return (
    <AppLayout>
      <div className="page-header-row">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>My documents</h1>
          <p>{documents.length} document{documents.length !== 1 ? "s" : ""} uploaded</p>
        </div>
        <button className="btn-accent" onClick={() => navigate("/upload")}
          style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <UploadIcon /> Upload
        </button>
      </div>

      {isLoading && (
        <div style={{ textAlign: "center", padding: 64, color: "var(--text-muted)", fontSize: 14 }}>
          Loading documents...
        </div>
      )}

      {isError && (
        <div className="error-msg">Failed to load documents. Please refresh.</div>
      )}

      {!isLoading && !isError && documents.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><FileIcon /></div>
            <h3>No documents yet</h3>
            <p>Upload a PDF, DOCX, or TXT file to get started</p>
            <button className="btn-accent" onClick={() => navigate("/upload")}>
              Upload document
            </button>
          </div>
        </div>
      )}

      {documents.length > 0 && (
        <div className="doc-list">
          {documents.map((doc) => (
            <div
              key={doc._id}
              className="doc-item"
              onClick={() => doc.status === "ready" && navigate(`/documents/${doc._id}/chat`)}
              style={{ cursor: doc.status === "ready" ? "pointer" : "default" }}
            >
              <div className="doc-icon"><FileIcon /></div>
              <div className="doc-info">
                <div className="doc-name">{doc.name}</div>
                <div className="doc-meta">
                  {doc.fileType.toUpperCase()} · {formatSize(doc.fileSize)} · {formatDate(doc.createdAt)}
                  {doc.chunkCount > 0 && ` · ${doc.chunkCount} chunks`}
                </div>
              </div>

              <StatusBadge status={doc.status} />

              <div style={{ display: "flex", gap: 6, marginLeft: 8 }}>
                {doc.status === "ready" && (
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/documents/${doc._id}/chat`); }}
                    style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", background: "var(--accent-light)", color: "var(--accent)", border: "none", borderRadius: "var(--radius-md)", fontSize: 12, fontWeight: 500, cursor: "pointer" }}
                  >
                    <ChatIcon /> Ask
                  </button>
                )}
                <button
                  onClick={(e) => handleDelete(e, doc._id)}
                  disabled={isDeleting}
                  style={{ display: "flex", alignItems: "center", padding: "5px 8px", background: "var(--danger-light)", color: "var(--danger)", border: "none", borderRadius: "var(--radius-md)", cursor: "pointer" }}
                >
                  <TrashIcon />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default Documents;
