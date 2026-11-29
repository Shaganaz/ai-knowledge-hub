
from pydantic import BaseModel


class QuestionRequest(BaseModel):
    question: str
    limit: int = 5


class SourceReference(BaseModel):
    document_id: int
    filename: str
    chunk_id: int
    chunk_index: int
    similarity: float


class QuestionResponse(BaseModel):
    question: str
    answer: str
    sources: list[SourceReference]
