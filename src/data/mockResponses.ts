import type { StudyDocument } from "./mockDocuments";

export interface SourceReference {
  documentName: string;
  page: number;
  snippet: string;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  timestamp: string;
  content: string;
  sources: SourceReference[];
}

export const suggestedQuestions: string[] = [
  "Explain the OSI model in simple language.",
  "Summarize Unit 2 from my syllabus.",
  "What are the important DBMS topics?",
  "Find previous-year questions about normalization.",
  "Explain deadlock with an example.",
];

export const initialMessages: ChatMessageItem[] = [
  {
    id: "msg-welcome",
    role: "assistant",
    timestamp: "Demo",
    content:
      "Hi! I'm **SyllabusGPT** (Demo Preview). Live AI chat is disabled in this frontend-only preview—select any **Suggested Question** below and click **Send** to preview predefined answers with verified page citations.",
    sources: [],
  },
  {
    id: "msg-sample-user",
    role: "user",
    timestamp: "Demo",
    content: "Explain the OSI model.",
    sources: [],
  },
  {
    id: "msg-sample-ai",
    role: "assistant",
    timestamp: "Demo",
    content:
      "The **OSI (Open Systems Interconnection) model** is a 7-layer conceptual framework that standardizes how data travels across a network:\n\n• **1. Physical Layer:** Transmits raw bit streams over physical media (cables, signals, voltages).\n• **2. Data Link Layer:** Handles framing, MAC addressing, and error detection (Switches, Ethernet).\n• **3. Network Layer:** Manages logical IP addressing and packet routing across networks (Routers).\n• **4. Transport Layer:** Ensures reliable end-to-end delivery, flow control, and segmentation (TCP/UDP).\n• **5. Session Layer:** Establishes, maintains, and terminates communication sessions.\n• **6. Presentation Layer:** Translates, encrypts, and compresses data formats (TLS/ASCII).\n• **7. Application Layer:** Provides network services directly to end-user applications (HTTP, DNS, SMTP).\n\n**Exam tip:** Previous-year papers frequently ask for a comparison between **TCP/IP (4 layers)** and **OSI (7 layers)** along with protocol examples for each layer.",
    sources: [
      {
        documentName: "Computer Networks.pdf",
        page: 12,
        snippet:
          "Figure 2.4 illustrates encapsulation from Layer 7 down to Layer 1, noting that Transport adds segment headers while Network adds IP packet headers.",
      },
      {
        documentName: "Previous Year Question Paper.pdf",
        page: 4,
        snippet:
          "Q3(a): Draw the 7-layer OSI reference model and state two protocols operating at the Network and Transport layers (8 Marks).",
      },
    ],
  },
];

const demoResponsesByQuestion: Record<
  string,
  { content: string; sources: SourceReference[] }
