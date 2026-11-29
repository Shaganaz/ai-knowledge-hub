
from fastapi import APIRouter, Depends, HTTPException

from sqlmodel import select

from app.dependencies import SessionDep, get_current_user
from app.models.user import User
from app.models.knowledge_base import KnowledgeBase

from app.schemas.qa import QuestionRequest, QuestionResponse
from app.services.qa_service import answer_question


router = APIRouter()


@router.post(
    "/{knowledge_base_id}/ask",
    response_model=QuestionResponse
)
def ask_question(
    knowledge_base_id: int,
    request: QuestionRequest,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    # Validate question
    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    if not 1 <= request.limit <= 10:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 10"
        )

    # Check knowledge base ownership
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

    # Generate answer
    result = answer_question(
        session=session,
        question=request.question,
        knowledge_base_id=knowledge_base_id,
        user_id=current_user.id,
        limit=request.limit
    )

    return {
        "question": request.question,
        "answer": result["answer"],
        "sources": result["sources"]
    }
