
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import select

from app.dependencies import SessionDep, get_current_user
from app.models.user import User
from app.models.knowledge_base import KnowledgeBase
from app.models.document import Document
from app.models.conversation import Conversation
from app.models.chat_message import ChatMessage

from app.schemas.conversations import (
    ConversationCreate,
    ConversationRead,
    ConversationDetail,
    ConversationUpdate,
)
from app.schemas.qa import QuestionRequest, QuestionResponse
from app.services.qa_service import answer_question


router = APIRouter()


# Validate that all selected documents belong to this knowledge base
def validate_document_ids(
    session: SessionDep,
    knowledge_base_id: int,
    document_ids: list[int]
):
    if not document_ids:
        return

    unique_document_ids = set(document_ids)

    documents = session.exec(
        select(Document.id).where(
            Document.id.in_(unique_document_ids),
            Document.knowledge_base_id == knowledge_base_id
        )
    ).all()

    if set(documents) != unique_document_ids:
        raise HTTPException(
            status_code=400,
            detail="One or more selected documents do not belong to this knowledge base"
        )


# 1. Create a new conversation
@router.post(
    "/knowledge-bases/{knowledge_base_id}/conversations",
    response_model=ConversationRead,
    status_code=201
)
def create_conversation(
    knowledge_base_id: int,
    request: ConversationCreate,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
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

    validate_document_ids(
        session,
        knowledge_base_id,
        request.document_ids
    )

    conversation = Conversation(
        title=request.title,
        user_id=current_user.id,
        knowledge_base_id=knowledge_base_id,
        document_ids=request.document_ids
    )

    session.add(conversation)
    session.commit()
    session.refresh(conversation)

    return conversation


# 2. Get all conversations in a knowledge base
@router.get(
    "/knowledge-bases/{knowledge_base_id}/conversations",
    response_model=list[ConversationRead]
)
def get_conversations(
    knowledge_base_id: int,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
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

    conversations = session.exec(
        select(Conversation)
        .where(
            Conversation.knowledge_base_id == knowledge_base_id,
            Conversation.user_id == current_user.id
        )
        .order_by(Conversation.updated_at.desc())
    ).all()

    return conversations


# 3. Get one conversation with all its messages
@router.get(
    "/conversations/{conversation_id}",
    response_model=ConversationDetail
)
def get_conversation(
    conversation_id: int,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    conversation = session.exec(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    messages = session.exec(
        select(ChatMessage)
        .where(ChatMessage.conversation_id == conversation_id)
        .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
    ).all()

    return {
        "id": conversation.id,
        "title": conversation.title,
        "user_id": conversation.user_id,
        "knowledge_base_id": conversation.knowledge_base_id,
        "document_ids": conversation.document_ids,
        "created_at": conversation.created_at,
        "updated_at": conversation.updated_at,
        "messages": messages
    }


# 4. Send a question and save the user and AI messages
@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=QuestionResponse
)
def send_message(
    conversation_id: int,
    request: QuestionRequest,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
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

    conversation = session.exec(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    user_message = ChatMessage(
        conversation_id=conversation_id,
        role="user",
        content=request.question
    )

    session.add(user_message)
    session.commit()

    try:
        result = answer_question(
            session=session,
            question=request.question,
            knowledge_base_id=conversation.knowledge_base_id,
            user_id=current_user.id,
            limit=request.limit,
            document_ids=conversation.document_ids
        )

        assistant_message = ChatMessage(
            conversation_id=conversation_id,
            role="assistant",
            content=result["answer"],
            sources=result["sources"]
        )

        conversation.updated_at = datetime.now(timezone.utc)

        if conversation.title == "New conversation":
            conversation.title = request.question[:60]

        session.add(assistant_message)
        session.add(conversation)
        session.commit()

        return {
            "question": request.question,
            "answer": result["answer"],
            "sources": result["sources"]
        }

    except Exception:
        session.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to generate the answer. Please try again."
        )


# 5. Rename a conversation
@router.patch(
    "/conversations/{conversation_id}",
    response_model=ConversationRead
)
def rename_conversation(
    conversation_id: int,
    request: ConversationUpdate,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    new_title = request.title.strip()

    if not new_title:
        raise HTTPException(
            status_code=400,
            detail="Conversation title cannot be empty"
        )

    conversation = session.exec(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    conversation.title = new_title[:100]
    conversation.updated_at = datetime.now(timezone.utc)

    session.add(conversation)
    session.commit()
    session.refresh(conversation)

    return conversation


# 6. Delete a conversation
@router.delete(
    "/conversations/{conversation_id}",
    status_code=204
)
def delete_conversation(
    conversation_id: int,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    conversation = session.exec(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    messages = session.exec(
        select(ChatMessage).where(
            ChatMessage.conversation_id == conversation_id
        )
    ).all()

    for message in messages:
        session.delete(message)

    session.delete(conversation)
    session.commit()

    return None
