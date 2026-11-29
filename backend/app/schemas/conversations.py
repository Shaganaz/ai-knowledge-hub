
from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.qa import SourceReference


class ConversationCreate(BaseModel):
    title: str = "New conversation"
    document_ids: list[int] = Field(default_factory=list)


class ConversationRead(BaseModel):
    id: int
    title: str
    user_id: int
    knowledge_base_id: int
    document_ids: list[int] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class ChatMessageRead(BaseModel):
    id: int
    conversation_id: int
    role: str
    content: str
    sources: list[SourceReference] | None = None
    created_at: datetime


class ConversationDetail(ConversationRead):
    messages: list[ChatMessageRead]


class ConversationUpdate(BaseModel):
    title: str
