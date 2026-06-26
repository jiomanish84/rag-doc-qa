"""
Fixed-size chunking with overlap — best for RAG pipelines
Chunk size: 500 tokens (~400 words)
Overlap: 50 tokens (~40 words) — prevents answers being cut at boundaries
"""
from typing import List


def estimate_tokens(text: str) -> int:
    """Rough token estimate: 1 token ≈ 0.75 words ≈ 4 characters"""
    return len(text) // 4


def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> List[dict]:
    """
    Split text into fixed-size chunks with overlap.
    Returns list of dicts with chunk text and metadata.
    
    chunk_size: target size in tokens
    overlap: number of tokens to repeat between chunks
    """
    # Convert token counts to character counts
    chunk_chars = chunk_size * 4
    overlap_chars = overlap * 4

    chunks = []
    start = 0
    chunk_index = 0
    text_len = len(text)

    while start < text_len:
        end = start + chunk_chars

        # If not at the end, try to break at a sentence boundary
        if end < text_len:
            # Look for a good break point (period, newline) within last 20% of chunk
            search_start = end - chunk_chars // 5
            break_chars = [".\n", "\n\n", ". ", ".\t"]
            break_pos = -1

            for bc in break_chars:
                pos = text.rfind(bc, search_start, end)
                if pos != -1:
                    break_pos = pos + len(bc)
                    break

            if break_pos != -1:
                end = break_pos

        chunk_text_content = text[start:end].strip()

        if chunk_text_content:
            # Extract page number from [PAGE X] tag if present
            page_num = None
            if "[PAGE " in chunk_text_content:
                try:
                    page_start = chunk_text_content.index("[PAGE ") + 6
                    page_end = chunk_text_content.index("]", page_start)
                    page_num = int(chunk_text_content[page_start:page_end])
                except (ValueError, IndexError):
                    pass

            chunks.append({
                "text": chunk_text_content,
                "chunk_index": chunk_index,
                "page_number": page_num,
                "token_estimate": estimate_tokens(chunk_text_content),
            })
            chunk_index += 1

        # Move forward with overlap — go back overlap_chars from end
        start = end - overlap_chars
        if start <= 0:
            break

    return chunks
