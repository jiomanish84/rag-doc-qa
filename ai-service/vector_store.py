"""
ChromaDB vector store operations
Using custom embeddings (Gemini) so we disable ChromaDB's default embedding function
"""
import os
import chromadb
from typing import List


def get_chroma_client():
    persist_dir = os.getenv("CHROMA_PERSIST_DIR", "./chroma_data")
    return chromadb.PersistentClient(path=persist_dir)


def get_collection(document_id: str):
    client = get_chroma_client()
    collection_name = f"doc_{document_id}"
    # embedding_function=None tells ChromaDB we will provide our own embeddings
    # This avoids the onnxruntime dependency entirely
    return client.get_or_create_collection(
        name=collection_name,
        embedding_function=None,
        metadata={"hnsw:space": "cosine"},
    )


def store_chunks(document_id: str, chunks: List[dict], embeddings: List[List[float]]):
    collection = get_collection(document_id)

    ids = [f"{document_id}_chunk_{c['chunk_index']}" for c in chunks]
    documents = [c["text"] for c in chunks]
    metadatas = [
        {
            "chunk_index": c["chunk_index"],
            "page_number": c.get("page_number") or 0,
            "token_estimate": c.get("token_estimate") or 0,
            "document_id": document_id,
        }
        for c in chunks
    ]

    collection.add(
        ids=ids,
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas,
    )
    return len(ids)


def retrieve_relevant_chunks(document_id: str, query_embedding: List[float], top_k: int = 5) -> List[dict]:
    collection = get_collection(document_id)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, collection.count()),
        include=["documents", "metadatas", "distances"],
    )

    chunks = []
    for i in range(len(results["documents"][0])):
        chunks.append({
            "text": results["documents"][0][i],
            "page_number": results["metadatas"][0][i].get("page_number", 0),
            "chunk_index": results["metadatas"][0][i].get("chunk_index", i),
            "distance": results["distances"][0][i],
        })
    return chunks


def delete_document_collection(document_id: str):
    client = get_chroma_client()
    try:
        client.delete_collection(f"doc_{document_id}")
    except Exception:
        pass
