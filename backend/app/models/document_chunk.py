
from sqlmodel import SQLModel, Field
from pgvector.sqlalchemy import Vector
from sqlalchemy import Column


EMBEDDING_DIMENSIONS = 384


class DocumentChunk(SQLModel, table=True):
    __tablename__ = "document_chunks"

    id: int | None = Field(default=None, primary_key=True)

    content: str

    chunk_index: int

    embedding: list[float] | None = Field(
        default=None,
        sa_column=Column(
            Vector(EMBEDDING_DIMENSIONS),
            nullable=True
        )
    )

    document_id: int = Field(
        foreign_key="documents.id",
        index=True
    )
