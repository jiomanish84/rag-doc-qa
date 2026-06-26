"""
Embedding generation using Google Gemini API
Model: models/embedding-001 (free tier, 768 dimensions)
"""
import os
import google.generativeai as genai
from typing import List


def init_gemini():
    """Initialize Gemini with API key"""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not set in environment")
    genai.configure(api_key=api_key)


def generate_embedding(text: str) -> List[float]:
    """
    Generate embedding for a single text string.
    Used for both document chunks and user queries.
    Returns a 768-dimensional vector.
    """
    result = genai.embed_content(
        model="models/embedding-001",
        content=text,
        task_type="retrieval_document",
    )
    return result["embedding"]


def generate_query_embedding(text: str) -> List[float]:
    """
    Generate embedding for a user query.
    Uses retrieval_query task type for better search results.
    """
    result = genai.embed_content(
        model="models/embedding-001",
        content=text,
        task_type="retrieval_query",
    )
    return result["embedding"]


def generate_embeddings_batch(texts: List[str]) -> List[List[float]]:
    """
    Generate embeddings for multiple texts.
    Gemini free tier: 1500 requests/minute — batch carefully for large docs.
    """
    embeddings = []
    for text in texts:
        embedding = generate_embedding(text)
        embeddings.append(embedding)
    return embeddings
