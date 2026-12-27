
import { useMemo, useState } from "react";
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
} from "lucide-react";

type GraphNodeData = {
  title: string;
  category: "Concept" | "Entity";
  description: string;
};

type GraphNode = Node<GraphNodeData>;

const initialNodes: GraphNode[] = [
  {
    id: "ai",
    position: { x: 400, y: 240 },
    data: {
      title: "Artificial Intelligence",
      category: "Concept",
      description: "The broad field of creating intelligent systems capable of performing tasks that normally require human intelligence.",
    },
    style: {
      background: "#5269e8",
      color: "white",
      border: "2px solid #4056d1",
      borderRadius: "50%",
      width: 145,
      height: 145,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontWeight: 700,
      fontSize: 12,
      padding: 15,
    },
  },
  {
    id: "ml",
    position: { x: 120, y: 60 },
    data: {
      title: "Machine Learning",
      category: "Concept",
      description: "A branch of AI that enables systems to learn patterns from data and improve their performance.",
    },
    style: {
      background: "#e9edff",
      color: "#5269e8",
      border: "2px solid #aab9ff",
      borderRadius: "50%",
      width: 105,
      height: 105,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontWeight: 700,
      fontSize: 11,
      padding: 10,
    },
  },
  {
    id: "dl",
    position: { x: 120, y: 390 },
    data: {
      title: "Deep Learning",
      category: "Concept",
      description: "A subset of machine learning that uses multi-layer neural networks to learn complex representations.",
    },
    style: {
      background: "#e9edff",
      color: "#5269e8",
      border: "2px solid #aab9ff",
      borderRadius: "50%",
      width: 105,
      height: 105,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontWeight: 700,
      fontSize: 11,
      padding: 10,
    },
  },
  {
    id: "nlp",
    position: { x: 690, y: 60 },
    data: {
      title: "Natural Language Processing",
      category: "Concept",
      description: "A field of AI focused on enabling computers to understand and process human language.",
    },
    style: {
      background: "#f2eaff",
      color: "#9365cf",
      border: "2px solid #c7a7ef",
      borderRadius: "50%",
      width: 115,
      height: 115,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontWeight: 700,
      fontSize: 10,
      padding: 10,
    },
  },
  {
    id: "cv",
    position: { x: 690, y: 390 },
    data: {
      title: "Computer Vision",
      category: "Concept",
      description: "A field of AI that allows machines to interpret and understand visual information.",
    },
    style: {
      background: "#f2eaff",
      color: "#9365cf",
      border: "2px solid #c7a7ef",
      borderRadius: "50%",
      width: 105,
      height: 105,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontWeight: 700,
      fontSize: 11,
      padding: 10,
    },
  },
  {
    id: "nn",
    position: { x: 390, y: 60 },
    data: {
      title: "Neural Networks",
      category: "Concept",
      description: "Computational models inspired by biological neural systems, used in machine learning and deep learning.",
    },
    style: {
      background: "#e9edff",
      color: "#5269e8",
      border: "2px solid #aab9ff",
      borderRadius: "50%",
      width: 105,
      height: 105,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontWeight: 700,
      fontSize: 11,
      padding: 10,
    },
  },
  {
    id: "transformers",
    position: { x: 400, y: 450 },
    data: {
      title: "Transformers",
      category: "Entity",
      description: "A neural network architecture based on attention mechanisms, widely used in modern NLP.",
    },
    style: {
      background: "#fff0e4",
      color: "#c47a38",
      border: "2px solid #f1c69e",
      borderRadius: "50%",
      width: 105,
      height: 105,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontWeight: 700,
      fontSize: 11,
      padding: 10,
    },
  },
];

const initialEdges: Edge[] = [
  {
    id: "e1",
    source: "ai",
    target: "ml",
    label: "includes",
    animated: true,
    style: { stroke: "#8b9df0", strokeWidth: 2 },
  },
  {
    id: "e2",
    source: "ai",
    target: "dl",
    label: "includes",
    style: { stroke: "#8b9df0", strokeWidth: 2 },
  },
  {
    id: "e3",
    source: "ai",
    target: "nlp",
    label: "applied in",
    style: { stroke: "#b99ae5", strokeWidth: 2 },
  },
  {
    id: "e4",
    source: "ai",
    target: "cv",
    label: "applied in",
    style: { stroke: "#b99ae5", strokeWidth: 2 },
  },
  {
    id: "e5",
    source: "ml",
    target: "nn",
    label: "uses",
    style: { stroke: "#8b9df0", strokeWidth: 2 },
  },
  {
    id: "e6",
    source: "dl",
    target: "nn",
    label: "uses",
    style: { stroke: "#8b9df0", strokeWidth: 2 },
  },
  {
    id: "e7",
    source: "nn",
    target: "transformers",
    label: "architecture",
    style: { stroke: "#c99b70", strokeWidth: 2 },
  },
  {
    id: "e8",
    source: "nlp",
    target: "transformers",
    label: "uses",
    style: { stroke: "#c99b70", strokeWidth: 2 },
  },
];

