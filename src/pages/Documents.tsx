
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
import type { DocumentItem, DocumentStatus } from "../types";

interface DocumentsProps {
  documents: DocumentItem[];
  onUploadFiles: (files: FileList | File[]) => Promise<void> | void;
  isUploading: boolean;
  onDeleteDocument: (documentId: string) => Promise<boolean>;
  onGenerateGraph: (documentId: string) => void;
}

export default function DocumentsPage({
  documents,
  onUploadFiles,
  isUploading,
  onDeleteDocument,
  onGenerateGraph,
}: DocumentsProps) {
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
    return documents.filter((doc) => {
      const matchesSearch =
        doc.name.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || doc.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [documents, search, filter]);

  const deleteDocument = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    const deleted = await onDeleteDocument(id);
    if (!deleted) return;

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
    if (!isUploading) void onUploadFiles(e.dataTransfer.files);
  };

  return (
    <div className="documents-page" data-aos="fade-up">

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
          disabled={isUploading}
        >
          <UploadCloud size={18} />
          {isUploading ? "Investigating..." : "Upload PDF"}
        </button>

        <input
          ref={fileInput}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) void onUploadFiles(e.target.files);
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
            <strong>{documents.length}</strong>
          </div>
        </div>

        <div className="document-stat">
          <CheckCircle2 size={19} />
          <div>
            <span>Completed</span>
            <strong>
              {documents.filter(d => d.status === "Completed").length}
            </strong>
          </div>
        </div>

        <div className="document-stat">
          <LoaderCircle size={19} />
          <div>
            <span>Processing</span>
            <strong>
              {documents.filter(d => d.status === "Processing").length}
            </strong>
          </div>
        </div>

        <div className="document-stat">
          <Network size={19} />
          <div>
            <span>Total concepts</span>
            <strong>
              {documents.reduce((sum, doc) => sum + doc.concepts, 0)}
            </strong>
          </div>
        </div>
      </div>

      {/* Upload zone */}
      <div
        data-aos="fade-up"
        data-aos-delay="100"
        className={`documents-dropzone ${dragging ? "dragging" : ""}`}
        aria-disabled={isUploading}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isUploading) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => {
          if (!isUploading) fileInput.current?.click();
        }}
      >
        <div className="dropzone-icon">
          <UploadCloud size={27} />
        </div>

        <div>
          <strong>
            {isUploading ? "Investigating your PDF..." : "Drop your PDF documents here"}
          </strong>
          <p>
            Or <span>browse files</span> from your computer.
          </p>
          <small>PDF files only · Multiple files supported</small>
        </div>
      </div>

      {/* Document library */}
      <section className="panel library-panel" data-aos="fade-up">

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
          Showing {filteredDocs.length} of {documents.length} documents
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

            <section className="details-section investigation-summary">
              <h3>Investigation summary</h3>
              <p>{selectedDoc.summary}</p>
              <span>Extracted concepts</span>
              <div className="investigation-concepts">
                {selectedDoc.top_concepts.map((concept) => (
                  <span key={`${concept.title}-${concept.page}`}>
                    {concept.title} · p. {concept.page}
                  </span>
                ))}
                {selectedDoc.top_concepts.length === 0 && (
                  <span>No key concepts were detected.</span>
                )}
              </div>
            </section>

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
