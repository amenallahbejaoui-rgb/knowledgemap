import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from typing import Iterator


class DocumentStore:
    def __init__(self, storage_dir: Path) -> None:
        self.storage_dir = storage_dir
        self.files_dir = storage_dir / "files"
        self.database_path = storage_dir / "knowledgemap.sqlite3"

    @contextmanager
    def _connect(self) -> Iterator[sqlite3.Connection]:
        connection = sqlite3.connect(self.database_path)
        connection.row_factory = sqlite3.Row
        try:
            yield connection
            connection.commit()
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()

    def initialize(self) -> None:
        self.files_dir.mkdir(parents=True, exist_ok=True)
        with self._connect() as connection:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS documents (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    uploaded_at TEXT NOT NULL,
                    file_path TEXT NOT NULL,
                    analysis_json TEXT NOT NULL
                )
                """
            )

    @staticmethod
    def _summary(row: sqlite3.Row) -> dict[str, object]:
        analysis = json.loads(row["analysis_json"])
        concepts = analysis["top_concepts"]
        graph = analysis["graph"]
        return {
            "id": row["id"],
            "name": row["name"],
            "category": concepts[0]["title"] if concepts else "Uncategorized",
            "date": datetime.fromisoformat(row["uploaded_at"]).strftime(
                "%b %d, %Y"
            ),
            "status": "Completed",
            "pages": len(analysis["pages"]),
            "concepts": len(concepts),
            "relationships": len(graph["edges"]),
            "summary": analysis["summary"],
            "top_concepts": concepts[:8],
        }

    def list_documents(self) -> list[dict[str, object]]:
        with self._connect() as connection:
            rows = connection.execute(
                "SELECT * FROM documents ORDER BY uploaded_at DESC"
            ).fetchall()
        return [self._summary(row) for row in rows]

    def save_document(
        self,
        document_id: str,
        name: str,
        contents: bytes,
        analysis: dict[str, object],
    ) -> dict[str, object]:
        file_path = self.files_dir / f"{document_id}.pdf"
        uploaded_at = datetime.now().astimezone().isoformat()
        try:
            file_path.write_bytes(contents)
            with self._connect() as connection:
                connection.execute(
                    """
                    INSERT INTO documents (id, name, uploaded_at, file_path, analysis_json)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (
                        document_id,
                        name,
                        uploaded_at,
                        str(file_path),
                        json.dumps(analysis),
                    ),
                )
                row = connection.execute(
                    "SELECT * FROM documents WHERE id = ?",
                    (document_id,),
                ).fetchone()
        except Exception:
            file_path.unlink(missing_ok=True)
            raise

        if row is None:
            raise RuntimeError("The document was saved but could not be retrieved.")
        return self._summary(row)

    def get_analysis(self, document_id: str) -> dict[str, object] | None:
        with self._connect() as connection:
            row = connection.execute(
                "SELECT * FROM documents WHERE id = ?",
                (document_id,),
            ).fetchone()
        if row is None:
            return None

        result = self._summary(row)
        result["analysis"] = json.loads(row["analysis_json"])
        return result

    def delete_document(self, document_id: str) -> bool:
        with self._connect() as connection:
            row = connection.execute(
                "SELECT file_path FROM documents WHERE id = ?",
                (document_id,),
            ).fetchone()
            if row is None:
                return False
            connection.execute("DELETE FROM documents WHERE id = ?", (document_id,))

        Path(row["file_path"]).unlink(missing_ok=True)
        return True
