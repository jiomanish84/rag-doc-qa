import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";

const SendIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>);
const BackIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>);
const FileIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>);

const SAMPLE_MESSAGES = [
  { role: "ai", text: "Hello! I've processed this document and I'm ready to answer questions. What would you like to know?", citation: null },
];

const Chat = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState(SAMPLE_MESSAGES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const question = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: question, citation: null }]);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setMessages((prev) => [...prev, {
      role: "ai",
      text: "This is a placeholder response. The RAG pipeline will be connected in Phase 3 — you'll get real answers from your document with source citations.",
      citation: "Page 3, paragraph 2",
    }]);
    setLoading(false);
  };

  const handleKeyDown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } };

  return (
    <AppLayout>
      <div style={{ marginBottom: 20 }}>
        <button className="btn-secondary" onClick={() => navigate("/documents")} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <BackIcon /> Back to documents
        </button>
      </div>

      <div className="chat-layout">
        <div className="chat-sidebar-panel">
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <div className="doc-icon" style={{ width: 32, height: 32 }}><FileIcon /></div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>document-{id}.pdf</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Ready</div>
              </div>
            </div>
            <div className="divider" />
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
              <div style={{ marginBottom: 6 }}><strong style={{ color: "var(--text-secondary)" }}>Chunks:</strong> —</div>
              <div><strong style={{ color: "var(--text-secondary)" }}>Size:</strong> —</div>
            </div>
          </div>

          <div className="card" style={{ padding: 16, marginTop: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 10 }}>Suggested questions</div>
            {["What is this document about?", "Summarize the key points", "What are the main conclusions?"].map((q) => (
              <button key={q} onClick={() => setInput(q)} style={{ display: "block", width: "100%", textAlign: "left", background: "var(--bg-hover)", border: "none", borderRadius: "var(--radius-md)", padding: "7px 10px", fontSize: 12, color: "var(--text-secondary)", marginBottom: 6, cursor: "pointer" }}>
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="chat-main">
          <div className="chat-header">
            <div className="doc-icon" style={{ width: 28, height: 28 }}><FileIcon /></div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>document-{id}.pdf</div>
              <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Ask anything about this document</div>
            </div>
          </div>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div className="message-bubble">{msg.text}</div>
                {msg.citation && <span className="message-citation">📎 {msg.citation}</span>}
              </div>
            ))}
            {loading && (
              <div className="message ai">
                <div className="message-bubble" style={{ color: "var(--text-muted)" }}>Thinking...</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="chat-input-area">
            <textarea
              className="chat-input"
              placeholder="Ask a question about this document..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            />
            <button className="send-btn" onClick={handleSend} disabled={!input.trim() || loading}>
              <SendIcon />
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Chat;
