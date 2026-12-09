"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity, ArrowDownAZ, ArrowRight, Bell, BookOpenCheck,
  Bookmark, Check, ChevronDown, ChevronRight, Clock3, CloudUpload,
  FileCode2, FileSearch, FileSpreadsheet, FileText, FolderOpen,
  GraduationCap, Grid2X2, History, LayoutDashboard, List, LockKeyhole, LogOut, Menu,
  MessageCircle, MessageSquare, MessageSquareText, PanelLeftClose, PanelLeftOpen,
  Pencil, Plus, Search, Send, Settings2, Sparkles, Star, Trash2, Upload,
  X, type LucideIcon,
} from "lucide-react";
import { initialDocuments, type DocumentType, type StudyDocument } from "@/data/mockDocuments";
import ChatMessage from "@/components/home/ChatMessage";
import {
  getDemoResponse,
  suggestedQuestions,
  type SourceReference,
} from "@/data/mockResponses";
import type { AuthUser } from "@/lib/auth";
import DatabaseStatus from "@/components/shared/DatabaseStatus";
import ChatPage from "@/components/home/chat/ChatPage";
import type { Conversation, Message } from "@/components/home/chat/types";
import { AppButton, PageHeading } from "@/components/home/shared/ui";
import SourcePreviewModal, { type PreviewModalData } from "@/components/home/SourcePreviewModal";

type PageId = "overview" | "documents" | "chat" | "search" | "saved" | "history" | "settings";
type SavedAnswer = { id: string; question: string; answer: string; sources: SourceReference[]; savedAt: string; conversationId: string };
type Preferences = { theme: "light" | "soft"; notifications: boolean; compactCards: boolean };
type PersistedState = { documents: StudyDocument[]; conversations: Conversation[]; savedAnswers: SavedAnswer[]; recentSearches: string[]; preferences: Preferences };

const STORAGE_KEY = "syllabusgpt-workspace-v1";
const navigation: { id: PageId; label: string; icon: LucideIcon; section?: string }[] = [
  { id: "overview", label: "My Study Space", icon: LayoutDashboard, section: "WORKSPACE" },
  { id: "documents", label: "My Documents", icon: FileText },
  { id: "chat", label: "AI Study Chat", icon: MessageSquareText },
  { id: "search", label: "Search & Explore", icon: Search, section: "YOUR STUDY" },
  { id: "saved", label: "Saved Answers", icon: Bookmark },
  { id: "history", label: "Chat History", icon: History },
  { id: "settings", label: "Settings", icon: Settings2, section: "PREFERENCES" },
];

const seedConversation: Conversation = {
  id: "conversation-welcome",
  title: "Understanding the OSI model",
  updatedAt: "Today",
  messages: [
    { id: "welcome-question", role: "user", content: "Explain the OSI model in simple language.", sources: [], createdAt: "10:42 AM" },
    { id: "welcome-answer", role: "assistant", content: "The **OSI (Open Systems Interconnection) model** breaks network communication into 7 modular layers so hardware and software from different vendors can work together:\n\n• **Lower Layers (1–3):** Physical (bits), Data Link (frames & MAC), and Network (packets & IP routing).\n• **Middle Layer (4):** Transport ensures reliable delivery via TCP or low-latency datagrams via UDP.\n• **Upper Layers (5–7):** Session (dialog control), Presentation (encryption/encoding), and Application (HTTP, FTP, DNS).\n\nFor exams, draw the seven layers and show how headers are added as data moves down the stack.", sources: [{ documentName: "Computer Networks.pdf", page: 12, snippet: "The OSI Reference Model divides network communication into seven distinct layers." }, { documentName: "Previous Year Question Paper.pdf", page: 4, snippet: "Draw the 7-layer OSI reference model and state two protocols at the Network and Transport layers." }], createdAt: "10:42 AM" },
  ],
};

const initialPreferences: Preferences = { theme: "light", notifications: true, compactCards: false };

function fileType(name: string): DocumentType {
  const ext = name.split(".").pop()?.toLowerCase();
  return ext === "docx" ? "DOCX" : ext === "txt" ? "TXT" : "PDF";
}

function prettySize(size: number) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function todayLabel() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function timeLabel() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getLocalStudyPreview(question: string, documents: StudyDocument[]) {
  const ignored = new Set(["about", "after", "again", "anything", "explain", "find", "from", "give", "help", "important", "into", "please", "question", "questions", "simple", "some", "summarize", "tell", "that", "the", "their", "this", "what", "with", "would"]);
  const terms = question.toLowerCase().match(/[a-z0-9]+/g)?.filter((term) => term.length > 2 && !ignored.has(term)) ?? [];
  const matches = documents.map((doc) => {
    const text = `${doc.name} ${doc.category} ${doc.excerpt}`.toLowerCase();
    return { doc, score: terms.reduce((score, term) => score + (text.includes(term) ? 1 : 0), 0) };
  }).filter((item) => item.score > 0).sort((left, right) => right.score - left.score).slice(0, 2);

  if (!matches.length) {
    return {
      content: `I couldn't find a matching topic in the sample document summaries currently shown.\n\nTry a topic such as **OSI**, **deadlock**, or **normalization**, or add a course document to your library.\n\n*This demo searches sample descriptions only. It does not read uploaded file contents or connect to a live AI model.*`,
      sources: [] as SourceReference[],
    };
  }

  return {
    content: `Here is the closest passage I found for **${question}**:\n\n> ${matches[0].doc.excerpt}\n\nUse this passage as a starting point, then open the cited document to review its surrounding context.\n\n*This is a local sample-text match, not a generated AI answer. Uploaded files are not indexed in this preview.*`,
    sources: matches.map(({ doc }) => ({ documentName: doc.name, page: 1, snippet: doc.excerpt })),
  };
}

function friendlyDate(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const safe = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return <>{text.split(new RegExp(`(${safe})`, "ig")).map((part, index) => part.toLowerCase() === query.toLowerCase() ? <mark key={index} className="rounded bg-amber-100 px-0.5 text-amber-950">{part}</mark> : part)}</>;
}

function AppModal({ title, children, onClose, width = "max-w-lg" }: { title: string; children: React.ReactNode; onClose: () => void; width?: string }) {
  return <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()} className={`relative max-h-[90vh] w-full ${width} overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8`}>
      <button aria-label="Close dialog" onClick={onClose} className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>
      {children}
    </section>
  </div>;
}

function DocumentGlyph({ type, className = "h-5 w-5" }: { type: DocumentType; className?: string }) {
  const Icon = type === "PDF" ? FileText : type === "DOCX" ? FileSpreadsheet : FileCode2;
  const color = type === "PDF" ? "bg-rose-50 text-rose-600" : type === "DOCX" ? "bg-blue-50 text-blue-600" : "bg-violet-50 text-violet-600";
  return <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}><Icon className={className} /></span>;
}

