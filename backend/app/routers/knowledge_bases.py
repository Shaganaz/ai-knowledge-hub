
from fastapi import APIRouter, HTTPException, status
from sqlmodel import select

from app.dependencies import SessionDep, get_current_user
from app.models.user import User
from app.models.knowledge_base import KnowledgeBase
from app.schemas.knowledge_bases import (
    KnowledgeBaseCreate,
    KnowledgeBaseUpdate,
    KnowledgeBaseRead
)
from typing import Annotated
from fastapi import Depends

router = APIRouter()


CurrentUser = Annotated[User, Depends(get_current_user)]


# Create a knowledge base
@router.post("/",response_model=KnowledgeBaseRead, status_code=status.HTTP_201_CREATED)
def create_knowledge_base(
    data: KnowledgeBaseCreate,
    session: SessionDep,
    current_user: CurrentUser
):
    knowledge_base = KnowledgeBase(
        name=data.name,
        description=data.description,
        user_id=current_user.id
    )

    session.add(knowledge_base)
    session.commit()
    session.refresh(knowledge_base)

    return knowledge_base


# Get all knowledge bases belonging to the logged-in user
@router.get("/", response_model=list[KnowledgeBaseRead])
def get_knowledge_bases(
    session: SessionDep,
    current_user: CurrentUser
):
    statement = select(KnowledgeBase).where(
        KnowledgeBase.user_id == current_user.id
    )

    return session.exec(statement).all()


# Get one knowledge base
@router.get("/{knowledge_base_id}", response_model=KnowledgeBaseRead)
def get_knowledge_base(
    knowledge_base_id: int,
    session: SessionDep,
    current_user: CurrentUser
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

    return knowledge_base


# Update a knowledge base
@router.patch("/{knowledge_base_id}", response_model=KnowledgeBaseRead)
def update_knowledge_base(
    knowledge_base_id: int,
    data: KnowledgeBaseUpdate,
    session: SessionDep,
    current_user: CurrentUser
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

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(knowledge_base, key, value)

    session.add(knowledge_base)
    session.commit()
    session.refresh(knowledge_base)

    return knowledge_base


# Delete a knowledge base
@router.delete("/{knowledge_base_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_knowledge_base(
    knowledge_base_id: int,
    session: SessionDep,
    current_user: CurrentUser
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

    session.delete(knowledge_base)
    session.commit()
