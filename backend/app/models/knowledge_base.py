
from datetime import datetime, timezone

from sqlmodel import SQLModel, Field


class KnowledgeBase(SQLModel, table=True):
    __tablename__ = "knowledge_bases"

    id: int | None = Field(default=None, primary_key=True)
    name: str
    description: str | None = None

    # The user who owns this knowledge base
    user_id: int = Field(
        foreign_key="user.id",
        index=True
    )

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