export default function DashboardApp({ user, isAuthenticated }: { user: AuthUser | null; isAuthenticated: boolean }) {
  const router = useRouter();
  const [page, setPage] = useState<PageId>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const [documents, setDocuments] = useState<StudyDocument[]>(initialDocuments);
  const [conversations, setConversations] = useState<Conversation[]>([seedConversation]);
  const [activeConversationId, setActiveConversationId] = useState(seedConversation.id);
  const [savedAnswers, setSavedAnswers] = useState<SavedAnswer[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<Preferences>(initialPreferences);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [sending, setSending] = useState(false);
  const [fileDrag, setFileDrag] = useState(false);
  const [preview, setPreview] = useState<PreviewModalData | null>(null);
  const [renameDoc, setRenameDoc] = useState<StudyDocument | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [docQuery, setDocQuery] = useState("");
  const [docType, setDocType] = useState<"All" | DocumentType>("All");
  const [docSort, setDocSort] = useState("recent");
  const [docView, setDocView] = useState<"grid" | "list">("grid");
  const [historyQuery, setHistoryQuery] = useState("");
  const [searchSubmitted, setSearchSubmitted] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeConversation = conversations.find((conversation) => conversation.id === activeConversationId) ?? conversations[0];
  const messages = activeConversation?.messages ?? [];

  useEffect(() => {
    const restoreState = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(saved.documents)) setDocuments(saved.documents);
          if (Array.isArray(saved.conversations) && saved.conversations.length) {
            setConversations(saved.conversations);
            setActiveConversationId(saved.conversations[0].id);
          }
          if (Array.isArray(saved.savedAnswers)) setSavedAnswers(saved.savedAnswers);
          if (Array.isArray(saved.recentSearches)) setRecentSearches(saved.recentSearches);
          if (saved.preferences) setPreferences({ ...initialPreferences, ...saved.preferences });
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
      setHydrated(true);
    };
    const timer = window.setTimeout(restoreState, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const data: PersistedState = { documents, conversations, savedAnswers, recentSearches, preferences };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [hydrated, documents, conversations, savedAnswers, recentSearches, preferences]);

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    return () => { delete document.documentElement.dataset.theme; };
  }, [preferences.theme]);

  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2800);
  }, []);

  const requireAuth = (action?: () => void) => {
    if (!isAuthenticated) { setLoginPromptOpen(true); return; }
    action?.();
  };

  const choosePage = (nextPage: PageId) => {
    setPage(nextPage);
    setMobileNavOpen(false);
    setProfileOpen(false);
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  };

  const handleFiles = (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (!files.length) return;
    requireAuth(() => {
      const accepted = files.filter((file) => ["pdf", "docx", "txt"].includes(file.name.split(".").pop()?.toLowerCase() ?? ""));
      if (!accepted.length) { showToast("Choose a PDF, DOCX, or TXT file."); return; }
      if (accepted.some((file) => file.size > 25 * 1024 * 1024)) { showToast("Each file must be 25 MB or smaller."); return; }
      const now = todayLabel();
      const incoming = accepted.map((file, index): StudyDocument => ({
        id: makeId(`upload${index}`), name: file.name, type: fileType(file.name), size: prettySize(file.size), uploadDate: now,
        status: "Processing", pages: Math.max(1, Math.round(file.size / 45000)), category: "Uploaded file",
        excerpt: `Preview record for ${file.name}. Real document extraction and AI indexing are not connected in this frontend demo.`,
      }));
      setDocuments((current) => [...incoming, ...current]);
      showToast(`${incoming.length} file${incoming.length === 1 ? "" : "s"} added to your library.`);
      setTimeout(() => setDocuments((current) => current.map((doc) => incoming.some((item) => item.id === doc.id) ? { ...doc, status: "Ready" } : doc)), 1400);
    });
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault(); setFileDrag(false);
    if (!isAuthenticated) { setLoginPromptOpen(true); return; }
    handleFiles(event.dataTransfer.files);
  };

  const filteredDocuments = useMemo(() => {
    const query = docQuery.trim().toLowerCase();
    const result = documents.filter((doc) => (docType === "All" || doc.type === docType) && (!query || `${doc.name} ${doc.type} ${doc.category} ${doc.excerpt}`.toLowerCase().includes(query)));
    return result.sort((a, b) => docSort === "name" ? a.name.localeCompare(b.name) : docSort === "oldest" ? new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime() : new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
  }, [documents, docQuery, docType, docSort]);

  const allSearchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];
    return documents.flatMap((doc) => {
      const content = `${doc.name} ${doc.category} ${doc.excerpt}`;
      const index = content.toLowerCase().indexOf(query);
      return index < 0 ? [] : [{ doc, excerpt: `${index > 35 ? "…" : ""}${content.slice(Math.max(0, index - 35), Math.min(content.length, index + query.length + 85))}${index + query.length + 85 < content.length ? "…" : ""}`, page: Math.max(1, Math.min(doc.pages, 1 + Math.floor(index / 280))) }];
    });
  }, [documents, searchQuery]);

  const saveSearch = (value: string) => {
    const cleaned = value.trim();
    if (!cleaned) return;
    setRecentSearches((current) => [cleaned, ...current.filter((term) => term.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6));
  };

  const submitGlobalSearch = (event: FormEvent) => {
    event.preventDefault();
    requireAuth(() => {
      setSearchQuery(globalSearch);
      setSearchSubmitted(true);
      saveSearch(globalSearch);
      choosePage("search");
    });
  };

  const beginNewConversation = () => requireAuth(() => {
    const conversation: Conversation = { id: makeId("chat"), title: "New study conversation", updatedAt: "Just now", messages: [] };
    setConversations((current) => [conversation, ...current]);
    setActiveConversationId(conversation.id);
    setChatInput("");
    choosePage("chat");
  });

  const sendMessage = (event: FormEvent) => {
    event.preventDefault();
    requireAuth(() => {
      const question = chatInput.trim();
      if (!question || sending) return;
      const conversation = activeConversation ?? { id: makeId("chat"), title: question, updatedAt: "Just now", messages: [] };
      const conversationId = conversation.id;
      const userMessage: Message = { id: makeId("question"), role: "user", content: question, sources: [], createdAt: timeLabel() };
      if (!activeConversation) { setConversations((current) => [conversation, ...current]); setActiveConversationId(conversationId); }
      setConversations((current) => current.map((item) => item.id === conversationId ? { ...item, title: item.messages.length ? item.title : question.slice(0, 44), updatedAt: "Just now", messages: [...item.messages, userMessage] } : item));
      setChatInput(""); setSending(true);
      setTimeout(() => {
        const demo = getDemoResponse(question, documents);
        const localPreview = demo ?? getLocalStudyPreview(question, documents);
        const answer: Message = {
          id: makeId("answer"), role: "assistant", createdAt: timeLabel(),
          content: localPreview.content,
          sources: localPreview.sources,
        };
        setConversations((current) => current.map((item) => item.id === conversationId ? { ...item, updatedAt: "Just now", messages: [...item.messages, answer] } : item));
        setSending(false);
      }, 700);
    });
  };

  const openChat = (conversationId: string) => {
    setActiveConversationId(conversationId);
    choosePage("chat");
  };

  const startChatWithQuestion = (question: string) => {
    requireAuth(() => {
      const conversation: Conversation = { id: makeId("chat"), title: question.slice(0, 44), updatedAt: "Just now", messages: [] };
      setConversations((current) => [conversation, ...current]);
      setActiveConversationId(conversation.id);
      setChatInput(question);
      choosePage("chat");
      setTimeout(() => chatInputRef.current?.focus(), 100);
    });
  };

  const openPreview = (doc: StudyDocument, pageNumber = 1, snippet = doc.excerpt) => setPreview({ documentName: doc.name, page: pageNumber, snippet, type: doc.type });
  const openSource = (source: SourceReference) => {
    const doc = documents.find((item) => item.name === source.documentName);
    if (doc) openPreview(doc, source.page, source.snippet || doc.excerpt);
    else showToast("This demo citation is from a sample document.");
  };

  const saveAnswer = (question: string, message: Message, conversationId: string) => requireAuth(() => {
    if (savedAnswers.some((answer) => answer.id === message.id)) { showToast("This answer is already saved."); return; }
    setSavedAnswers((current) => [{ id: message.id, question, answer: message.content, sources: message.sources, savedAt: todayLabel(), conversationId }, ...current]);
    showToast("Answer saved to your collection.");
  });

  const removeSaved = (id: string) => requireAuth(() => { setSavedAnswers((current) => current.filter((answer) => answer.id !== id)); showToast("Saved answer removed."); });

  const copyAnswer = async (content: string) => {
    if (!isAuthenticated) { setLoginPromptOpen(true); return; }
    try { await navigator.clipboard.writeText(content.replace(/\*\*/g, "")); showToast("Answer copied to clipboard."); }
    catch { showToast("Clipboard access is unavailable in this browser."); }
  };

  const renameDocument = (event: FormEvent) => {
    event.preventDefault();
    requireAuth(() => {
      const nextName = renameValue.trim();
      if (!renameDoc || !nextName) return;
      setDocuments((current) => current.map((doc) => doc.id === renameDoc.id ? { ...doc, name: nextName } : doc));
      showToast("Document renamed."); setRenameDoc(null);
    });
  };

  const removeDocument = (doc: StudyDocument) => requireAuth(() => {
    setDocuments((current) => current.filter((item) => item.id !== doc.id));
    showToast(`${doc.name} removed from your library.`);
  });

  const setFeedback = (messageId: string, feedback: "up" | "down") => requireAuth(() => {
    setConversations((current) => current.map((conversation) => conversation.id !== activeConversationId ? conversation : { ...conversation, messages: conversation.messages.map((message) => message.id === messageId ? { ...message, feedback: message.feedback === feedback ? undefined : feedback } : message) }));
    showToast("Thanks for your feedback.");
  });

  const renameFromCard = (doc: StudyDocument) => requireAuth(() => { setRenameDoc(doc); setRenameValue(doc.name); });
  const updateSearchResults = (event: FormEvent) => {
    event.preventDefault();
    requireAuth(() => { setSearchSubmitted(true); saveSearch(searchQuery); });
  };

  const pageTitles: Record<PageId, string> = { overview: "My Study Space", documents: "My Documents", chat: "AI Study Chat", search: "Search & Explore", saved: "Saved Answers", history: "Chat History", settings: "Settings" };
  const userInitials = user?.name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "ST";
  const questionsCount = conversations.reduce((total, conversation) => total + conversation.messages.filter((message) => message.role === "user").length, 0);

  const sideBar = <aside className={`flex h-full shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 ${collapsed ? "w-[76px]" : "w-[252px]"}`}>
    <div className={`flex h-[76px] items-center border-b border-slate-100 ${collapsed ? "justify-center px-3" : "gap-3 px-5"}`}>
      <Link href="/" aria-label="Back to SyllabusGPT home" className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm"><GraduationCap className="h-5 w-5" /></span>
      {!collapsed && <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">Syllabus<span className="text-indigo-600">GPT</span></span>}
      </Link>
      {mobileNavOpen && <button className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden" onClick={() => setMobileNavOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>}
    </div>
    {!collapsed && <div className="px-5 pb-3 pt-5 text-[10px] font-bold tracking-[0.16em] text-slate-400">STUDY SPACE</div>}
    <nav className={`flex-1 space-y-1 overflow-y-auto ${collapsed ? "px-2 py-4" : "px-3"}`} aria-label="Study workspace">
      {navigation.map((item) => <div key={item.id}>
        {item.section && !collapsed && <p className={`px-3 pb-2 text-[10px] font-bold tracking-[0.16em] text-slate-400 ${item.id === "overview" ? "pt-0" : "pt-6"}`}>{item.section}</p>}
        <button title={collapsed ? item.label : undefined} onClick={() => choosePage(item.id)} className={`group flex w-full cursor-pointer items-center rounded-xl py-2.5 text-left text-[13px] font-semibold transition ${collapsed ? "justify-center px-2" : "gap-3 px-3"} ${page === item.id ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}>
          <item.icon className={`h-[18px] w-[18px] shrink-0 ${page === item.id ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"}`} />
          {!collapsed && <span>{item.label}</span>}
          {!collapsed && item.id === "saved" && savedAnswers.length > 0 && <span className="ml-auto rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">{savedAnswers.length}</span>}
        </button>
      </div>)}
    </nav>
    {!collapsed && <div className="mx-3 mb-4 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-blue-50 p-4">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm"><Sparkles className="h-4 w-4" /></div>
      <p className="mt-3 text-xs font-bold text-slate-800">Study smarter</p>
      <p className="mt-1 text-[11px] leading-5 text-slate-500">Your materials and study sessions, all in one place.</p>
      <button onClick={() => requireAuth(() => choosePage("chat"))} className="mt-3 inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-indigo-700">Ask a question <ArrowRight className="h-3.5 w-3.5" /></button>
    </div>}
    <div className="border-t border-slate-100 p-3">
      <button onClick={() => setCollapsed((value) => !value)} className="hidden w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 lg:flex" title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
        {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <><PanelLeftClose className="h-4 w-4" /> Collapse sidebar</>}
      </button>
      {!collapsed && <p className="mt-2 text-center text-[10px] text-slate-400">A calm space to learn, one page at a time.</p>}
    </div>
  </aside>;

  return <div className="min-h-screen bg-[#f7f8fc] text-slate-900" data-theme={preferences.theme}>
    <input ref={fileInput} type="file" accept=".pdf,.docx,.txt" multiple className="hidden" onChange={(event) => { if (event.target.files) handleFiles(event.target.files); event.target.value = ""; }} />
    <div className="flex min-h-screen">
      <div className="hidden lg:block">{sideBar}</div>
      {mobileNavOpen && <div className="fixed inset-0 z-[80] bg-slate-950/30 lg:hidden" onClick={() => setMobileNavOpen(false)}><div className="h-full w-[280px] max-w-[85vw]" onClick={(event) => event.stopPropagation()}>{sideBar}</div></div>}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-[76px] items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-6 xl:px-9">
          <button className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
          <button className="hidden rounded-xl p-2 text-slate-500 hover:bg-slate-100 lg:block" title="Collapse sidebar" onClick={() => setCollapsed((value) => !value)}>{collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}</button>
          <div className="min-w-[130px]">
            <h1 className="font-display text-base font-bold text-slate-900 sm:text-lg">{pageTitles[page]}</h1>
            <p className="hidden text-[11px] text-slate-400 sm:block">Your personal study workspace</p>
          </div>
          <form onSubmit={submitGlobalSearch} className="ml-auto hidden w-full max-w-[390px] md:block">
            <label className="relative block">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Search your study library..." aria-label="Search your study library" className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-16 text-xs outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100" />
              <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-slate-400">ENTER</kbd>
            </label>
          </form>
          <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-3">
            <div className="hidden 2xl:block"><DatabaseStatus /></div>
            <div className="relative">
              <button onClick={() => { setNotifyOpen((value) => !value); setProfileOpen(false); }} aria-label="Notifications" className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"><Bell className="h-4 w-4" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-500 ring-2 ring-white" /></button>
              {notifyOpen && <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"><p className="text-sm font-bold text-slate-800">You’re all caught up</p><p className="mt-1 text-xs leading-5 text-slate-500">New uploads and study reminders will appear here.</p></div>}
            </div>
            <div className="relative">
              <button onClick={() => { setProfileOpen((value) => !value); setNotifyOpen(false); }} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-2.5 hover:bg-slate-50" aria-expanded={profileOpen}>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-[11px] font-bold text-white">{userInitials}</span>
                <span className="hidden text-left sm:block"><span className="block max-w-[90px] truncate text-[11px] font-bold text-slate-700">{user?.name ?? "Guest student"}</span><span className="block text-[9px] text-slate-400">{user ? "Student account" : "Preview mode"}</span></span>
                <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
              </button>
              {profileOpen && <div className="absolute right-0 top-12 z-50 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <button onClick={() => { choosePage("settings"); setProfileOpen(false); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-600 hover:bg-slate-50"><Settings2 className="h-4 w-4" /> Settings</button>
                {isAuthenticated ? <button onClick={handleSignOut} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"><LogOut className="h-4 w-4" /> Sign out</button> : <Link href="/login" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-indigo-700 hover:bg-indigo-50"><LockKeyhole className="h-4 w-4" /> Sign in to workspace</Link>}
              </div>}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 sm:py-8 xl:px-9">
          {page === "overview" && <OverviewPage userName={user?.name} documents={documents} conversations={conversations} activeConversation={activeConversation} messages={messages} chatInput={chatInput} isAuthenticated={isAuthenticated} sending={sending} questionsCount={questionsCount} savedCount={savedAnswers.length} onNavigate={choosePage} onUpload={() => requireAuth(() => fileInput.current?.click())} onDrop={handleDrop} onDragOver={(event) => { if (isAuthenticated) { event.preventDefault(); setFileDrag(true); } }} onDragLeave={() => setFileDrag(false)} fileDragging={fileDrag} onChatInput={setChatInput} onSend={sendMessage} onQuickAsk={(question) => requireAuth(() => { setChatInput(question); setTimeout(() => chatInputRef.current?.focus(), 0); })} onAskDocument={(doc) => requireAuth(() => { setChatInput(`Summarize the key exam topics from ${doc.name}.`); setTimeout(() => chatInputRef.current?.focus(), 0); })} onSource={openSource} onOpenDoc={(doc) => openPreview(doc)} onOpenChat={openChat} onRequireAuth={() => setLoginPromptOpen(true)} />}

          {page === "documents" && <DocumentsPage documents={filteredDocuments} allCount={documents.length} query={docQuery} onQuery={setDocQuery} activeType={docType} onType={setDocType} sort={docSort} onSort={setDocSort} view={docView} onView={setDocView} compact={preferences.compactCards} onUpload={() => requireAuth(() => fileInput.current?.click())} onDrop={handleDrop} onDragOver={(event) => { if (isAuthenticated) { event.preventDefault(); setFileDrag(true); } }} onDragLeave={() => setFileDrag(false)} dragging={fileDrag} onPreview={(doc) => openPreview(doc)} onAsk={(doc) => startChatWithQuestion(`Summarize the key exam topics from ${doc.name}.`)} onRename={renameFromCard} onDelete={removeDocument} onReset={() => { setDocQuery(""); setDocType("All"); }} />}

          {page === "chat" && <ChatPage conversations={conversations} activeConversation={activeConversation} messages={messages} input={chatInput} onInput={setChatInput} onSend={sendMessage} onNew={beginNewConversation} onChoose={setActiveConversationId} onSave={saveAnswer} onCopy={copyAnswer} onFeedback={setFeedback} onSource={openSource} onSuggested={startChatWithQuestion} sending={sending} inputRef={chatInputRef} isAuthenticated={isAuthenticated} onRequireAuth={() => setLoginPromptOpen(true)} />}

          {page === "search" && <SearchPage query={searchQuery} onQuery={setSearchQuery} submitted={searchSubmitted} results={allSearchResults} recentSearches={recentSearches} onSearch={updateSearchResults} onRecent={(term) => { setSearchQuery(term); setSearchSubmitted(true); }} onPreview={(doc, pageNo, snippet) => openPreview(doc, pageNo, snippet)} />}

          {page === "saved" && <SavedPage answers={savedAnswers} onRemove={removeSaved} onOpen={openChat} onSource={openSource} onBrowse={() => choosePage("chat")} />}

          {page === "history" && <HistoryPage conversations={conversations} query={historyQuery} onQuery={setHistoryQuery} onOpen={openChat} onNew={beginNewConversation} onDelete={(id) => requireAuth(() => { setConversations((current) => current.filter((chat) => chat.id !== id)); if (activeConversationId === id) setActiveConversationId(conversations.find((chat) => chat.id !== id)?.id ?? ""); showToast("Conversation deleted."); })} />}

          {page === "settings" && <SettingsPage user={user} preferences={preferences} onChange={(next) => requireAuth(() => setPreferences((current) => ({ ...current, ...next })))} onToast={showToast} />}
        </main>
      </div>
    </div>

    {toast && <div role="status" className="fixed bottom-5 left-1/2 z-[150] flex -translate-x-1/2 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl"><Check className="h-4 w-4 text-emerald-400" />{toast}</div>}
    {preview && <SourcePreviewModal previewItem={preview} onClose={() => setPreview(null)} onAskAbout={(name) => { setPreview(null); startChatWithQuestion(`Summarize the key exam topics from ${name}.`); }} />}
    {renameDoc && <AppModal title="Rename document" onClose={() => setRenameDoc(null)} width="max-w-md"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Pencil className="h-5 w-5" /></span><h2 className="mt-4 font-display text-xl font-bold">Rename document</h2><p className="mt-1 text-sm text-slate-500">Choose a clear name for this study file.</p><form onSubmit={renameDocument} className="mt-5"><input autoFocus value={renameValue} onChange={(event) => setRenameValue(event.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /><div className="mt-4 flex justify-end gap-2"><AppButton onClick={() => setRenameDoc(null)}>Cancel</AppButton><AppButton type="submit" variant="primary">Save name</AppButton></div></form></AppModal>}
    {loginPromptOpen && <AppModal title="Sign in to continue" onClose={() => setLoginPromptOpen(false)} width="max-w-md"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><LockKeyhole className="h-5 w-5" /></span><h2 className="mt-4 font-display text-xl font-bold text-slate-900">Sign in to continue studying</h2><p className="mt-2 text-sm leading-6 text-slate-500">Explore the sample workspace freely. Create an account to upload files, ask study questions, and save your work.</p><div className="mt-6 grid grid-cols-2 gap-3"><Link href="/login" className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Sign in</Link><Link href="/login?mode=register" className="flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700">Create account</Link></div></AppModal>}
    {!isAuthenticated && <div className="fixed bottom-4 right-4 z-30 hidden rounded-xl border border-indigo-100 bg-white/95 px-3 py-2 text-[11px] font-semibold text-slate-500 shadow-sm sm:block">Preview mode <span className="mx-1 text-slate-300">·</span><Link href="/login" className="text-indigo-600 hover:text-indigo-800">Sign in</Link></div>}
  </div>;
}

function OverviewPage({ userName, documents, conversations, activeConversation, messages, chatInput, isAuthenticated, sending, questionsCount, savedCount, onNavigate, onUpload, onDrop, onDragOver, onDragLeave, fileDragging, onChatInput, onSend, onQuickAsk, onAskDocument, onSource, onOpenDoc, onOpenChat, onRequireAuth }: { userName?: string; documents: StudyDocument[]; conversations: Conversation[]; activeConversation?: Conversation; messages: Message[]; chatInput: string; isAuthenticated: boolean; sending: boolean; questionsCount: number; savedCount: number; onNavigate: (page: PageId) => void; onUpload: () => void; onDrop: (event: DragEvent<HTMLDivElement>) => void; onDragOver: (event: DragEvent<HTMLDivElement>) => void; onDragLeave: () => void; fileDragging: boolean; onChatInput: (value: string) => void; onSend: (event: FormEvent) => void; onQuickAsk: (question: string) => void; onAskDocument: (doc: StudyDocument) => void; onSource: (source: SourceReference) => void; onOpenDoc: (doc: StudyDocument) => void; onOpenChat: (id: string) => void; onRequireAuth: () => void }) {
  const recentDocs = documents.slice(0, 4);
  return <div className="animate-fade-slide">
    <div className="mb-7 flex flex-col justify-between gap-4 rounded-[26px] border border-indigo-100 bg-gradient-to-r from-white via-indigo-50/70 to-blue-50/80 p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
      <div><div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white/80 px-2.5 py-1 text-[10px] font-bold text-indigo-700"><Sparkles className="h-3 w-3" /> YOUR STUDY SPACE</div><h2 className="font-display text-[26px] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">{userName ? `Welcome back, ${userName.split(" ")[0]}` : "Your Personal Study Space"}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Everything you need to understand, organize and explore your study materials.</p></div>
      <div className="flex shrink-0 gap-2"><AppButton onClick={() => onNavigate("chat")}><MessageSquareText className="h-4 w-4" /> Ask AI</AppButton><AppButton variant="primary" onClick={onUpload}><Upload className="h-4 w-4" /> Quick upload</AppButton></div>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={FileText} label="Study documents" value={documents.length.toString()} note="Across your study library" color="indigo" onClick={() => onNavigate("documents")} />
      <StatCard icon={MessageCircle} label="Questions asked" value={questionsCount.toString()} note="In your study conversations" color="blue" onClick={() => onNavigate("history")} />
      <StatCard icon={Bookmark} label="Saved answers" value={savedCount.toString()} note="Ready to revisit anytime" color="violet" onClick={() => onNavigate("saved")} />
      <StatCard icon={Activity} label="Ready to study" value={`${documents.filter((doc) => doc.status === "Ready").length}`} note="Documents available for preview" color="emerald" onClick={() => onNavigate("documents")} />
    </div>

    <IntegratedStudyPanel documents={documents} messages={messages} activeConversation={activeConversation} chatInput={chatInput} isAuthenticated={isAuthenticated} sending={sending} onUpload={onUpload} onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave} fileDragging={fileDragging} onChatInput={onChatInput} onSend={onSend} onQuickAsk={onQuickAsk} onAskDocument={onAskDocument} onSource={onSource} onOpenDoc={onOpenDoc} onNavigate={onNavigate} onOpenChat={() => onNavigate("chat")} onRequireAuth={onRequireAuth} />

    <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,.8fr)]">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-base font-bold text-slate-900">Pick up where you left off</h3><p className="mt-1 text-xs text-slate-500">Your recent study materials</p></div><button onClick={() => onNavigate("documents")} className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800">All documents <ArrowRight className="h-3.5 w-3.5" /></button></div>
        <div className="mt-5 divide-y divide-slate-100">{recentDocs.map((doc) => <button key={doc.id} onClick={() => onOpenDoc(doc)} className="flex w-full cursor-pointer items-center gap-3 py-3 text-left hover:bg-slate-50/70"><DocumentGlyph type={doc.type} /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-slate-800">{doc.name}</span><span className="mt-1 block text-[10px] text-slate-400">{doc.category} <span className="mx-1">·</span> {doc.pages} pages <span className="mx-1">·</span> {friendlyDate(doc.uploadDate)}</span></span><StatusPill status={doc.status} /><ChevronRight className="h-4 w-4 text-slate-300" /></button>)}</div>
      </section>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start justify-between"><div><h3 className="font-display text-base font-bold text-slate-900">Quick ask</h3><p className="mt-1 text-xs text-slate-500">Choose a question to start studying</p></div><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Sparkles className="h-4 w-4" /></span></div>
        <div className="mt-4 space-y-2">{suggestedQuestions.slice(0, 3).map((question) => <button key={question} onClick={() => onQuickAsk(question)} className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3 text-left text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"><span>{question}</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-indigo-500" /></button>)}</div>
        <div className="mt-5 rounded-xl bg-indigo-50/70 px-3.5 py-3 text-[10px] leading-5 text-indigo-800"><span className="font-bold">Demo workspace:</span> example responses and citations are simulated. Live AI is not connected.</div>
      </section>
    </div>

    <div className="mt-5 grid gap-5 xl:grid-cols-2">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center justify-between"><div><h3 className="font-display text-base font-bold text-slate-900">Recent conversations</h3><p className="mt-1 text-xs text-slate-500">Continue a study session</p></div><button onClick={() => onNavigate("history")} className="text-xs font-bold text-indigo-600 hover:underline">View history</button></div>
        <div className="mt-4 space-y-2">{conversations.slice(0, 3).map((conversation) => <button key={conversation.id} onClick={() => onOpenChat(conversation.id)} className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-3 text-left transition hover:bg-slate-50"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><MessageSquare className="h-4 w-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-slate-800">{conversation.title}</span><span className="mt-1 block truncate text-[10px] text-slate-400">{conversation.messages.at(-1)?.content.replace(/\*\*/g, "") ?? "No messages yet"}</span></span><span className="text-[10px] text-slate-400">{conversation.updatedAt}</span></button>)}</div>
      </section>
      <section className="flex flex-col justify-between rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-600 to-blue-700 p-5 text-white shadow-sm sm:p-6"><div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"><BookOpenCheck className="h-5 w-5" /></span><h3 className="mt-4 font-display text-lg font-bold">Build a study habit that sticks</h3><p className="mt-2 max-w-md text-xs leading-5 text-indigo-100">Bring your notes and past papers together. Search a topic, find its source, and ask a focused question.</p></div><button onClick={() => onNavigate("documents")} className="mt-5 inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50">Explore your library <ArrowRight className="h-3.5 w-3.5" /></button></section>
    </div>
  </div>;
}

function IntegratedStudyPanel({ documents, messages, activeConversation, chatInput, isAuthenticated, sending, onUpload, onDrop, onDragOver, onDragLeave, fileDragging, onChatInput, onSend, onQuickAsk, onAskDocument, onSource, onOpenDoc, onNavigate, onOpenChat, onRequireAuth }: { documents: StudyDocument[]; messages: Message[]; activeConversation?: Conversation; chatInput: string; isAuthenticated: boolean; sending: boolean; onUpload: () => void; onDrop: (event: DragEvent<HTMLDivElement>) => void; onDragOver: (event: DragEvent<HTMLDivElement>) => void; onDragLeave: () => void; fileDragging: boolean; onChatInput: (value: string) => void; onSend: (event: FormEvent) => void; onQuickAsk: (question: string) => void; onAskDocument: (doc: StudyDocument) => void; onSource: (source: SourceReference) => void; onOpenDoc: (doc: StudyDocument) => void; onNavigate: (page: PageId) => void; onOpenChat: () => void; onRequireAuth: () => void }) {
  const recentMessages = messages.slice(-4);
  return <section className="my-6 overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-md shadow-indigo-950/[0.035]">
    <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
      <div><p className="text-[9px] font-bold tracking-[.18em] text-indigo-600 uppercase">Your study desk</p><h3 className="mt-1 font-display text-base font-extrabold text-slate-900">Add a file. Ask it anything.</h3><p className="mt-1 text-[10px] text-slate-500">Your library and study chat, together in one place.</p></div>
      <button onClick={onOpenChat} className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-[10px] font-bold text-indigo-600 hover:text-indigo-800">Open full chat history <ArrowRight className="h-3.5 w-3.5" /></button>
    </div>
    <div className="grid lg:grid-cols-[.86fr_1.14fr]">
      <div className="border-b border-slate-100 p-4 sm:p-5 lg:border-b-0 lg:border-r">
        <div className="mb-3 flex items-center justify-between"><div><h4 className="text-xs font-bold text-slate-800">Your documents <span className="ml-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] text-slate-500">{documents.length}</span></h4><p className="mt-1 text-[9px] text-slate-400">PDF, DOCX, or TXT · up to 25 MB</p></div><button onClick={() => onNavigate("documents")} className="cursor-pointer text-[9px] font-bold text-indigo-600 hover:underline">Manage all</button></div>
        <div onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave} className={`flex min-h-[116px] flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-4 text-center transition ${fileDragging ? "border-indigo-400 bg-indigo-50" : "border-indigo-200 bg-indigo-50/40"}`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm"><Upload className="h-4 w-4" /></span>
          <p className="mt-2 text-[10px] font-bold text-slate-700">Drop files here to add them</p>
          <button onClick={onUpload} className="mt-1 cursor-pointer text-[9px] font-bold text-indigo-600 hover:underline">or browse your device</button>
        </div>
        <div className="mt-3 space-y-1.5">
          {documents.slice(0, 4).map((doc) => <div key={doc.id} className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition hover:bg-slate-50"><button onClick={() => onOpenDoc(doc)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"><DocumentGlyph type={doc.type} className="h-4 w-4" /><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-bold text-slate-700">{doc.name}</span><span className="mt-0.5 block text-[8px] text-slate-400">{doc.pages} pages · {doc.size}</span></span></button><StatusPill status={doc.status} /><button title={`Ask about ${doc.name}`} onClick={() => onAskDocument(doc)} className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"><MessageSquareText className="h-3.5 w-3.5" /></button></div>)}
          {documents.length === 0 && <p className="py-3 text-center text-[10px] text-slate-400">Your added documents will appear here.</p>}
        </div>
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[8px] leading-4 text-amber-800">Demo preview: uploads add a local file record only. File reading and indexing are not connected yet.</p>
      </div>

      <div className="flex min-h-[430px] flex-col bg-[#fcfcff]">
        <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3 sm:px-5"><div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white"><Sparkles className="h-4 w-4" /></span><div><p className="text-[10px] font-bold text-slate-800">Study chat</p><p className="text-[8px] text-slate-400">{activeConversation?.title ?? "New question"}</p></div></div><span className="rounded-full bg-violet-50 px-2 py-1 text-[8px] font-bold text-violet-700">SAMPLE ANSWERS</span></div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {recentMessages.length ? recentMessages.map((message) => <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>{message.role === "user" ? <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-indigo-600 px-3.5 py-2.5 text-[10px] leading-5 text-white">{message.content}</div> : <div className="w-full max-w-[560px] rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm"><ChatMessage message={{ id: message.id, role: "assistant", timestamp: message.createdAt, content: message.content, sources: message.sources }} onSelectSource={onSource} />{message.sources.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">{message.sources.slice(0, 2).map((source, index) => <button key={`${source.documentName}-${source.page}-${index}`} onClick={() => onSource(source)} className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-[8px] font-semibold text-indigo-700"><FileText className="h-2.5 w-2.5" />{source.documentName} · p.{source.page}</button>)}</div>}</div>}</div>) : <div className="flex h-full min-h-[190px] flex-col items-center justify-center text-center"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><MessageSquareText className="h-5 w-5" /></span><p className="mt-3 text-xs font-bold text-slate-800">What do you want to understand?</p><p className="mt-1 max-w-xs text-[9px] leading-4 text-slate-500">Ask about a topic, or choose a sample question below.</p></div>}
          {sending && <p className="text-[9px] text-slate-400">Preparing a sample answer…</p>}
          {!recentMessages.length && <div className="flex flex-wrap justify-center gap-1.5">{suggestedQuestions.slice(0, 3).map((question) => <button key={question} onClick={() => onQuickAsk(question)} className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[8px] font-semibold text-slate-500 hover:border-indigo-200 hover:text-indigo-700">{question}</button>)}</div>}
        </div>
        <form onSubmit={onSend} className="border-t border-slate-100 bg-white p-3.5 sm:p-4"><div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-1.5 pl-3 focus-within:border-indigo-300 focus-within:bg-white"><input value={chatInput} onChange={(event) => onChatInput(event.target.value)} onFocus={() => { if (!isAuthenticated) onRequireAuth(); }} readOnly={!isAuthenticated} placeholder={isAuthenticated ? "Ask something about your files…" : "Sign in to ask about your files"} className="min-w-0 flex-1 bg-transparent py-2 text-[10px] outline-none placeholder:text-slate-400" /><button disabled={sending} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50" aria-label="Send question"><Send className="h-3.5 w-3.5" /></button></div><p className="mt-2 text-center text-[8px] text-slate-400">Sample answers are simulated. Live AI and document reading are not connected.</p></form>
      </div>
    </div>
  </section>;
}

function StatCard({ icon: Icon, label, value, note, color, onClick }: { icon: LucideIcon; label: string; value: string; note: string; color: string; onClick: () => void }) {
  const palette: Record<string, string> = { indigo: "bg-indigo-50 text-indigo-600", blue: "bg-blue-50 text-blue-600", violet: "bg-violet-50 text-violet-600", emerald: "bg-emerald-50 text-emerald-600" };
  return <button onClick={onClick} className="group cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"><span className="flex items-center justify-between"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${palette[color]}`}><Icon className="h-[18px] w-[18px]" /></span><ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" /></span><span className="mt-4 block text-[11px] font-semibold text-slate-500">{label}</span><span className="mt-1 block font-display text-2xl font-extrabold tracking-tight text-slate-900">{value}</span><span className="mt-1 block text-[10px] text-slate-400">{note}</span></button>;
}

function StatusPill({ status }: { status: string }) {
  const ready = status === "Ready";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${ready ? "bg-emerald-50 text-emerald-700" : status === "Failed" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}><span className={`h-1.5 w-1.5 rounded-full ${ready ? "bg-emerald-500" : status === "Failed" ? "bg-rose-500" : "animate-pulse bg-amber-500"}`} />{status}</span>;
}

function DocumentsPage({ documents, allCount, query, onQuery, activeType, onType, sort, onSort, view, onView, compact, onUpload, onDrop, onDragOver, onDragLeave, dragging, onPreview, onAsk, onRename, onDelete, onReset }: { documents: StudyDocument[]; allCount: number; query: string; onQuery: (value: string) => void; activeType: "All" | DocumentType; onType: (value: "All" | DocumentType) => void; sort: string; onSort: (value: string) => void; view: "grid" | "list"; onView: (value: "grid" | "list") => void; compact: boolean; onUpload: () => void; onDrop: (event: DragEvent<HTMLDivElement>) => void; onDragOver: (event: DragEvent<HTMLDivElement>) => void; onDragLeave: () => void; dragging: boolean; onPreview: (doc: StudyDocument) => void; onAsk: (doc: StudyDocument) => void; onRename: (doc: StudyDocument) => void; onDelete: (doc: StudyDocument) => void; onReset: () => void }) {
  return <div className="animate-fade-slide"><PageHeading eyebrow="YOUR LIBRARY" title="My Documents" subtitle={`${allCount} study ${allCount === 1 ? "document" : "documents"} · Browse your uploaded files and sample materials.`} action={<AppButton variant="primary" onClick={onUpload}><Plus className="h-4 w-4" /> Add documents</AppButton>} />
    <div onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave} className={`mb-5 flex flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-6 text-center transition sm:flex-row sm:gap-5 sm:text-left ${dragging ? "border-indigo-400 bg-indigo-50" : "border-indigo-200 bg-indigo-50/40"}`}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm"><CloudUpload className="h-6 w-6" /></span><div className="mt-3 sm:mt-0 sm:flex-1"><p className="text-sm font-bold text-slate-800">Drop your study files here</p><p className="mt-1 text-xs text-slate-500">PDF, DOCX, and TXT · Up to 25 MB per file. Frontend preview only.</p></div><AppButton onClick={onUpload} className="mt-3 sm:mt-0"><FolderOpen className="h-4 w-4" /> Browse files</AppButton>
    </div>
    <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm md:flex-row md:items-center">
      <label className="relative flex-1"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Search name, topic, or course..." className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-indigo-300 focus:bg-white" /></label>
      <div className="flex flex-wrap items-center gap-2"><div className="flex items-center gap-1 rounded-xl bg-slate-50 p-1">{(["All", "PDF", "DOCX", "TXT"] as const).map((type) => <button key={type} onClick={() => onType(type)} className={`cursor-pointer rounded-lg px-3 py-2 text-[10px] font-bold transition ${activeType === type ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>{type}</button>)}</div><label className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-[10px] font-semibold text-slate-500"><ArrowDownAZ className="h-3.5 w-3.5" /><select value={sort} onChange={(event) => onSort(event.target.value)} className="cursor-pointer bg-transparent outline-none"><option value="recent">Newest</option><option value="oldest">Oldest</option><option value="name">Name A–Z</option></select></label><div className="flex rounded-xl border border-slate-200 p-1"><button title="Grid view" onClick={() => onView("grid")} className={`rounded-lg p-1.5 ${view === "grid" ? "bg-indigo-50 text-indigo-700" : "text-slate-400"}`}><Grid2X2 className="h-4 w-4" /></button><button title="List view" onClick={() => onView("list")} className={`rounded-lg p-1.5 ${view === "list" ? "bg-indigo-50 text-indigo-700" : "text-slate-400"}`}><List className="h-4 w-4" /></button></div></div>
    </div>
    {documents.length ? <div className={view === "grid" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3" : "space-y-3"}>{documents.map((doc) => <DocumentTile key={doc.id} doc={doc} list={view === "list"} compact={compact} onPreview={() => onPreview(doc)} onAsk={() => onAsk(doc)} onRename={() => onRename(doc)} onDelete={() => onDelete(doc)} />)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><FileSearch className="h-6 w-6" /></span><h3 className="mt-4 font-display font-bold text-slate-800">No documents match that search</h3><p className="mt-1 text-xs text-slate-500">Try another keyword or clear your filters.</p><button onClick={onReset} className="mt-4 text-xs font-bold text-indigo-600 hover:underline">Clear filters</button></div>}
    <p className="mt-5 text-center text-[10px] text-slate-400">Upload processing is simulated. File contents stay in your browser and are not indexed by AI.</p>
  </div>;
}

function DocumentTile({ doc, list, compact, onPreview, onAsk, onRename, onDelete }: { doc: StudyDocument; list: boolean; compact: boolean; onPreview: () => void; onAsk: () => void; onRename: () => void; onDelete: () => void }) {
  return <article className={`group rounded-2xl border border-slate-200/80 bg-white ${compact ? "p-3" : "p-4"} shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md ${list ? "flex flex-wrap items-center gap-4 sm:flex-nowrap" : ""}`}>
    <div className="flex items-start gap-3"><DocumentGlyph type={doc.type} /><div className="min-w-0"><h3 className="truncate text-xs font-bold text-slate-800" title={doc.name}>{doc.name}</h3><p className="mt-1 truncate text-[10px] text-slate-400">{doc.category} <span className="mx-1">·</span> {doc.pages} pages</p></div></div>
    <div className={`mt-4 flex items-center justify-between border-t border-slate-100 pt-3 ${list ? "mt-0 flex-1 border-0 pt-0 sm:justify-end sm:gap-4" : ""}`}><div className="flex items-center gap-3"><StatusPill status={doc.status} /><span className="text-[10px] text-slate-400">{doc.size} · {friendlyDate(doc.uploadDate)}</span></div><div className="flex gap-1"><IconAction label="Preview" onClick={onPreview}><FileSearch className="h-4 w-4" /></IconAction><IconAction label="Ask AI" onClick={onAsk}><Sparkles className="h-4 w-4" /></IconAction><IconAction label="Rename" onClick={onRename}><Pencil className="h-4 w-4" /></IconAction><IconAction label="Delete" onClick={onDelete} danger><Trash2 className="h-4 w-4" /></IconAction></div></div>
    {!list && <p className="mt-3 line-clamp-2 text-[11px] leading-5 text-slate-500">{doc.excerpt}</p>}
  </article>;
}

function IconAction({ label, children, onClick, danger = false }: { label: string; children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return <button title={label} aria-label={label} onClick={onClick} className={`cursor-pointer rounded-lg p-2 transition ${danger ? "text-slate-400 hover:bg-rose-50 hover:text-rose-600" : "text-slate-400 hover:bg-indigo-50 hover:text-indigo-700"}`}>{children}</button>;
}

function SearchPage({ query, onQuery, submitted, results, recentSearches, onSearch, onRecent, onPreview }: { query: string; onQuery: (value: string) => void; submitted: boolean; results: { doc: StudyDocument; excerpt: string; page: number }[]; recentSearches: string[]; onSearch: (event: FormEvent) => void; onRecent: (term: string) => void; onPreview: (doc: StudyDocument, page: number, excerpt: string) => void }) {
  return <div className="animate-fade-slide"><PageHeading eyebrow="SEARCH & EXPLORE" title="Find a topic across your library" subtitle="Search sample document names and excerpts. Semantic search is not connected yet." />
    <form onSubmit={onSearch} className="relative mx-auto mb-7 max-w-3xl"><Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-indigo-500" /><input autoFocus value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Try “OSI model”, “deadlock”, or “normalization”..." className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-14 pr-32 text-sm shadow-md shadow-indigo-950/5 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" /><button className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-700">Search</button></form>
    {!submitted && recentSearches.length > 0 && <div className="mx-auto mb-7 max-w-3xl"><p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase"><Clock3 className="h-3.5 w-3.5" /> Recent searches</p><div className="flex flex-wrap gap-2">{recentSearches.map((term) => <button key={term} onClick={() => onRecent(term)} className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:border-indigo-200 hover:text-indigo-700">{term}</button>)}</div></div>}
    {submitted && <div className="mx-auto max-w-3xl">{results.length ? <><div className="mb-4 flex items-center justify-between"><p className="text-xs font-semibold text-slate-600">{results.length} matching sample {results.length === 1 ? "passage" : "passages"} for <span className="text-indigo-700">“{query}”</span></p><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-700">DEMO SEARCH</span></div><div className="space-y-3">{results.map(({ doc, excerpt, page }, index) => <button key={`${doc.id}-${index}`} onClick={() => onPreview(doc, page, excerpt)} className="w-full cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md"><div className="flex items-center gap-3"><DocumentGlyph type={doc.type} /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-slate-800">{doc.name}</span><span className="mt-1 block text-[10px] text-slate-400">Page {page} · {doc.category}</span></span><ChevronRight className="h-4 w-4 text-slate-300" /></div><p className="mt-4 text-xs leading-6 text-slate-600"><Highlight text={excerpt} query={query} /></p></button>)}</div></> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><FileSearch className="mx-auto h-8 w-8 text-slate-300" /><h3 className="mt-3 font-display font-bold text-slate-800">No sample matches found</h3><p className="mt-1 text-xs text-slate-500">Try a topic such as OSI, deadlock, or DBMS.</p></div>}</div>}
    {!submitted && <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><p className="text-xs font-bold text-slate-700">Explore a common topic</p><div className="mt-3 flex flex-wrap gap-2">{["OSI model", "Deadlock", "normalization", "AVL trees", "TCP/IP"].map((topic) => <button key={topic} onClick={() => { onQuery(topic); }} className="cursor-pointer rounded-full bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700">{topic}</button>)}</div></div>}
  </div>;
}

function SavedPage({ answers, onRemove, onOpen, onSource, onBrowse }: { answers: SavedAnswer[]; onRemove: (id: string) => void; onOpen: (id: string) => void; onSource: (source: SourceReference) => void; onBrowse: () => void }) {
  return <div className="animate-fade-slide"><PageHeading eyebrow="YOUR COLLECTION" title="Saved answers" subtitle="Keep useful explanations and their source references close at hand." action={<span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500">{answers.length} saved</span>} />
    {answers.length ? <div className="grid gap-4 xl:grid-cols-2">{answers.map((answer) => <article key={answer.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-700"><Star className="h-3 w-3" /> SAVED {answer.savedAt}</span><IconAction label="Remove saved answer" danger onClick={() => onRemove(answer.id)}><Trash2 className="h-4 w-4" /></IconAction></div><h3 className="mt-4 text-xs font-bold text-slate-800">{answer.question}</h3><p className="mt-2 line-clamp-5 whitespace-pre-line text-[11px] leading-6 text-slate-600">{answer.answer.replace(/\*\*/g, "")}</p>{answer.sources.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{answer.sources.map((source, index) => <button key={index} onClick={() => onSource(source)} className="cursor-pointer rounded-lg border border-indigo-100 bg-indigo-50/60 px-2.5 py-1.5 text-[9px] font-semibold text-indigo-700">{source.documentName} · p.{source.page}</button>)}</div>}<div className="mt-4 border-t border-slate-100 pt-3"><button onClick={() => onOpen(answer.conversationId)} className="inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-bold text-indigo-600 hover:text-indigo-800">Open conversation <ArrowRight className="h-3.5 w-3.5" /></button></div></article>)}</div> : <EmptyState icon={Bookmark} title="No saved answers yet" text="Save a helpful chat answer and it will be ready here when you need it." action="Start a study chat" onAction={onBrowse} />}
  </div>;
}

function HistoryPage({ conversations, query, onQuery, onOpen, onNew, onDelete }: { conversations: Conversation[]; query: string; onQuery: (value: string) => void; onOpen: (id: string) => void; onNew: () => void; onDelete: (id: string) => void }) {
  const filtered = conversations.filter((chat) => `${chat.title} ${chat.messages.at(-1)?.content ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="animate-fade-slide"><PageHeading eyebrow="YOUR STUDY ACTIVITY" title="Chat history" subtitle="Revisit a topic, continue the conversation, or clear out old chats." action={<AppButton onClick={onNew} variant="primary"><Plus className="h-4 w-4" /> New conversation</AppButton>} />
    <label className="relative mb-5 block max-w-xl"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Search conversations..." className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-xs outline-none focus:border-indigo-300" /></label>
    {filtered.length ? <div className="space-y-3">{filtered.map((chat) => <article key={chat.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><MessageSquare className="h-4 w-4" /></span><button onClick={() => onOpen(chat.id)} className="min-w-0 flex-1 cursor-pointer text-left"><span className="block truncate text-xs font-bold text-slate-800">{chat.title}</span><span className="mt-1 block truncate text-[10px] text-slate-500">{chat.messages.at(-1)?.content.replace(/\*\*/g, "") ?? "No messages yet"}</span><span className="mt-1.5 block text-[9px] text-slate-400">Updated {chat.updatedAt} · {chat.messages.length} messages</span></button><div className="flex items-center gap-2"><AppButton onClick={() => onOpen(chat.id)}>Reopen</AppButton><IconAction label="Delete conversation" onClick={() => onDelete(chat.id)} danger><Trash2 className="h-4 w-4" /></IconAction></div></article>)}</div> : <EmptyState icon={History} title="No conversations found" text="Try a different search or start a new study chat." action="New conversation" onAction={onNew} />}
  </div>;
}

function SettingsPage({ user, preferences, onChange, onToast }: { user: AuthUser | null; preferences: Preferences; onChange: (next: Partial<Preferences>) => void; onToast: (message: string) => void }) {
  return <div className="animate-fade-slide"><PageHeading eyebrow="PREFERENCES" title="Settings" subtitle="Personalize your study workspace and account details." />
    <div className="grid max-w-4xl gap-5 xl:grid-cols-[1fr_1fr]"><section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><GraduationCap className="h-5 w-5" /></span><div><h3 className="text-sm font-bold text-slate-800">Profile</h3><p className="text-[10px] text-slate-400">Your workspace account</p></div></div><div className="mt-5 space-y-3"><SettingRow label="Name" value={user?.name ?? "Guest preview"} /><SettingRow label="Email" value={user?.email ?? "Sign in to connect an account"} /><SettingRow label="Account status" value={user ? "Signed in" : "Preview mode"} /></div></section>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><Settings2 className="h-5 w-5" /></span><div><h3 className="text-sm font-bold text-slate-800">Workspace preferences</h3><p className="text-[10px] text-slate-400">Saved in this browser for the demo</p></div></div><div className="mt-5 divide-y divide-slate-100"><div className="flex items-center justify-between gap-3 py-3"><div><p className="text-xs font-semibold text-slate-700">Appearance</p><p className="mt-1 text-[10px] text-slate-400">Choose a soft light or slate workspace</p></div><select value={preferences.theme} onChange={(event) => onChange({ theme: event.target.value as Preferences["theme"] })} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] font-semibold text-slate-600"><option value="light">Light</option><option value="soft">Soft slate</option></select></div><PreferenceToggle label="Study reminders" description="Show study notifications in the workspace" checked={preferences.notifications} onChange={(checked) => onChange({ notifications: checked })} /><PreferenceToggle label="Compact document cards" description="Reduce spacing in your document library" checked={preferences.compactCards} onChange={(checked) => onChange({ compactCards: checked })} /></div></section>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2"><h3 className="text-sm font-bold text-slate-800">About this preview</h3><p className="mt-2 text-xs leading-6 text-slate-500">Documents, searches, saved answers, chat history, and preferences are stored in local browser storage for demonstration. File processing and AI responses are simulated. MongoDB powers account login only; document indexing and live AI/RAG are not connected.</p><button onClick={() => onToast("Your demo preferences are saved in this browser.")} className="mt-3 text-[10px] font-bold text-indigo-600 hover:underline">Check local preferences</button></section>
    </div>
  </div>;
}

function SettingRow({ label, value }: { label: string; value: string }) { return <div className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0"><span className="text-[10px] font-semibold text-slate-400">{label}</span><span className="max-w-[65%] truncate text-right text-[11px] font-semibold text-slate-700">{value}</span></div>; }
function PreferenceToggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) { return <div className="flex items-center justify-between gap-4 py-3"><div><p className="text-xs font-semibold text-slate-700">{label}</p><p className="mt-1 text-[10px] text-slate-400">{description}</p></div><button role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition ${checked ? "bg-indigo-600" : "bg-slate-200"}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${checked ? "left-6" : "left-1"}`} /></button></div>; }
function EmptyState({ icon: Icon, title, text, action, onAction }: { icon: LucideIcon; title: string; text: string; action: string; onAction: () => void }) { return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500"><Icon className="h-6 w-6" /></span><h3 className="mt-4 font-display text-base font-bold text-slate-800">{title}</h3><p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">{text}</p><AppButton variant="primary" className="mt-4" onClick={onAction}>{action}</AppButton></div>; }
