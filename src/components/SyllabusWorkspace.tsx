"use client";

import { useEffect, useRef, useState } from "react";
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

export default function SyllabusWorkspace() {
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
    scrollToSection("#chat");
    setTimeout(() => chatInputRef.current?.focus(), 450);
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
      <Navbar onStartStudying={handleStartStudying} />

      <main className="flex-1">
        <Hero
          onUploadClick={() => scrollToSection("#upload")}
          onExploreClick={() => scrollToSection("#about")}
          documentCount={documents.length}
        />

        <FeaturesSection />

        <UploadSection
          onFilesAdded={handleFilesAdded}
          recentUploads={recentUploads}
        />

        <DocumentsSection
          documents={documents}
          onUploadScroll={() => scrollToSection("#upload")}
          onAskAbout={handleAskAboutDocument}
          onPreview={handlePreviewDocument}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDeleteDocument}
        />

        <ChatSection
          documents={documents}
          inputValue={chatInput}
          onInputChange={setChatInput}
          chatInputRef={chatInputRef}
          onSelectSource={handleSelectSource}
        />
      </main>

      <Footer />

      <SourcePreviewModal
        previewItem={previewItem}
        onClose={() => setPreviewItem(null)}
        onAskAbout={handleAskAboutDocument}
      />
    </div>
  );
}
