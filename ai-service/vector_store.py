"""
ChromaDB vector store operations
Each document gets its own collection: doc_{document_id}
This makes per-document Q&A clean and deletion easy.
"""
import os
import chromadb
from typing import List


def get_chroma_client():
    """Get persistent ChromaDB client"""
    persist_dir = os.getenv("CHROMA_PERSIST_DIR", "./chroma_data")
    return chromadb.PersistentClient(path=persist_dir)


def get_collection(document_id: str):
    """Get or create a ChromaDB collection for a document"""
    client = get_chroma_client()
    collection_name = f"doc_{document_id}"
    return client.get_or_create_collection(
        name=collection_name,
        metadata={"hnsw:space": "cosine"},  # cosine similarity for text
    )


def store_chunks(document_id: str, chunks: List[dict], embeddings: List[List[float]]):
    """
    Store chunks with their embeddings in ChromaDB.
    chunks: list of {text, chunk_index, page_number, token_estimate}
    embeddings: parallel list of embedding vectors
    """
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
    """
    Find the top_k most relevant chunks for a query embedding.
    Returns list of {text, page_number, chunk_index, distance}
    """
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
    """Delete all chunks for a document (called when user deletes a doc)"""
    client = get_chroma_client()
    collection_name = f"doc_{document_id}"
    try:
        client.delete_collection(collection_name)
    except Exception:
        pass  # collection may not exist yet
