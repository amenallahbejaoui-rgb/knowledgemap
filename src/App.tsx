import { useEffect, useMemo, useRef, useState } from "react";
import AOS from "aos";
import {
  Search,
  Bell,
  Plus,
  UploadCloud,
  FileText,
  MoreHorizontal,
  ArrowUpRight,
  ArrowRight,
  Network,
  Clock3,
  CheckCircle2,
  LoaderCircle,
  Sparkles,
  ChevronDown,
  
} from "lucide-react";
import DocumentsPage from "./pages/Documents";
import Sidebar from "./components/Sidebar";
import StatCard from "./components/StatCard";
import {
  documents,
  getDashboardStats,
  type DocumentItem,
} from "./data/mockData";
import KnowledgeGraphPage from "./pages/KnowledgeGraph";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [documentItems, setDocumentItems] =
    useState<DocumentItem[]>(documents);
  const [selectedDocumentId, setSelectedDocumentId] =
    useState<string>("DOC-001");
  const [search, setSearch] = useState("");
  const [recentlyAddedFiles, setRecentlyAddedFiles] = useState<string[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    AOS.refreshHard();
  }, [activePage, documentItems.length]);

  const filteredDocuments = useMemo(() => {
    return documentItems.filter((doc) =>
      doc.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [documentItems, search]);

  const handleUpload = (files: FileList | File[] | null) => {
    if (!files) return;

    const pdfs = Array.from(files).filter(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
    );

    if (pdfs.length === 0) {
      window.alert("Please select valid PDF files.");
      return;
    }

    const newDocuments: DocumentItem[] = pdfs.map((file, index) => ({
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
      relationships: 0,
      file,
    }));

    setDocumentItems((previous) => [...newDocuments, ...previous]);
    setRecentlyAddedFiles(pdfs.map((file) => file.name));
  };

  const handleDeleteDocument = (documentId: string) => {
    setDocumentItems((previous) =>
      previous.filter((doc) => doc.id !== documentId)
    );
  };

  const dashboardStats = getDashboardStats(documentItems);

  const renderContent = () => {
    if (activePage === "Documents") {
      return (
        <DocumentsPage
          documents={documentItems}
          onUploadFiles={handleUpload}
          onDeleteDocument={handleDeleteDocument}
          onGenerateGraph={(documentId) => {
            setSelectedDocumentId(documentId);
            setActivePage("Knowledge Graphs");
          }}
        />
      );
    }
    if (activePage === "Knowledge Graphs") {
      return (
        <KnowledgeGraphPage
          key={selectedDocumentId}
          documentId={selectedDocumentId}
        />
      );
    }

    if (activePage !== "Dashboard") {
      return (
        <div className="empty-page">
          <div className="empty-icon">
            <Network size={30} />
          </div>
          <h2>{activePage}</h2>
          <p>
            This section is part of the KnowledgeMap workspace.
            We'll implement it in the next development phase.
          </p>
          <button
            className="primary-button"
            onClick={() => setActivePage("Dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      );
    }

    return (
      <>
        {/* Welcome section */}
        <section className="welcome-section" data-aos="fade-up">
          <div>
            <div className="welcome-tag">
              <Sparkles size={14} />
              YOUR KNOWLEDGE WORKSPACE
            </div>
            <h1>Welcome back!</h1>
            <p>
              Explore your documents and discover connections
              between ideas.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => setActivePage("Documents")}
          >
            <Plus size={18} />
            Upload Document
          </button>
        </section>

        {/* Statistics */}
        <section className="stats-grid" data-aos="fade-up" data-aos-delay="100">
          {dashboardStats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </section>

        {/* Main content */}
        <section className="dashboard-grid" data-aos="fade-up" data-aos-delay="150">

          {/* Recent documents */}
          <div className="panel documents-panel">
            <div className="panel-header">
              <div>
                <h2>Recent Documents</h2>
                <p>Your recently uploaded PDF documents</p>
              </div>

              <button
                className="text-button"
                onClick={() => setActivePage("Documents")}
              >
                View all <ArrowRight size={15} />
              </button>
            </div>

            <div className="document-search">
              <Search size={17} />
              <input
                placeholder="Search documents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="document-table">
              <div className="table-heading">
                <span>DOCUMENT</span>
                <span>DATE</span>
                <span>STATUS</span>
                <span>CONCEPTS</span>
                <span></span>
              </div>

              {filteredDocuments.map((doc) => (
                <div className="document-row" key={doc.id}>
                  <div className="document-name">
                    <div className="pdf-icon">
                      <FileText size={19} />
                    </div>
                    <div>
                      <strong>{doc.name}</strong>
                      <span>{doc.category}</span>
                    </div>
                  </div>

                  <span className="date-cell">{doc.date}</span>

                  <span>
                    <span
                      className={`status ${
                        doc.status === "Completed"
                          ? "completed"
                          : "processing"
                      }`}
                    >
                      {doc.status === "Completed" ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <LoaderCircle size={13} />
                      )}
                      {doc.status}
                    </span>
                  </span>

                  <span className="concept-count">
                    {doc.concepts || "—"}
                  </span>

                  <button
                    className="icon-button"
                    aria-label={`View graph for ${doc.name}`}
                    disabled={doc.status !== "Completed"}
                    onClick={() => {
                      setSelectedDocumentId(doc.id);
                      setActivePage("Knowledge Graphs");
                    }}
                  >
                    <MoreHorizontal size={19} />
                  </button>
                </div>
              ))}

              {filteredDocuments.length === 0 && (
                <div className="no-results">
                  No documents found.
                </div>
              )}
            </div>

            <div className="table-footer">
              Showing {filteredDocuments.length} documents
              <button onClick={() => setSearch("")}>Clear search</button>
            </div>
          </div>

          {/* Right column */}
          <div className="right-column">

            {/* Knowledge graph preview */}
            <div className="panel graph-panel">
              <div className="panel-header">
                <div>
                  <h2>Knowledge Overview</h2>
                  <p>Your connected knowledge</p>
                </div>
                <button
                  className="icon-button"
                  onClick={() => setActivePage("Knowledge Graphs")}
                >
                  <ArrowUpRight size={19} />
                </button>
              </div>

              <div className="graph-preview">
                <div className="graph-line line-one" />
                <div className="graph-line line-two" />
                <div className="graph-line line-three" />
                <div className="graph-line line-four" />

                <div className="graph-node node-main">
                  <Network size={19} />
                  <span>AI</span>
                </div>

                <div className="graph-node node-one">ML</div>
                <div className="graph-node node-two">NLP</div>
                <div className="graph-node node-three">DL</div>
                <div className="graph-node node-four">CV</div>
              </div>

              <div className="graph-legend">
                <span><i className="legend-dot blue" /> Concepts</span>
                <span><i className="legend-dot purple" /> Entities</span>
              </div>

              <button
                className="graph-button"
                onClick={() => setActivePage("Knowledge Graphs")}
              >
                Explore knowledge graphs
                <ArrowRight size={16} />
              </button>
            </div>

            {/* Quick upload */}
            <div className="panel upload-panel">
              <div className="upload-heading">
                <div className="upload-icon">
                  <UploadCloud size={21} />
                </div>
                <div>
                  <h2>Quick Upload</h2>
                  <p>Turn a PDF into knowledge</p>
                </div>
              </div>

              <button
                className="dropzone"
                onClick={() => fileInput.current?.click()}
              >
                <UploadCloud size={24} />
                <strong>Click to upload PDF</strong>
                <span>PDF files only</span>
              </button>

              <input
                ref={fileInput}
                type="file"
                accept=".pdf,application/pdf"
                multiple
                hidden
                onChange={(e) => {
                  handleUpload(e.target.files);
                  e.target.value = "";
                }}
              />

              {recentlyAddedFiles.length > 0 && (
                <div className="upload-feedback">
                  {recentlyAddedFiles.slice(-2).map((file, i) => (
                    <div key={`${file}-${i}`}>
                      <FileText size={14} />
                      <span>{file}</span>
                    </div>
                  ))}
                  <span>
                    Files selected. Backend processing will be added later.
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Activity */}
        <section className="panel activity-panel" data-aos="fade-up">
          <div className="panel-header">
            <div>
              <h2>Recent Activity</h2>
              <p>What's happening in your workspace</p>
            </div>
            <Clock3 size={19} className="muted-icon" />
          </div>

          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-symbol green">
                <CheckCircle2 size={17} />
              </div>
              <div>
                <strong>Knowledge graph generated</strong>
                <p>Introduction to Artificial Intelligence.pdf</p>
              </div>
              <span>2 hours ago</span>
            </div>

            <div className="activity-item">
              <div className="activity-symbol blue">
                <UploadCloud size={17} />
              </div>
              <div>
                <strong>New document uploaded</strong>
                <p>Deep Learning Research.pdf</p>
              </div>
              <span>Yesterday</span>
            </div>

            <div className="activity-item">
              <div className="activity-symbol purple">
                <Network size={17} />
              </div>
              <div>
                <strong>New concepts extracted</strong>
                <p>36 concepts discovered in Machine Learning Fundamentals</p>
              </div>
              <span>2 days ago</span>
            </div>
          </div>
        </section>
      </>
    );
  };

  return (
    <div className="app-container">
      <Sidebar
        activePage={activePage}
        onNavigate={(page) =>
          setActivePage(page === "Upload Document" ? "Documents" : page)
        }
      />

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">
            <div className="top-search">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <kbd>⌘ K</kbd>
            </div>

            <button className="notification-button" aria-label="Notifications">
              <Bell size={19} />
              <i />
            </button>

            <div className="top-profile">
              <div className="avatar">AB</div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="page-content">
          {renderContent()}
        </div>

        <footer className="footer">
          <span>© 2026 KnowledgeMap</span>
          <span>Transform documents into knowledge.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;