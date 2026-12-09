"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LockKeyhole, X } from "lucide-react";
import {
  initialDocuments,
  type DocumentType,
  type StudyDocument,
} from "@/data/mockDocuments";
import type { SourceReference } from "@/data/mockResponses";
import ChatSection from "./ChatSection";
import DocumentsSection from "./DocumentsSection";
import FeaturesSection from "./FeaturesSection";
import Footer from "./Footer";
import Hero from "./Hero";
import Navbar from "./Navbar";
import SourcePreviewModal, {
  type PreviewModalData,
} from "./SourcePreviewModal";
import UploadSection from "./UploadSection";

function formatFileSize(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 1} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function getFileType(fileName: string): DocumentType {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "docx") return "DOCX";
  if (ext === "txt") return "TXT";
  return "PDF";
}

export default function SyllabusWorkspace({ isAuthenticated }: { isAuthenticated: boolean }) {
  const router = useRouter();
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const [documents, setDocuments] = useState<StudyDocument[]>(initialDocuments);
  const [recentUploads, setRecentUploads] = useState<StudyDocument[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [previewItem, setPreviewItem] = useState<PreviewModalData | null>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      activeTimers.forEach((t) => clearTimeout(t));
    };
  }, []);

  const scrollToSection = (selector: string) => {
    document.querySelector(selector)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleStartStudying = () => {
    if (!isAuthenticated) {
      setLoginPromptOpen(true);
      return;
    }
    scrollToSection("#chat");
    setTimeout(() => chatInputRef.current?.focus(), 450);
  };

  const handleUploadRequest = () => {
    if (!isAuthenticated) {
      setLoginPromptOpen(true);
      return;
    }
    scrollToSection("#upload");
  };

  const handleFilesAdded = (files: File[]) => {
    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const newDocs: StudyDocument[] = files.map((file, idx) => {
      const id = `upload-${Date.now()}-${idx}`;
      const type = getFileType(file.name);
      return {
        id,
        name: file.name,
        type,
        size: formatFileSize(file.size),
        uploadDate: today,
        status: "Processing",
        pages: Math.max(4, Math.min(80, Math.round(file.size / 45000) || 8)),
        category: "Uploaded File",
        excerpt: `Local preview ready for "${file.name}". Once connected to a RAG pipeline, SyllabusGPT will extract headings, syllabus units, and page citations from this ${type} file.`,
      };
    });

    setDocuments((prev) => [...newDocs, ...prev]);
    setRecentUploads((prev) => [...newDocs, ...prev].slice(0, 6));

    newDocs.forEach((newDoc) => {
      const timer = setTimeout(() => {
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === newDoc.id ? { ...d, status: "Ready" } : d
          )
        );
      }, 1500);
      timersRef.current.push(timer);
    });
  };

  const handleToggleStatus = (docId: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              status: doc.status === "Ready" ? "Processing" : "Ready",
            }
          : doc
      )
    );
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== docId));
    setRecentUploads((prev) => prev.filter((doc) => doc.id !== docId));
  };

  const handleAskAboutDocument = (docOrName: StudyDocument | string) => {
    const name = typeof docOrName === "string" ? docOrName : docOrName.name;
    setChatInput(`Summarize the key exam topics from ${name}.`);
    scrollToSection("#chat");
    setTimeout(() => chatInputRef.current?.focus(), 450);
  };

  const handlePreviewDocument = (doc: StudyDocument) => {
    setPreviewItem({
      documentName: doc.name,
      page: 1,
      snippet: doc.excerpt,
      type: doc.type,
    });
  };

  const handleSelectSource = (source: SourceReference) => {
    const matchedDoc = documents.find((d) => d.name === source.documentName);
    setPreviewItem({
      documentName: source.documentName,
      page: source.page,
      snippet:
        source.snippet ||
        matchedDoc?.excerpt ||
        "Referenced study passage from uploaded document.",
      type: matchedDoc?.type ?? "PDF",
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        isAuthenticated={isAuthenticated}
        onStartStudying={handleStartStudying}
        onSignOut={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          router.replace("/login");
          router.refresh();
        }}
      />

      <main className="flex-1">
        <Hero
          onUploadClick={handleUploadRequest}
          onExploreClick={() => scrollToSection("#about")}
          documentCount={documents.length}
        />

        <FeaturesSection />

        <UploadSection
          onFilesAdded={handleFilesAdded}
          recentUploads={recentUploads}
          isAuthenticated={isAuthenticated}
          onRequestLogin={() => setLoginPromptOpen(true)}
        />

        <DocumentsSection
          documents={documents}
          onUploadScroll={() => scrollToSection("#upload")}
          onAskAbout={(doc) => isAuthenticated ? handleAskAboutDocument(doc) : setLoginPromptOpen(true)}
          onPreview={handlePreviewDocument}
          onToggleStatus={(id) => isAuthenticated ? handleToggleStatus(id) : setLoginPromptOpen(true)}
          onDelete={(id) => isAuthenticated ? handleDeleteDocument(id) : setLoginPromptOpen(true)}
        />

        <ChatSection
          documents={documents}
          inputValue={chatInput}
          onInputChange={setChatInput}
          chatInputRef={chatInputRef}
          onSelectSource={handleSelectSource}
          isAuthenticated={isAuthenticated}
          onRequestLogin={() => setLoginPromptOpen(true)}
        />
      </main>

      <Footer />

      <SourcePreviewModal
        previewItem={previewItem}
        onClose={() => setPreviewItem(null)}
        onAskAbout={handleAskAboutDocument}
      />

      {loginPromptOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-8 backdrop-blur-sm" onClick={() => setLoginPromptOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="login-prompt-title" onClick={(event) => event.stopPropagation()} className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl sm:p-8">
            <button type="button" aria-label="Close sign-in prompt" onClick={() => setLoginPromptOpen(false)} className="absolute right-4 top-4 cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><LockKeyhole className="h-5 w-5" /></div>
            <h2 id="login-prompt-title" className="font-display text-xl font-bold text-slate-900">Sign in to start studying</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">You can explore the site and sample documents without an account. Sign in or create a free account to upload files, chat with the study assistant, and manage your library.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link href="/login" className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Sign in</Link>
              <Link href="/login?mode=register" className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:from-indigo-500 hover:to-blue-500">Create account</Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
