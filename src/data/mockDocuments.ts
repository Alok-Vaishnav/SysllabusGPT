export type DocumentType = "PDF" | "DOCX" | "TXT";
export type DocumentStatus = "Uploaded" | "Processing" | "Processed" | "Failed";

export interface StudyDocument {
  id: string;
  name: string;
  type: DocumentType;
  size: string;
  uploadDate: string;
  status: DocumentStatus;
  pages: number;
  category: string;
  excerpt: string;
}

export const initialDocuments: StudyDocument[] = [
  {
    id: "doc-1",
    name: "Computer Networks.pdf",
    type: "PDF",
    size: "3.4 MB",
    uploadDate: "Dec 4, 2026",
    status: "Processed",
    pages: 48,
    category: "Lecture Notes",
    excerpt:
      "Unit 2 — The OSI Reference Model divides network communication into seven distinct layers: Physical, Data Link, Network, Transport, Session, Presentation, and Application. Each layer encapsulates protocol headers as data passes downward.",
  },
  {
    id: "doc-2",
    name: "Data Structures.pdf",
    type: "PDF",
    size: "2.8 MB",
    uploadDate: "Dec 5, 2026",
    status: "Processed",
    pages: 64,
    category: "Course Material",
    excerpt:
      "Unit 3 — Balanced Search Trees & Graph Traversals: AVL trees maintain a balance factor of {-1, 0, +1} via single and double rotations, guaranteeing O(log n) lookup, insertion, and deletion.",
  },
  {
    id: "doc-3",
    name: "Operating Systems Notes.docx",
    type: "DOCX",
    size: "1.2 MB",
    uploadDate: "Dec 6, 2026",
    status: "Processed",
    pages: 29,
    category: "Study Notes",
    excerpt:
      "Deadlock Characterization: A deadlock situation can arise if and only if four conditions hold simultaneously—Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.",
  },
  {
    id: "doc-4",
    name: "Previous Year Question Paper.pdf",
    type: "PDF",
    size: "1.9 MB",
    uploadDate: "Dec 7, 2026",
    status: "Processed",
    pages: 12,
    category: "Exam Archive",
    excerpt:
      "Section B (10 Marks): Explain BCNF and 3NF with an example relation. Normalize the given schema R(A, B, C, D) and identify candidate keys. [Asked in May 2024 & Nov 2025]",
  },
  {
    id: "doc-5",
    name: "CS301 Semester Syllabus.txt",
    type: "TXT",
    size: "84 KB",
    uploadDate: "Dec 8, 2026",
    status: "Processing",
    pages: 6,
    category: "Syllabus",
    excerpt:
      "Course Objectives: Understand layered network architecture, relational database normalization, CPU scheduling policies, and asymptotic complexity analysis across Units 1–5.",
  },
  {
    id: "doc-6",
    name: "DBMS Notes.pdf",
    type: "PDF",
    size: "2.1 MB",
    uploadDate: "Dec 8, 2026",
    status: "Processed",
    pages: 36,
    category: "Database Systems",
    excerpt:
      "Normalization reduces redundancy and update anomalies. Compare 1NF, 2NF, 3NF, and BCNF; a relation is in BCNF when every determinant is a candidate key.",
  },
];
