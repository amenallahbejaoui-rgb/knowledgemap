import itertools
import re
from collections import Counter, defaultdict

import pymupdf

MAX_PAGES = 500
MAX_RETURNED_PAGE_CHARACTERS = 4_000
MAX_CONCEPTS = 18

STOP_WORDS = {
    "about", "after", "again", "also", "among", "because", "been", "before",
    "being", "between", "both", "could", "during", "each", "from", "have",
    "into", "more", "most", "other", "over", "same", "such", "than", "that",
    "their", "them", "then", "there", "these", "they", "this", "those",
    "through", "under", "very", "were", "what", "when", "where", "which",
    "while", "with", "would", "your", "and", "are", "for", "not", "the",
    "was", "you", "but", "can", "has", "had", "its", "our", "out", "use",
    "using", "used", "will", "within", "without", "into", "based", "one",
    "two", "may", "might", "many", "much", "some", "any", "all", "how",
    "why", "who", "whose", "does", "did", "do", "get", "got", "like",
    "make", "made", "new", "see", "well", "way", "part", "section",
    "result", "results", "study", "paper", "work", "approach", "method",
}


class PDFProcessingError(ValueError):
    pass


def _is_named_term(term: str, source_text: str) -> bool:
    pattern = re.compile(
        rf"(?<!\w){re.escape(term)}(?!\w)",
        re.IGNORECASE,
    )
    for match in pattern.finditer(source_text):
        words = match.group().split()
        if any(word.isupper() and len(word) > 1 for word in words):
            return True
        if len(words) > 1 and any(word[0].isupper() for word in words[1:]):
            return True
    return False


def _extract_concepts(pages: list[dict[str, object]]) -> list[dict[str, object]]:
    counts: Counter[str] = Counter()
    page_occurrences: dict[str, list[int]] = defaultdict(list)
    sentences: list[tuple[int, str]] = []

    for page in pages:
        page_number = int(page["page"])
        text = str(page["text"])
        for sentence in re.split(r"(?<=[.!?])\s+", text):
            if not sentence.strip():
                continue
            sentences.append((page_number, sentence.strip()))
            words = re.findall(r"[A-Za-z][A-Za-z'-]*", sentence)
            for size in (1, 2, 3):
                for start in range(len(words) - size + 1):
                    phrase_words = words[start : start + size]
                    lowered = [word.lower() for word in phrase_words]
                    if any(
                        word in STOP_WORDS or len(word) < 3
                        for word in lowered
                    ):
                        continue
                    term = " ".join(lowered)
                    if size == 1 and len(term) < 5:
                        continue
                    counts[term] += 1
                    page_occurrences[term].append(page_number)

    source_text = "\n".join(str(page["text"]) for page in pages)
    candidates = [
        term
        for term, count in counts.items()
        if len(term.split()) > 1
        or count > 1
        or _is_named_term(term, source_text)
    ]
    candidates.sort(
        key=lambda term: (
            -(
                counts[term] * (1 + 0.35 * (len(term.split()) - 1))
                + (0.2 if _is_named_term(term, source_text) else 0)
            ),
            term,
        )
    )

    concepts: list[dict[str, object]] = []
    for term in candidates[:MAX_CONCEPTS]:
        matching_sentence = next(
            (
                sentence
                for _, sentence in sentences
                if re.search(rf"\b{re.escape(term)}\b", sentence, re.IGNORECASE)
            ),
            f"{term.title()} was identified as a recurring key phrase.",
        )
        concepts.append(
            {
                "title": term.title(),
                "category": (
                    "Entity" if _is_named_term(term, source_text) else "Concept"
                ),
                "description": matching_sentence[:280],
                "page": page_occurrences[term][0],
                "frequency": counts[term],
            }
        )

    return concepts


def _build_graph(
    document_id: str,
    concepts: list[dict[str, object]],
    pages: list[dict[str, object]],
) -> dict[str, list[dict[str, object]]]:
    count = len(concepts)
    nodes = [
        {
            "id": f"{document_id}-node-{index + 1}",
            "position": {
                "x": round(360 + 300 * (index % 4)),
                "y": round(100 + 180 * (index // 4)),
            },
            "data": {
                "title": str(concept["title"]),
                "category": str(concept["category"]),
                "description": str(concept["description"]),
                "page": int(concept["page"]),
            },
        }
        for index, concept in enumerate(concepts)
    ]

    pair_pages: dict[tuple[int, int], int] = {}
    pair_counts: Counter[tuple[int, int]] = Counter()
    for page in pages:
        page_number = int(page["page"])
        text = str(page["text"])
        for sentence in re.split(r"(?<=[.!?])\s+", text):
            present = [
                index
                for index, concept in enumerate(concepts)
                if re.search(
                    rf"\b{re.escape(str(concept['title']))}\b",
                    sentence,
                    re.IGNORECASE,
                )
            ]
            for left, right in itertools.combinations(present, 2):
                pair = (left, right)
                pair_counts[pair] += 1
                pair_pages.setdefault(pair, page_number)

    edges: list[dict[str, object]] = []
    for index, ((left, right), occurrences) in enumerate(
        pair_counts.most_common(40)
    ):
        denominator = min(
            int(concepts[left]["frequency"]),
            int(concepts[right]["frequency"]),
        )
        edges.append(
            {
                "id": f"{document_id}-edge-{index + 1}",
                "source": nodes[left]["id"],
                "target": nodes[right]["id"],
                "label": "mentioned together",
                "data": {
                    "confidence": round(min(1, occurrences / denominator), 2),
                    "page": pair_pages[(left, right)],
                },
            }
        )

    return {"nodes": nodes, "edges": edges}


def analyze_pdf(contents: bytes, document_id: str) -> dict[str, object]:
    try:
        document = pymupdf.open(stream=contents, filetype="pdf")
    except (pymupdf.FileDataError, ValueError) as error:
        raise PDFProcessingError("The PDF is invalid or unreadable.") from error

    with document:
        if document.needs_pass:
            raise PDFProcessingError("Password-protected PDFs are not supported.")
        if len(document) > MAX_PAGES:
            raise PDFProcessingError(
                f"PDFs with more than {MAX_PAGES} pages are not supported."
            )

        extracted_pages = [
            {"page": page.number + 1, "text": page.get_text("text").strip()}
            for page in document
        ]

    if not any(page["text"] for page in extracted_pages):
        raise PDFProcessingError(
            "No selectable text was found. Scanned PDFs need OCR, which is not enabled yet."
        )

    concepts = _extract_concepts(extracted_pages)
    graph = _build_graph(document_id, concepts, extracted_pages)
    sentences = [
        sentence.strip()
        for sentence in re.split(
            r"(?<=[.!?])\s+",
            " ".join(str(page["text"]) for page in extracted_pages),
        )
        if sentence.strip()
    ]
    summary = " ".join(sentences[:3])[:700]

    return {
        "summary": summary,
        "top_concepts": concepts,
        "empty_pages": [
            int(page["page"]) for page in extracted_pages if not page["text"]
        ],
        "pages": [
            {
                "page": int(page["page"]),
                "text": str(page["text"])[:MAX_RETURNED_PAGE_CHARACTERS],
                "truncated": len(str(page["text"])) > MAX_RETURNED_PAGE_CHARACTERS,
            }
            for page in extracted_pages
        ],
        "graph": graph,
    }
