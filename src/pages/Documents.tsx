
import { useMemo, useRef, useState } from "react";
import {
  Search,
  UploadCloud,
  FileText,
  Trash2,
  Eye,
  Network,
  MoreHorizontal,
  X,
  FilePlus2,
  CheckCircle2,
  LoaderCircle,
  Clock,
  Filter,
  ArrowUpRight,
} from "lucide-react";

import { documents as initialDocuments } from "../data/mockData";

type DocumentStatus = "Completed" | "Processing" | "Uploaded";

interface DocumentItem {
  id: string;
  name: string;
  category: string;
  date: string;
  status: DocumentStatus;
  concepts: number;
  pages: number;
  file?: File;
}

interface DocumentsProps {
  onGenerateGraph: (documentId: string) => void;
}

export default function DocumentsPage({
  onGenerateGraph,
}: DocumentsProps) {
  const [docs, setDocs] = useState<DocumentItem[]>(
  initialDocuments.map((doc) => ({
    ...doc,
    status: doc.status as DocumentStatus,
  }))
);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedDoc, setSelectedDoc] =
    useState<DocumentItem | null>(null);
  const [dragging, setDragging] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);

  const fileInput = useRef<HTMLInputElement>(null);

  const filters = [
    "All",
    "Completed",
    "Processing",
    "Uploaded",
  ];

  const filteredDocs = useMemo(() => {
    return docs.filter((doc) => {
      const matchesSearch =
        doc.name.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || doc.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [docs, search, filter]);

  const uploadFiles = (files: FileList | File[]) => {
    const pdfFiles = Array.from(files).filter(
      (file) => file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
    );

    if (!pdfFiles.length) {
      alert("Please select valid PDF files.");
      return;
    }

    const newDocuments: DocumentItem[] = pdfFiles.map(
      (file, index) => ({
        id: `DOC-${Date.now()}-${index}`,
        name: file.name,
        category: "Uncategorized",
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        status: "Uploaded",
        concepts: 0,
        pages: 0,
        file,
      })
    );

    setDocs((previous) => [...newDocuments, ...previous]);
  };

  const deleteDocument = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    setDocs((previous) =>
      previous.filter((doc) => doc.id !== id)
    );

    setSelectedDoc(null);
    setMenuId(null);
  };

  const statusIcon = (status: DocumentStatus) => {
    if (status === "Completed") {
      return <CheckCircle2 size={14} />;
    }

    if (status === "Processing") {
      return <LoaderCircle size={14} />;
    }

    return <Clock size={14} />;
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    uploadFiles(e.dataTransfer.files);
  };

  return (
    <div className="documents-page">

      {/* Page heading */}
      <div className="documents-heading">
        <div>
          <div className="welcome-tag">
            <FileText size={14} />
            DOCUMENT LIBRARY
          </div>

          <h1>My Documents</h1>

          <p>
            Manage your PDFs and transform them into connected knowledge.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => fileInput.current?.click()}
        >
          <UploadCloud size={18} />
          Upload PDF
        </button>

        <input
          ref={fileInput}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) uploadFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* Summary cards */}
      <div className="document-stats">
        <div className="document-stat">
          <FileText size={19} />
          <div>
            <span>Total documents</span>
            <strong>{docs.length}</strong>
          </div>
        </div>

        <div className="document-stat">
          <CheckCircle2 size={19} />
          <div>
            <span>Completed</span>
            <strong>
              {docs.filter(d => d.status === "Completed").length}
            </strong>
          </div>
        </div>

        <div className="document-stat">
          <LoaderCircle size={19} />
          <div>
            <span>Processing</span>
            <strong>
              {docs.filter(d => d.status === "Processing").length}
            </strong>
          </div>
        </div>

        <div className="document-stat">
          <Network size={19} />
          <div>
            <span>Total concepts</span>
            <strong>
              {docs.reduce((sum, doc) => sum + doc.concepts, 0)}
            </strong>
          </div>
        </div>
      </div>

      {/* Upload zone */}
      <div
        className={`documents-dropzone ${dragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInput.current?.click()}
      >
        <div className="dropzone-icon">
          <UploadCloud size={27} />
        </div>

        <div>
          <strong>Drop your PDF documents here</strong>
          <p>
            Or <span>browse files</span> from your computer.
          </p>
          <small>PDF files only · Multiple files supported</small>
        </div>
      </div>

      {/* Document library */}
      <section className="panel library-panel">

        <div className="panel-header library-header">
          <div>
            <h2>Document Library</h2>
            <p>Browse and manage all your uploaded documents.</p>
          </div>

          <span className="library-count">
            {filteredDocs.length} documents
          </span>
        </div>

        {/* Search and filters */}
        <div className="library-toolbar">
          <div className="document-search library-search">
            <Search size={17} />

            <input
              placeholder="Search by document name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={15} />
              </button>
            )}
          </div>

          <div className="filter-label">
            <Filter size={15} />
            Status:
          </div>

          <div className="status-filters">
            {filters.map((item) => (
              <button
                key={item}
                className={filter === item ? "selected-filter" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="library-table-wrapper">
          <table className="library-table">
            <thead>
              <tr>
                <th>DOCUMENT</th>
                <th>UPLOAD DATE</th>
                <th>PAGES</th>
                <th>CONCEPTS</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredDocs.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <div className="library-document">
                      <div className="pdf-icon">
                        <FileText size={19} />
                      </div>

                      <div>
                        <strong>{doc.name}</strong>
                        <span>{doc.category}</span>
                      </div>
                    </div>
                  </td>

                  <td>{doc.date}</td>

                  <td>{doc.pages || "—"}</td>

                  <td>{doc.concepts || "—"}</td>

                  <td>
                    <span className={`status ${
                      doc.status.toLowerCase()
                    }`}>
                      {statusIcon(doc.status)}
                      {doc.status}
                    </span>
                  </td>

                  <td>
                    <div className="document-actions">
                      <button
                        className="icon-button"
                        title="View details"
                        onClick={() => setSelectedDoc(doc)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        className="icon-button"
                        title="More actions"
                        onClick={() =>
                          setMenuId(menuId === doc.id ? null : doc.id)
                        }
                      >
                        <MoreHorizontal size={19} />
                      </button>

                      {menuId === doc.id && (
                        <div className="document-menu">
                          <button onClick={() => {
                            setSelectedDoc(doc);
                            setMenuId(null);
                          }}>
                            <Eye size={15} /> View details
                          </button>

                          <button
                            onClick={() => deleteDocument(doc.id)}
                            className="delete-action"
                          >
                            <Trash2 size={15} /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredDocs.length === 0 && (
            <div className="library-empty">
              <FilePlus2 size={28} />
              <strong>No documents found</strong>
              <p>Try another search or upload a PDF document.</p>
            </div>
          )}
        </div>

        <div className="library-footer">
          Showing {filteredDocs.length} of {docs.length} documents
        </div>
      </section>

      {/* Document details modal */}
      {selectedDoc && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedDoc(null)}
        >
          <div
            className="document-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Document Details</h2>
                <p>Document information and available actions.</p>
              </div>

              <button
                className="icon-button"
                onClick={() => setSelectedDoc(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-document">
              <div className="pdf-icon large">
                <FileText size={26} />
              </div>

              <div>
                <strong>{selectedDoc.name}</strong>
                <span>{selectedDoc.id}</span>
              </div>
            </div>

            <div className="modal-details">
              <div>
                <span>Category</span>
                <strong>{selectedDoc.category}</strong>
              </div>

              <div>
                <span>Upload date</span>
                <strong>{selectedDoc.date}</strong>
              </div>

              <div>
                <span>Pages</span>
                <strong>{selectedDoc.pages || "Not extracted"}</strong>
              </div>

              <div>
                <span>Extracted concepts</span>
                <strong>{selectedDoc.concepts}</strong>
              </div>

              <div>
                <span>Processing status</span>
                <strong>{selectedDoc.status}</strong>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="secondary-button"
                onClick={() => deleteDocument(selectedDoc.id)}
              >
                <Trash2 size={16} />
                Delete
              </button>

              <button
                className="primary-button"
                disabled={selectedDoc.status !== "Completed"}
                onClick={() => {
                  onGenerateGraph(selectedDoc.id);
                  setSelectedDoc(null);
                }}
              >
                <Network size={16} />
                Generate Graph
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