> = {
  "Explain the OSI model.": {
    content:
      "The **OSI (Open Systems Interconnection) model** breaks network communication into 7 modular layers so hardware and software from different vendors can interoperate:\n\n• **Lower Layers (1–3):** Physical (bits), Data Link (frames & MAC), and Network (packets & IP routing).\n• **Middle Layer (4):** Transport ensures reliable delivery via TCP or low-latency datagrams via UDP.\n• **Upper Layers (5–7):** Session (dialog control), Presentation (encryption/encoding), and Application (HTTP, FTP, DNS).\n\nFor exam answers, draw the encapsulation diagram showing how headers are appended at each layer from top to bottom.",
    sources: [
      {
        documentName: "Computer Networks.pdf",
        page: 12,
        snippet:
          "Section 2.3: Each layer communicates logically with its peer on the receiving host while physically passing data to the layer directly beneath it.",
      },
      {
        documentName: "Previous Year Question Paper.pdf",
        page: 4,
        snippet:
          "Q3(a): Compare the OSI 7-layer architecture with the TCP/IP suite and list responsibilities of the Data Link layer.",
      },
    ],
  },
  "What are the important topics in Unit 3?": {
    content:
      "Based on your syllabus weightage and recurring exam questions, here are the **most important topics in Unit 3**:\n\n• **Balanced Trees (AVL & Red-Black):** Single (LL, RR) and double (LR, RL) rotations with insertion trace examples.\n• **Graph Algorithms:** BFS, DFS, Dijkstra’s shortest path, and Kruskal’s/Prim’s Minimum Spanning Tree.\n• **Deadlock & Synchronization:** Four Coffman conditions, Banker’s Algorithm safety check, and Semaphore producer-consumer solutions.\n• **Hashing & Collision Resolution:** Linear probing, quadratic probing, and separate chaining complexity.\n\n**High-priority question:** Step-by-step Banker’s Algorithm safety sequence problems appeared in 3 out of the last 4 papers.",
    sources: [
      {
        documentName: "Data Structures.pdf",
        page: 31,
        snippet:
          "Unit 3 Summary: AVL rotation cases and Dijkstra greedy relaxation proofs account for 35% of Section B problem-solving marks.",
      },
      {
        documentName: "Operating Systems Notes.docx",
        page: 18,
        snippet:
          "Deadlock Avoidance: Banker’s Algorithm checks Need[i] <= Work before granting resource requests to preserve a safe state.",
      },
      {
        documentName: "CS301 Semester Syllabus.txt",
        page: 3,
        snippet:
          "Unit 3 (12 Hours): Non-linear structures, balanced search trees, graph traversals, and shortest-path algorithms.",
      },
    ],
  },
  "Summarize this syllabus.": {
    content:
      "Here is a concise **5-Unit Syllabus Summary** structured for semester revision:\n\n• **Unit 1 – Foundations & Complexity:** Asymptotic notation (Big-O, Theta, Omega), recurrence relations, and system architecture basics.\n• **Unit 2 – Networking & Protocols:** OSI vs. TCP/IP layers, framing, sliding window protocols, and IPv4 subnetting.\n• **Unit 3 – Trees, Graphs & Concurrency:** AVL trees, graph traversals, CPU scheduling, and deadlock prevention.\n• **Unit 4 – Database Management (DBMS):** ER modeling, relational algebra, 1NF–BCNF normalization, and ACID transactions.\n• **Unit 5 – Memory & Query Optimization:** Virtual memory paging, thrashing, B+ tree indexing, and concurrency control.",
    sources: [
      {
        documentName: "CS301 Semester Syllabus.txt",
        page: 1,
        snippet:
          "CS301 Core Curriculum: 5 Units covering Data Structures, Operating Systems, Computer Networks, and Relational Databases (100 Marks End-Term).",
      },
      {
        documentName: "Computer Networks.pdf",
        page: 3,
        snippet:
          "Module mapping aligns Unit 2 lectures directly with Chapter 1 (Reference Models) and Chapter 3 (Data Link Control).",
      },
    ],
  },
  "Find questions from previous-year papers about DBMS.": {
    content:
      'I found **4 recurring DBMS questions** from your uploaded previous-year papers:\n\n• **1. Normalization (10 Marks):** *"Differentiate between 3NF and BCNF. Decompose relation R(A, B, C, D, E) into lossless BCNF tables."* (May 2024, Nov 2025)\n• **2. Transactions & ACID (8 Marks):** *"Explain Atomicity and Isolation with state transition diagrams for transaction states."* (Dec 2024)\n• **3. Concurrency Control (10 Marks):** *"Check conflict serializability of schedule S using a precedence graph and explain Two-Phase Locking (2PL)."* (Nov 2025)\n• **4. Indexing (6 Marks):** *"Compare B-Trees and B+ Trees for range queries in relational storage engines."*',
    sources: [
      {
        documentName: "Previous Year Question Paper.pdf",
        page: 7,
        snippet:
          "Q5(b): Given functional dependencies {A -> BC, CD -> E, B -> D, E -> A}, identify all candidate keys and check BCNF compliance.",
      },
      {
        documentName: "Previous Year Question Paper.pdf",
        page: 9,
        snippet:
          "Q6(a): Construct the precedence graph for schedule S1 and determine whether it is conflict serializable.",
      },
    ],
  },
};

export function getDemoResponse(
  query: string,
  uploadedDocs: StudyDocument[] = []
): { content: string; sources: SourceReference[] } | null {
  const trimmed = query.trim();

  if (demoResponsesByQuestion[trimmed]) {
    return demoResponsesByQuestion[trimmed];
  }

  // Handle predefined "Ask AI about this" action triggered from a document card
  const docPromptPrefix = "Summarize the key exam topics from ";
  if (trimmed.startsWith(docPromptPrefix) && trimmed.endsWith(".")) {
    const docName = trimmed.slice(docPromptPrefix.length, -1);
    const matchedDoc = uploadedDocs.find((d) => d.name === docName);
    if (matchedDoc) {
      return {
        content: `Demo summary preview for **${matchedDoc.name}** (${matchedDoc.type}, ${matchedDoc.pages} pages):\n\n• **Document Category:** ${matchedDoc.category}\n• **Highlighted Excerpt:** ${matchedDoc.excerpt}\n• **Study Tip:** Review the core definitions and worked examples in this file alongside your past papers.`,
        sources: [
          {
            documentName: matchedDoc.name,
            page: 1,
            snippet: matchedDoc.excerpt,
          },
        ],
      };
    }
  }

  return null;
}

// Keep older component imports working while the UI migrates to the demo name.
export const getMockResponse = getDemoResponse;
