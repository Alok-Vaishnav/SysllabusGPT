"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Eye,
  FileCode2,
  FileSpreadsheet,
  FileText,
  HardDrive,
  MessageSquarePlus,
  MoreVertical,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { DocumentType, StudyDocument } from "@/data/mockDocuments";

interface DocumentCardProps {
  document: StudyDocument;
  onAskAbout: (doc: StudyDocument) => void;
  onPreview: (doc: StudyDocument) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
}

function getFileTypeStyles(type: DocumentType) {
  switch (type) {
    case "PDF":
      return {
        icon: FileText,
        iconBg: "bg-rose-50 text-rose-600 ring-rose-100",
        badge: "bg-rose-50 text-rose-700 border-rose-200/80",
      };
    case "DOCX":
      return {
        icon: FileSpreadsheet,
        iconBg: "bg-blue-50 text-blue-600 ring-blue-100",
        badge: "bg-blue-50 text-blue-700 border-blue-200/80",
      };
    default:
      return {
        icon: FileCode2,
        iconBg: "bg-violet-50 text-violet-600 ring-violet-100",
        badge: "bg-violet-50 text-violet-700 border-violet-200/80",
      };
  }
}

export default function DocumentCard({
  document: doc,
  onAskAbout,
  onPreview,
  onToggleStatus,
  onDelete,
}: DocumentCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const { icon: Icon, iconBg, badge } = getFileTypeStyles(doc.type);
  const isReady = doc.status === "Ready";

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-200/60">
      {/* Top Row: Icon + Status + Menu */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${iconBg}`}
          >
            <Icon className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h3
              title={doc.name}
              className="truncate font-display text-sm font-bold text-slate-900 sm:text-base"
            >
              {doc.name}
            </h3>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badge}`}
              >
                {doc.type}
              </span>
              {doc.category && (
                <span className="truncate text-xs text-slate-500">
                  {doc.category}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Three-dot Action Menu */}
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label={`Actions for ${doc.name}`}
            aria-expanded={menuOpen}
          >
            <MoreVertical className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div className="animate-fade-slide absolute right-0 z-20 mt-1.5 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-200/70">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onAskAbout(doc);
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                Ask AI about this
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onPreview(doc);
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview excerpt
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onToggleStatus(doc.id);
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Mark as {isReady ? "Processing" : "Ready"}
              </button>

              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(doc.id);
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove document
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Metadata & Status */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
        <div className="flex items-center gap-3.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <HardDrive className="h-3.5 w-3.5 text-slate-400" />
            {doc.size}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {doc.uploadDate}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            isReady
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
              : "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isReady ? "bg-emerald-500" : "animate-pulse bg-amber-500"
            }`}
          />
          {doc.status}
        </span>
      </div>
    </article>
  );
}
