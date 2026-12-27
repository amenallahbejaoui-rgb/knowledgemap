import os
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import AsyncIterator

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

from backend.analyzer import PDFProcessingError, analyze_pdf
from backend.store import DocumentStore

MAX_UPLOAD_BYTES = 20 * 1024 * 1024
DEFAULT_STORAGE_DIR = Path(__file__).resolve().parent / "storage"


class ConceptSummary(BaseModel):
    title: str
    category: str
    description: str
    page: int
    frequency: int


class DocumentSummary(BaseModel):
    id: str
    name: str
    category: str
    date: str
    status: str
    pages: int
    concepts: int
    relationships: int
    summary: str
    top_concepts: list[ConceptSummary]


class DocumentAnalysis(DocumentSummary):
    analysis: dict[str, object]


def create_app(storage_dir: Path | None = None) -> FastAPI:
    selected_storage_dir = storage_dir or Path(
        os.environ.get("KNOWLEDGEMAP_STORAGE_DIR", str(DEFAULT_STORAGE_DIR))
    )
    store = DocumentStore(selected_storage_dir)

    @asynccontextmanager
    async def lifespan(_: FastAPI) -> AsyncIterator[None]:
        store.initialize()
        yield

    app = FastAPI(
        title="KnowledgeMap API",
        version="0.1.0",
        lifespan=lifespan,
    )
    app.state.document_store = store
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_credentials=False,
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Content-Type"],
    )

    @app.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/documents", response_model=list[DocumentSummary])
    def list_documents() -> list[dict[str, object]]:
        return store.list_documents()

    @app.post("/api/documents", response_model=DocumentSummary)
    async def upload_document(
        file: UploadFile = File(...),
    ) -> dict[str, object]:
        filename = (file.filename or "").replace("\\", "/").rsplit("/", 1)[-1]
        if not filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=415, detail="Only PDF files are supported.")

        contents = await file.read(MAX_UPLOAD_BYTES + 1)
        if len(contents) > MAX_UPLOAD_BYTES:
            raise HTTPException(
                status_code=413,
                detail="The PDF exceeds the 20 MB upload limit.",
            )
        if b"%PDF-" not in contents[:1024]:
            raise HTTPException(
                status_code=415,
                detail="The selected file is not a valid PDF.",
            )

        document_id = f"DOC-{uuid.uuid4().hex[:12].upper()}"
        try:
            analysis = analyze_pdf(contents, document_id)
        except PDFProcessingError as error:
            raise HTTPException(status_code=422, detail=str(error)) from error

        try:
            return store.save_document(
                document_id,
                filename,
                contents,
                analysis,
            )
        except Exception as error:
            raise HTTPException(
                status_code=500,
                detail="The PDF was analyzed but could not be saved.",
            ) from error

    @app.get(
        "/api/documents/{document_id}/analysis",
        response_model=DocumentAnalysis,
    )
    def get_document_analysis(document_id: str) -> dict[str, object]:
        result = store.get_analysis(document_id)
        if result is None:
            raise HTTPException(status_code=404, detail="Document not found.")
        return result

    @app.delete("/api/documents/{document_id}", status_code=204)
    def delete_document(document_id: str) -> Response:
        if not store.delete_document(document_id):
            raise HTTPException(status_code=404, detail="Document not found.")
        return Response(status_code=204)

    return app


app = create_app()
