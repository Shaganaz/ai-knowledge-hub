
from fastapi import APIRouter, Depends, HTTPException

from app.dependencies import SessionDep, get_current_user
from app.models.user import User
from app.models.knowledge_base import KnowledgeBase
from app.schemas.search import SearchRequest, SearchResult
from app.services.search_service import search_similar_chunks

from sqlmodel import select


router = APIRouter()


@router.post(
    "/{knowledge_base_id}/search",
    response_model=list[SearchResult]
)
def search_documents(
    knowledge_base_id: int,
    request: SearchRequest,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    if not request.query.strip():
        raise HTTPException(
            status_code=400,
            detail="Search query cannot be empty"
        )

    if not 1 <= request.limit <= 20:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 20"
        )

    knowledge_base = session.exec(
        select(KnowledgeBase).where(
            KnowledgeBase.id == knowledge_base_id,
            KnowledgeBase.user_id == current_user.id
        )
    ).first()

    if not knowledge_base:
        raise HTTPException(
            status_code=404,
            detail="Knowledge base not found"
        )

    return search_similar_chunks(
        session=session,
        query=request.query,
        knowledge_base_id=knowledge_base_id,
        user_id=current_user.id,
        limit=request.limit
    )
