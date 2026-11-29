
from sqlmodel import Session, select

from app.models.document_chunk import DocumentChunk
from app.models.document import Document
from app.models.knowledge_base import KnowledgeBase
from app.services.embedding_service import generate_embedding


def search_similar_chunks(
    session: Session,
    query: str,
    knowledge_base_id: int,
    user_id: int,
    limit: int = 5,
    document_ids: list[int] | None = None
):
    # 1. Convert the user's question into an embedding
    query_embedding = generate_embedding(query)

    # 2. Build the vector search query
    statement = (
        select(
            DocumentChunk,
            Document,
            DocumentChunk.embedding.cosine_distance(query_embedding).label(
                "distance"
            )
        )
        .join(
            Document,
            DocumentChunk.document_id == Document.id
        )
        .join(
            KnowledgeBase,
            Document.knowledge_base_id == KnowledgeBase.id
        )
        .where(
            KnowledgeBase.id == knowledge_base_id,
            KnowledgeBase.user_id == user_id,
            DocumentChunk.embedding.is_not(None)
        )
    )

    # 3. Restrict search to selected documents, when provided
    if document_ids is not None:
        if not document_ids:
            return []

        statement = statement.where(
            Document.id.in_(document_ids)
        )

    # 4. Order by similarity and retrieve the most relevant chunks
    statement = (
        statement
        .order_by(
            DocumentChunk.embedding.cosine_distance(query_embedding)
        )
        .limit(limit)
    )

    results = session.exec(statement).all()

    # 5. Format the search results
    search_results = []

    for chunk, document, distance in results:
        similarity = 1 - float(distance)

        search_results.append({
            "chunk_id": chunk.id,
            "document_id": document.id,
            "filename": document.filename,
            "chunk_index": chunk.chunk_index,
            "content": chunk.content,
            "similarity": round(similarity, 4)
        })

    return search_results
