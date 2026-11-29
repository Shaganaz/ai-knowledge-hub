
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, UploadFile, File, HTTPException, status, Depends
from sqlmodel import select
from fastapi.responses import FileResponse

from app.dependencies import SessionDep, get_current_user
from app.models.user import User
from app.models.knowledge_base import KnowledgeBase
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.schemas.documents import DocumentRead

from app.services.document_processor import extract_text
from app.services.chunking import split_text
from app.services.embedding_service import generate_embeddings


router = APIRouter()

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

ALLOWED_EXTENSIONS = {".pdf", ".docx"}


@router.post(
    "/{knowledge_base_id}/upload",
    response_model=DocumentRead,
    status_code=status.HTTP_201_CREATED
)

async def upload_document(
    knowledge_base_id: int,
    session: SessionDep,
    current_user: User = Depends(get_current_user),
    file: UploadFile = File(...)
):
    # 1. Check knowledge base ownership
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

    # 2. Validate file extension
    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed"
        )

    # 3. Read and validate file size
    file_content = await file.read(MAX_FILE_SIZE + 1)

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size cannot exceed 10 MB"
        )

    # 4. Save uploaded file
    stored_filename = f"{uuid4().hex}{extension}"

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    file_path = UPLOAD_DIR / stored_filename

    try:
        file_path.write_bytes(file_content)

        # 5. Extract text
        extracted_text = extract_text(str(file_path))

        if not extracted_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No readable text found in the document"
            )

        # 6. Split text into chunks
        chunks = split_text(
            extracted_text,
            chunk_size=1000,
            overlap=200
        )

        # 7. Generate embeddings in batches
        embeddings = generate_embeddings(chunks)

        # 8. Create document record
        document = Document(
            filename=file.filename or stored_filename,
            file_path=f"uploads/{stored_filename}",
            content_type=file.content_type or "application/octet-stream",
            file_size=len(file_content),
            extracted_text=extracted_text,
            status="processed",
            knowledge_base_id=knowledge_base_id
        )

        session.add(document)

        # Get document ID without committing the transaction
        session.flush()

        # 9. Save chunks and their embeddings
        for index, (chunk_content, embedding) in enumerate(
            zip(chunks, embeddings)
        ):
            db_chunk = DocumentChunk(
                content=chunk_content,
                chunk_index=index,
                embedding=embedding,
                document_id=document.id
            )

            session.add(db_chunk)

        # 10. Commit everything together
        session.commit()
        session.refresh(document)

        return document

    except HTTPException:
        session.rollback()
        file_path.unlink(missing_ok=True)
        raise

    except Exception:
        session.rollback()
        file_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=500,
            detail="Document processing failed. Please try again."
        )

@router.get(
    "/knowledge-base/{knowledge_base_id}",
    response_model=list[DocumentRead]
)
def get_knowledge_base_documents(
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

    documents = session.exec(
        select(Document)
        .where(Document.knowledge_base_id == knowledge_base_id)
        .order_by(Document.created_at.desc())
    ).all()

    return documents


@router.get("/{document_id}/file")
def view_document_file(
    document_id: int,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    # 1. Find the document
    document = session.exec(
        select(Document).where(
            Document.id == document_id
        )
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    # 2. Verify document ownership
    knowledge_base = session.exec(
        select(KnowledgeBase).where(
            KnowledgeBase.id == document.knowledge_base_id,
            KnowledgeBase.user_id == current_user.id
        )
    ).first()

    if not knowledge_base:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    # 3. Resolve the stored file path safely
    stored_file = UPLOAD_DIR / Path(document.file_path).name

    if not stored_file.is_file():
        raise HTTPException(
            status_code=404,
            detail="Stored document file not found"
        )

    # 4. Return the original document
    extension = stored_file.suffix.lower()

    media_type = (
        "application/pdf"
        if extension == ".pdf"
        else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )

    return FileResponse(
    path=stored_file,
    media_type=media_type,
    content_disposition_type="inline"
)
    


@router.delete(
    "/{document_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_document(
    document_id: int,
    session: SessionDep,
    current_user: User = Depends(get_current_user)
):
    # 1. Find the document
    document = session.exec(
        select(Document).where(
            Document.id == document_id
        )
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    # 2. Verify that the document belongs to the current user
    knowledge_base = session.exec(
        select(KnowledgeBase).where(
            KnowledgeBase.id == document.knowledge_base_id,
            KnowledgeBase.user_id == current_user.id
        )
    ).first()

    if not knowledge_base:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    # 3. Remember the stored file location
    # Use only the filename to prevent path traversal.
    stored_file = UPLOAD_DIR / Path(document.file_path).name

    try:
        # 4. Delete associated chunks and embeddings
        chunks = session.exec(
            select(DocumentChunk).where(
                DocumentChunk.document_id == document_id
            )
        ).all()

        for chunk in chunks:
            session.delete(chunk)

        # 5. Delete the document record
        session.delete(document)

        # 6. Commit database changes
        session.commit()

    except Exception:
        session.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to delete document from database"
        )

    # 7. Delete the physical file after the database commit
    try:
        stored_file.unlink(missing_ok=True)
    except OSError:
        # Database deletion succeeded; an orphaned file
        # can be cleaned up separately if necessary.
        pass

    return None