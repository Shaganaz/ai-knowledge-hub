from datetime import datetime
from pydantic import BaseModel, ConfigDict


class DocumentRead(BaseModel):
    id: int
    filename: str
    content_type: str
    file_size: int
    status: str
    knowledge_base_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)