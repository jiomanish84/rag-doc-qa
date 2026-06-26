import React from "react";
import { useNavigate } from "react-router-dom";

const FileIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>);
const SearchIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>);
const ZapIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>);
const LogoIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>);

const Landing = () => {
  const navigate = useNavigate();
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-logo">
          <div className="landing-logo-icon"><LogoIcon /></div>
          <span style={{ fontSize: 15, fontWeight: 600 }}>DocQA</span>
        </div>
        <div className="landing-nav-links">
          <button className="btn-ghost" onClick={() => navigate("/login")}>Log in</button>
          <button className="btn-hero-primary" style={{ padding: "7px 16px", fontSize: 13 }} onClick={() => navigate("/signup")}>Get started</button>
        </div>
      </nav>

      <div className="landing-hero">
        <div className="hero-badge">
          <span>✦</span> Powered by RAG + Gemini
        </div>
        <h1>Ask anything about<br /><span>your documents</span></h1>
        <p>Upload PDFs, contracts, manuals, or notes — and get precise answers with citations back to the source. No more manual searching.</p>
        <div className="hero-actions">
          <button className="btn-hero-primary" onClick={() => navigate("/signup")}>Start for free</button>
          <button className="btn-hero-secondary" onClick={() => navigate("/login")}>Sign in</button>
        </div>
      </div>

      <div className="landing-features">
        {[
          { Icon: FileIcon, title: "Upload any document", desc: "Support for PDF, DOCX, and TXT files. Upload once, query forever." },
          { Icon: SearchIcon, title: "Semantic search", desc: "Finds relevant content by meaning, not just keywords. Powered by vector embeddings." },
          { Icon: ZapIcon, title: "Cited answers", desc: "Every answer links back to the exact paragraph in your document." },
        ].map(({ Icon, title, desc }) => (
          <div className="feature-card" key={title}>
            <div className="feature-icon"><Icon /></div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Landing;
