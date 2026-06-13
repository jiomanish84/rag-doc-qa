from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="RAG Document Q&A - AI Service")

# Allow requests from the Node backend / frontend during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok", "message": "AI service is running"}


# Placeholder endpoint - will be implemented in Phase 2/3
@app.post("/process-document")
def process_document():
    return {
        "message": "Document processing pipeline coming in Phase 2 "
        "(text extraction, chunking, embeddings, vector storage)."
    }


# Placeholder endpoint - will be implemented in Phase 3
@app.post("/ask")
def ask_question():
    return {
        "message": "RAG Q&A pipeline coming in Phase 3 "
        "(retrieval + LLM generation with citations)."
    }