type DocumentGraphConfig = {
  title: string;
  nodeIds: string[];
};

const documentGraphs: Record<string, DocumentGraphConfig> = {
  "DOC-001": {
    title: "Artificial Intelligence",
    nodeIds: ["ai", "ml", "dl", "nlp", "cv", "nn", "transformers"],
  },
  "DOC-002": {
    title: "Machine Learning",
    nodeIds: ["ml", "nn", "dl", "ai"],
  },
  "DOC-003": {
    title: "Deep Learning",
    nodeIds: ["dl", "nn", "transformers", "ml"],
  },
  "DOC-004": {
    title: "Natural Language Processing",
    nodeIds: ["nlp", "transformers", "ai", "nn"],
  },
};

const getDocumentGraph = (documentId?: string) => {
  const config =
    (documentId && documentGraphs[documentId]) ||
    documentGraphs["DOC-001"];
  const nodes = initialNodes.filter((node) =>
    config.nodeIds.includes(node.id)
  );
  const nodeIds = new Set(nodes.map((node) => node.id));
  const edges = initialEdges.filter(
    (edge) =>
      nodeIds.has(edge.source) && nodeIds.has(edge.target)
  );

  return { title: config.title, nodes, edges };
};

interface KnowledgeGraphPageProps {
  documentId?: string;
}

export default function KnowledgeGraphPage({
  documentId,
}: KnowledgeGraphPageProps) {
  const documentGraph = getDocumentGraph(documentId);

  const [nodes, setNodes, onNodesChange] =
    useNodesState<GraphNode>(documentGraph.nodes);

  const [edges, setEdges, onEdgesChange] =
    useEdgesState(documentGraph.edges);

  const [selectedNode, setSelectedNode] =
    useState<GraphNode | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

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

  const visibleNodeIds = new Set(
    visibleNodes.map((node) => node.id)
  );

  const visibleEdges = edges.filter(
    (edge) =>
      visibleNodeIds.has(edge.source) &&
      visibleNodeIds.has(edge.target)
  );

  const updateGraph = () => {
    setNodes(documentGraph.nodes);
    setEdges(documentGraph.edges);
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

      {/* Heading */}
      <div className="graph-page-heading" data-aos="fade-up">
        <div>
          <div className="welcome-tag">
            <Network size={14} />
            KNOWLEDGE EXPLORER
          </div>

          <h1>Knowledge Graphs</h1>

          <p>
            {documentId
              ? `${documentGraph.title} (${documentId})`
              : "Explore concepts and discover relationships between ideas."}
          </p>
        </div>

        <button
          className="secondary-button graph-reset"
          onClick={updateGraph}
        >
          <Maximize2 size={16} />
          Reset Graph
        </button>
      </div>

      {/* Statistics */}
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

      {/* Graph workspace */}
      <section className="panel graph-workspace" data-aos="fade-up" data-aos-delay="150">

        <div className="graph-toolbar">
          <div className="graph-search">
            <Search size={16} />

            <input
              placeholder="Search concepts or entities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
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

          {/* Canvas */}
          <div className="graph-canvas">
            <ReactFlow
              nodes={visibleNodes}
              edges={visibleEdges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={(_, node) =>
                setSelectedNode(node as GraphNode)
              }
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
                nodeColor={(node) => {
                  const data = node.data as GraphNodeData;
                  return data.category === "Concept"
                    ? "#5269e8"
                    : "#c47a38";
                }}
                maskColor="rgba(240,243,250,0.65)"
              />
            </ReactFlow>

            <div className="graph-canvas-label">
              <Network size={14} />
              Interactive Graph
            </div>
          </div>

          {/* Details panel */}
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
                  >
                    <X size={17} />
                  </button>
                </div>

                <span className={`node-category ${
                  selectedNode.data.category.toLowerCase()
                }`}>
                  {selectedNode.data.category}
                </span>

                <div className="details-section">
                  <span>Description</span>
                  <p>{selectedNode.data.description}</p>
                </div>

                <div className="details-section">
                  <span>Connected nodes</span>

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
                        <button
                          key={edge.id}
                          className="connected-node"
                          onClick={() =>
                            setSelectedNode(otherNode)
                          }
                        >
                          <CircleDot size={14} />
                          <span>{otherNode.data.title}</span>
                        </button>
                      );
                    })}
                </div>
              </>
            ) : (
              <div className="details-empty">
                <Network size={30} />
                <strong>Explore your knowledge</strong>
                <p>
                  Select a node in the graph to inspect its
                  description and connected concepts.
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
    </div>
  );
}
