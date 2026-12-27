import { useEffect, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import {
  Search,
  Network,
  X,
  Brain,
  GitBranch,
  CircleDot,
  Maximize2,
  ArrowLeft,
} from "lucide-react";
import {
  fetchDocumentAnalysis,
  getApiErrorMessage,
} from "../services/api";
import type {
  DocumentAnalysisResponse,
  GraphEdgeRecord,
  GraphNodeData,
  GraphNodeRecord,
} from "../types";

type GraphNode = Node<GraphNodeData>;
type GraphEdgeData = GraphEdgeRecord["data"];
type GraphEdge = Edge<GraphEdgeData>;

interface KnowledgeGraphPageProps {
  documentId: string | null;
  onBackToDocuments: () => void;
}

function styleGraphNode(node: GraphNodeRecord): GraphNode {
  const isConcept = node.data.category === "Concept";
  return {
    ...node,
    style: {
      background: isConcept ? "#e9edff" : "#fff0e4",
      color: isConcept ? "#5269e8" : "#c47a38",
      border: `2px solid ${isConcept ? "#aab9ff" : "#f1c69e"}`,
      borderRadius: "50%",
      width: 120,
      height: 120,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontWeight: 700,
      fontSize: 11,
      padding: 10,
    },
  };
}

export default function KnowledgeGraphPage({
  documentId,
  onBackToDocuments,
}: KnowledgeGraphPageProps) {
  const [analysis, setAnalysis] =
    useState<DocumentAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(documentId));
  const [error, setError] = useState<string | null>(null);
  const [nodes, setNodes, onNodesChange] =
    useNodesState<GraphNode>([]);
  const [edges, setEdges, onEdgesChange] =
    useEdgesState<GraphEdge>([]);
  const [selectedNode, setSelectedNode] =
    useState<GraphNode | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    if (!documentId) return;

    let isCurrent = true;
    fetchDocumentAnalysis(documentId)
      .then((result) => {
        if (!isCurrent) return;
        setAnalysis(result);
        setNodes(result.analysis.graph.nodes.map(styleGraphNode));
        setEdges(result.analysis.graph.edges);
      })
      .catch((requestError: unknown) => {
        if (isCurrent) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [documentId, setEdges, setNodes]);

  const visibleNodes = useMemo(() => {
    return nodes.filter((node) => {
      const matchesSearch = node.data.title
        .toLowerCase()
        .includes(search.toLowerCase());
      const matchesFilter =
        filter === "All" || node.data.category === filter;
      return matchesSearch && matchesFilter;
    });
  }, [nodes, search, filter]);

  const visibleNodeIds = new Set(visibleNodes.map((node) => node.id));
  const visibleEdges = edges.filter(
    (edge) =>
      visibleNodeIds.has(edge.source) &&
      visibleNodeIds.has(edge.target)
  );

  const resetGraph = () => {
    if (!analysis) return;
    setNodes(analysis.analysis.graph.nodes.map(styleGraphNode));
    setEdges(analysis.analysis.graph.edges);
    setSelectedNode(null);
    setSearch("");
    setFilter("All");
  };

  const concepts = nodes.filter(
    (node) => node.data.category === "Concept"
  ).length;
  const entities = nodes.filter(
    (node) => node.data.category === "Entity"
  ).length;

  return (
    <div className="knowledge-graph-page">
      <div className="graph-page-heading" data-aos="fade-up">
        <div>
          <div className="welcome-tag">
            <Network size={14} />
            KNOWLEDGE EXPLORER
          </div>
          <h1>{analysis?.name ?? "Knowledge Graph"}</h1>
          <p>
            {analysis?.analysis.summary ??
              "Explore concepts and relationships extracted from your PDF."}
          </p>
        </div>

        <button
          className="secondary-button graph-reset"
          onClick={resetGraph}
          disabled={!analysis || isLoading}
        >
          <Maximize2 size={16} />
          Reset Graph
        </button>
      </div>

      <div className="graph-stats" data-aos="fade-up" data-aos-delay="100">
        <div>
          <Network size={18} />
          <span>Total Nodes</span>
          <strong>{nodes.length}</strong>
        </div>
        <div>
          <Brain size={18} />
          <span>Concepts</span>
          <strong>{concepts}</strong>
        </div>
        <div>
          <CircleDot size={18} />
          <span>Entities</span>
          <strong>{entities}</strong>
        </div>
        <div>
          <GitBranch size={18} />
          <span>Relationships</span>
          <strong>{edges.length}</strong>
        </div>
      </div>

      {isLoading && (
        <div className="api-message" role="status">
          Loading extracted graph...
        </div>
      )}
      {error && (
        <div className="api-message error" role="alert">
          {error}
        </div>
      )}
      {!documentId && !isLoading && (
        <div className="graph-empty-state">
          <Network size={30} />
          <strong>Select an analyzed document to explore its graph.</strong>
          <button className="secondary-button" onClick={onBackToDocuments}>
            <ArrowLeft size={16} />
            View documents
          </button>
        </div>
      )}

      {analysis && !isLoading && (
        <section
          className="panel graph-workspace"
          data-aos="fade-up"
          data-aos-delay="150"
        >
          <div className="graph-toolbar">
            <div className="graph-search">
              <Search size={16} />
              <input
                placeholder="Search concepts or entities..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="graph-filters">
              {["All", "Concept", "Entity"].map((item) => (
                <button
                  key={item}
                  className={filter === item ? "active" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="graph-layout">
            <div className="graph-canvas">
              {nodes.length > 0 ? (
                <ReactFlow
                  nodes={visibleNodes}
                  edges={visibleEdges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onNodeClick={(_, node) => setSelectedNode(node)}
                  onPaneClick={() => setSelectedNode(null)}
                  fitView
                  fitViewOptions={{ padding: 0.2 }}
                  minZoom={0.2}
                  maxZoom={2}
                >
                  <Background
                    variant={BackgroundVariant.Dots}
                    gap={18}
                    size={1}
                    color="#dce2f0"
                  />
                  <Controls />
                  <MiniMap
                    nodeColor={(node) =>
                      node.data.category === "Concept"
                        ? "#5269e8"
                        : "#c47a38"
                    }
                    maskColor="rgba(240,243,250,0.65)"
                  />
                </ReactFlow>
              ) : (
                <div className="graph-empty-state">
                  <Network size={30} />
                  <strong>No concepts were found in this PDF.</strong>
                  <p>The document text was extracted, but no key phrases were detected.</p>
                </div>
              )}
              <div className="graph-canvas-label">
                <Network size={14} />
                Extracted Knowledge Graph
              </div>
            </div>

            <aside className="graph-details">
              {selectedNode ? (
                <>
                  <div className="details-heading">
                    <div>
                      <span>NODE DETAILS</span>
                      <h3>{selectedNode.data.title}</h3>
                    </div>
                    <button
                      className="icon-button"
                      onClick={() => setSelectedNode(null)}
                      aria-label="Close node details"
                    >
                      <X size={17} />
                    </button>
                  </div>
                  <span
                    className={`node-category ${selectedNode.data.category.toLowerCase()}`}
                  >
                    {selectedNode.data.category}
                  </span>
                  <div className="details-section">
                    <span>Description</span>
                    <p>{selectedNode.data.description}</p>
                  </div>
                  <div className="details-section">
                    <span>Source</span>
                    <p>{analysis.name}, page {selectedNode.data.page}</p>
                  </div>
                  <div className="details-section">
                    <span>Connected concepts</span>
                    {edges
                      .filter(
                        (edge) =>
                          edge.source === selectedNode.id ||
                          edge.target === selectedNode.id
                      )
                      .map((edge) => {
                        const otherId =
                          edge.source === selectedNode.id
                            ? edge.target
                            : edge.source;
                        const otherNode = nodes.find(
                          (node) => node.id === otherId
                        );
                        if (!otherNode) return null;

                        return (
                          <div className="connected-node" key={edge.id}>
                            <CircleDot size={14} />
                            <span>
                              {otherNode.data.title} · {edge.label} · p.{" "}
                              {edge.data?.page}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </>
              ) : (
                <div className="details-empty">
                  <Network size={30} />
                  <strong>Explore your knowledge</strong>
                  <p>
                    Select a graph node to inspect its description, source page,
                    and connections.
                  </p>
                </div>
              )}
            </aside>
          </div>

          <div className="graph-footer">
            <span>
              Showing {visibleNodes.length} of {nodes.length} nodes
            </span>
            <div className="graph-legend">
              <span><i className="legend-dot blue" /> Concepts</span>
              <span><i className="legend-dot purple" /> Entities</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
