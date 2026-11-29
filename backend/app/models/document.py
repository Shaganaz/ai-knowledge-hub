from datetime import datetime, timezone
from sqlmodel import SQLModel, Field


class Document(SQLModel, table=True):
    __tablename__ = "documents"

    id: int | None = Field(default=None, primary_key=True)
    filename: str
    file_path: str
    content_type: str
    file_size: int
    status: str = Field(default="uploaded")

    knowledge_base_id: int = Field(
        foreign_key="knowledge_bases.id",
        index=True
    )

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    extracted_text: str | None = Field(default=None)