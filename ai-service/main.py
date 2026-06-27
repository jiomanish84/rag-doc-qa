import os

# Must be set BEFORE importing chromadb
# Tells ChromaDB to skip loading its default embedding function (avoids onnxruntime)
os.environ["CHROMA_SERVER_AUTHN_CREDENTIALS"] = ""
os.environ["ANONYMIZED_TELEMETRY"] = "False"
os.environ["CHROMA_CLIENT_AUTH_PROVIDER"] = ""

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
    print(f"[{documentId}] Pipeline started — {fileType}")

    try:
        file_bytes = await file.read()
        print(f"[{documentId}] Read {len(file_bytes)} bytes")

        text = extract_text(file_bytes, fileType)
        if not text.strip():
            raise ValueError("No text could be extracted from this document")
        print(f"[{documentId}] Extracted {len(text)} characters")

        chunks = chunk_text(text, chunk_size=500, overlap=50)
        if not chunks:
            raise ValueError("Document produced no chunks")
        print(f"[{documentId}] {len(chunks)} chunks created")

        texts = [c["text"] for c in chunks]
        embeddings = generate_embeddings_batch(texts)
        print(f"[{documentId}] Embeddings generated")

        stored = store_chunks(documentId, chunks, embeddings)
        print(f"[{documentId}] Stored {stored} chunks in ChromaDB")

        await update_document_status(documentId, "ready", chunk_count=stored)
        print(f"[{documentId}] Done ✅")
        return {"success": True, "documentId": documentId, "chunkCount": stored}

    except Exception as e:
        error_msg = str(e)
        print(f"[{documentId}] Failed ❌ {error_msg}")
        await update_document_status(documentId, "failed", error=error_msg)
        raise HTTPException(status_code=500, detail=error_msg)


@app.delete("/document/{document_id}")
def delete_document(document_id: str):
    try:
        delete_document_collection(document_id)
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ask")
def ask():
    return {"message": "Coming in Phase 3"}
