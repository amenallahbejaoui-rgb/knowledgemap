import io
import tempfile
import unittest
from pathlib import Path

import pymupdf
from fastapi.testclient import TestClient

from backend.main import create_app


def make_pdf(text: str) -> bytes:
    document = pymupdf.open()
    page = document.new_page()
    page.insert_text((72, 72), text)
    contents = document.tobytes()
    document.close()
    return contents


class DocumentApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.client = TestClient(create_app(Path(self.temp_dir.name)))
        self.client.__enter__()

    def tearDown(self) -> None:
        self.client.__exit__(None, None, None)
        self.temp_dir.cleanup()

    def test_upload_persists_analysis_and_graph(self) -> None:
        pdf = make_pdf(
            "Machine learning studies data. Machine learning uses neural networks. "
            "Neural networks support deep learning."
        )
        response = self.client.post(
            "/api/documents",
            files={"file": ("research.pdf", io.BytesIO(pdf), "application/pdf")},
        )

        self.assertEqual(response.status_code, 200)
        uploaded = response.json()
        self.assertEqual(uploaded["status"], "Completed")
        self.assertGreater(uploaded["concepts"], 0)

        listing = self.client.get("/api/documents").json()
        self.assertEqual([item["id"] for item in listing], [uploaded["id"]])

        details = self.client.get(
            f"/api/documents/{uploaded['id']}/analysis"
        ).json()
        self.assertTrue(details["analysis"]["pages"][0]["text"])
        self.assertTrue(details["analysis"]["graph"]["nodes"])

        database_path = Path(self.temp_dir.name) / "knowledgemap.sqlite3"
        stored_pdf = Path(self.temp_dir.name) / "files" / f"{uploaded['id']}.pdf"
        self.assertTrue(database_path.exists())
        self.assertTrue(stored_pdf.exists())

    def test_rejects_non_pdf_upload(self) -> None:
        response = self.client.post(
            "/api/documents",
            files={"file": ("notes.txt", b"not a PDF", "text/plain")},
        )
        self.assertEqual(response.status_code, 415)

    def test_rejects_pdf_without_selectable_text(self) -> None:
        response = self.client.post(
            "/api/documents",
            files={
                "file": (
                    "blank.pdf",
                    make_pdf(""),
                    "application/pdf",
                )
            },
        )
        self.assertEqual(response.status_code, 422)
        self.assertIn("OCR", response.json()["detail"])

    def test_page_count_includes_blank_pages_only_once(self) -> None:
        document = pymupdf.open()
        document.new_page()
        document.new_page().insert_text((72, 72), "Machine learning studies data.")
        pdf = document.tobytes()
        document.close()

        response = self.client.post(
            "/api/documents",
            files={"file": ("with-blank-page.pdf", pdf, "application/pdf")},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["pages"], 2)
        details = self.client.get(
            f"/api/documents/{response.json()['id']}/analysis"
        ).json()
        self.assertEqual(details["analysis"]["empty_pages"], [1])

    def test_delete_removes_document_and_file(self) -> None:
        uploaded = self.client.post(
            "/api/documents",
            files={
                "file": (
                    "research.pdf",
                    make_pdf("Artificial intelligence supports learning."),
                    "application/pdf",
                )
            },
        ).json()
        stored_pdf = Path(self.temp_dir.name) / "files" / f"{uploaded['id']}.pdf"

        response = self.client.delete(f"/api/documents/{uploaded['id']}")

        self.assertEqual(response.status_code, 204)
        self.assertFalse(stored_pdf.exists())
        self.assertEqual(self.client.get("/api/documents").json(), [])


if __name__ == "__main__":
    unittest.main()
