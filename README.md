# KnowledgeMap

KnowledgeMap uploads PDFs, extracts selectable text, identifies recurring key
phrases, and builds a small interactive graph from phrases mentioned together.
The frontend is React + Vite; the local API is FastAPI, with SQLite metadata
and PDF files stored under `backend/storage/`.

## Run locally

Use two terminals from the repository root.

### FastAPI

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
uvicorn backend.main:app --reload
```

The API listens on `http://127.0.0.1:8000`. Its interactive endpoint docs are
available at `http://127.0.0.1:8000/docs`.

### React frontend

```powershell
npm install
npm run dev
```

Vite proxies `/api` requests to the local FastAPI server.

## PDF investigation limits

The first investigation pipeline is local and rule-based: it extracts text and
page numbers, summarizes the opening sentences, ranks repeated phrases, and
connects phrases found in the same sentence. Scanned/image-only PDFs are
rejected with an explanation; OCR and model-based NLP are not included yet.
Uploads are limited to 20 MB and 500 pages.

PDF files and the SQLite database are stored in `backend/storage/` by default.
Set `KNOWLEDGEMAP_STORAGE_DIR` to use a different storage location.

## Verify

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend\tests
npm run build
npm run lint
```
