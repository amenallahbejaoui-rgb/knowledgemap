export type DocumentStatus = "Completed" | "Processing" | "Uploaded";
export type NodeCategory = "Concept" | "Entity";

export interface ExtractedConcept {
  title: string;
  category: NodeCategory;
  description: string;
  page: number;
  frequency: number;
}

export interface DocumentItem {
  id: string;
  name: string;
  category: string;
  date: string;
  status: DocumentStatus;
  pages: number;
  concepts: number;
  relationships: number;
  summary: string;
  top_concepts: ExtractedConcept[];
}

export interface GraphNodeData extends Record<string, unknown> {
  title: string;
  category: NodeCategory;
  description: string;
  page: number;
}

export interface GraphNodeRecord {
  id: string;
  position: { x: number; y: number };
  data: GraphNodeData;
}

export interface GraphEdgeRecord {
  id: string;
  source: string;
  target: string;
  label: string;
  data: {
    confidence: number;
    page: number;
  };
}

export interface ExtractedPage {
  page: number;
  text: string;
  truncated: boolean;
}

export interface DocumentAnalysis {
  summary: string;
  top_concepts: ExtractedConcept[];
  empty_pages: number[];
  pages: ExtractedPage[];
  graph: {
    nodes: GraphNodeRecord[];
    edges: GraphEdgeRecord[];
  };
}

export interface DocumentAnalysisResponse extends DocumentItem {
  analysis: DocumentAnalysis;
}
