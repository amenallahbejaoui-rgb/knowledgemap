export type DocumentStatus = "Completed" | "Processing" | "Uploaded";

export interface DocumentItem {
  id: string;
  name: string;
  category: string;
  date: string;
  status: DocumentStatus;
  concepts: number;
  pages: number;
  relationships: number;
  file?: File;
}

export const documents: DocumentItem[] = [
  {
    id: "DOC-001",
    name: "Introduction to Artificial Intelligence.pdf",
    category: "Artificial Intelligence",
    date: "Dec 21, 2026",
    status: "Completed",
    concepts: 42,
    pages: 28,
    relationships: 68,
  },
  {
    id: "DOC-002",
    name: "Machine Learning Fundamentals.pdf",
    category: "Machine Learning",
    date: "Dec 20, 2026",
    status: "Completed",
    concepts: 36,
    pages: 45,
    relationships: 54,
  },
  {
    id: "DOC-003",
    name: "Deep Learning Research.pdf",
    category: "Deep Learning",
    date: "Dec 19, 2026",
    status: "Processing",
    concepts: 0,
    pages: 62,
    relationships: 0,
  },
  {
    id: "DOC-004",
    name: "Natural Language Processing.pdf",
    category: "NLP",
    date: "Dec 18, 2026",
    status: "Completed",
    concepts: 28,
    pages: 31,
    relationships: 43,
  },
];

export const getDashboardStats = (items: DocumentItem[]) => [
  {
    title: "Total Documents",
    value: String(items.length),
    change: "in your library",
    icon: "files",
  },
  {
    title: "Knowledge Graphs",
    value: String(items.filter((doc) => doc.status === "Completed").length),
    change: "generated",
    icon: "network",
  },
  {
    title: "Extracted Concepts",
    value: items.reduce((total, doc) => total + doc.concepts, 0).toLocaleString(),
    change: "across documents",
    icon: "brain",
  },
  {
    title: "Relationships",
    value: items.reduce((total, doc) => total + doc.relationships, 0).toLocaleString(),
    change: "in your graphs",
    icon: "git-branch",
  },
];