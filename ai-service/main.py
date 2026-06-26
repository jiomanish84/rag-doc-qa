import os
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from extractor import extract_text
from chunker import chunk_text
from embedder import init_gemini, generate_embeddings_batch
from vector_store import store_chunks, delete_document_collection

load_dotenv()
init_gemini()

app = FastAPI(title="RAG Document Q&A - AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000")


async def update_document_status(document_id: str, status: str, chunk_count: int = 0, error: str = None):
    """Notify Node backend of processing status"""
    try:
        async with httpx.AsyncClient() as client:
            await client.patch(
                f"{BACKEND_URL}/api/documents/{document_id}/status",
                json={"status": status, "chunkCount": chunk_count, "errorMessage": error},
                timeout=10,
            )
    except Exception as e:
        print(f"Status update failed for {document_id}: {e}")


@app.get("/health")
def health():
    return {"status": "ok", "message": "AI service running"}


@app.post("/process-document")
async def process_document(
    file: UploadFile = File(...),
    documentId: str = Form(...),
    fileType: str = Form(...),
):
    """
    Full pipeline — file arrives in memory, never touches disk:
    1. Read file bytes from upload
    2. Extract text (PyMuPDF / python-docx / plain text)
    3. Chunk (500 tokens, 50 overlap)
    4. Gemini embeddings
    5. Store in ChromaDB
    6. Update status in MongoDB via Node
    7. File bytes garbage collected
    """
    print(f"[{documentId}] Pipeline started — {fileType}")

    try:
        # Step 1 — read bytes (file lives only in memory here)
        file_bytes = await file.read()
        print(f"[{documentId}] Read {len(file_bytes)} bytes")

        # Step 2 — extract text
        text = extract_text(file_bytes, fileType)
        if not text.strip():
            raise ValueError("No text could be extracted from this document")
        print(f"[{documentId}] Extracted {len(text)} characters")

        # Step 3 — chunk
        chunks = chunk_text(text, chunk_size=500, overlap=50)
        if not chunks:
            raise ValueError("Document produced no chunks")
        print(f"[{documentId}] {len(chunks)} chunks created")

        # Step 4 — embed
        texts = [c["text"] for c in chunks]
        embeddings = generate_embeddings_batch(texts)
        print(f"[{documentId}] Embeddings generated")

        # Step 5 — store in ChromaDB
        stored = store_chunks(documentId, chunks, embeddings)
        print(f"[{documentId}] Stored {stored} chunks in ChromaDB")

        # Step 6 — notify backend
        await update_document_status(documentId, "ready", chunk_count=stored)

        # Step 7 — file_bytes goes out of scope here and is garbage collected
        print(f"[{documentId}] Done ✅")
        return {"success": True, "documentId": documentId, "chunkCount": stored}

    except Exception as e:
        error_msg = str(e)
        print(f"[{documentId}] Failed ❌ {error_msg}")
        await update_document_status(documentId, "failed", error=error_msg)
        raise HTTPException(status_code=500, detail=error_msg)


@app.delete("/document/{document_id}")
def delete_document(document_id: str):
    """Clean up ChromaDB when document deleted"""
    try:
        delete_document_collection(document_id)
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ask")
def ask():
    """RAG Q&A — Phase 3"""
    return {"message": "Coming in Phase 3"}
