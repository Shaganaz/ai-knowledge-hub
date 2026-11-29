
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import users, documents, auth, knowledge_bases
from app.routers import search
from app.routers import qa
from app.routers import conversations

from app.models.user import User
from app.models.knowledge_base import KnowledgeBase
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.models.conversation import Conversation
from app.models.chat_message import ChatMessage

from app.database import create_db_and_tables

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    create_db_and_tables()

app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(documents.router, prefix="/documents", tags=["documents"])
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(knowledge_bases.router, prefix="/knowledge-bases", tags=["knowledge-bases"])
app.include_router(documents.router, prefix="/documents", tags=["documents"])
app.include_router(search.router, prefix="/knowledge-bases", tags=["search"])
app.include_router(qa.router, prefix="/knowledge-bases", tags=["question-answering"])
app.include_router(conversations.router)

@app.get("/")
async def root():
    return {"message": "Welcome to AI Knowledge Hub API!"}

