
from datetime import datetime, timezone
from sqlalchemy import Column, JSON
from sqlmodel import SQLModel, Field


class Conversation(SQLModel, table=True):
    __tablename__ = "conversations"

    id: int | None = Field(default=None, primary_key=True)

    title: str

    user_id: int = Field(foreign_key="user.id", index=True)

    knowledge_base_id: int = Field(
        foreign_key="knowledge_bases.id",
        index=True
    )

    # Store the documents selected for this conversation
    document_ids: list[int] = Field(
        default_factory=list,
        sa_column=Column(JSON, nullable=False)
    )

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
