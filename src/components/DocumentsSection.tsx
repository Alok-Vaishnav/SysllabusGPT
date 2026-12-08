"use client";

import { useMemo, useState } from "react";
import { FileSearch, FolderCheck, Plus, Search, X } from "lucide-react";
import type { DocumentType, StudyDocument } from "@/data/mockDocuments";
import DocumentCard from "./DocumentCard";

interface DocumentsSectionProps {
  documents: StudyDocument[];
  onUploadScroll: () => void;
  onAskAbout: (doc: StudyDocument) => void;
  onPreview: (doc: StudyDocument) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
}

type FilterOption = "All" | DocumentType;
const filterOptions: FilterOption[] = ["All", "PDF", "DOCX", "TXT"];

export default function DocumentsSection({
  documents,
  onUploadScroll,
  onAskAbout,
  onPreview,
  onToggleStatus,
  onDelete,
}: DocumentsSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeType, setActiveType] = useState<FilterOption>("All");

  const filteredDocuments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesType = activeType === "All" || doc.type === activeType;
      const matchesQuery =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        doc.type.toLowerCase().includes(query) ||
        (doc.category && doc.category.toLowerCase().includes(query));

      return matchesType && matchesQuery;
    });
  }, [documents, searchQuery, activeType]);

  const readyCount = documents.filter((d) => d.status === "Ready").length;

  return (
    <section
      id="documents"
      className="border-t border-slate-200/70 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              <FolderCheck className="h-4 w-4" />
              Study Library
            </div>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
              My Documents
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {documents.length} {documents.length === 1 ? "document" : "documents"}{" "}
              uploaded • {readyCount} ready for AI Q&amp;A
            </p>
          </div>

          <button
            type="button"
            onClick={onUploadScroll}
            className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100/80 sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Add More Files
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by file name, type, or topic..."
              aria-label="Search uploaded documents"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Type Filter Pills */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter documents by type"
          >
            {filterOptions.map((type) => {
              const active = activeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActiveType(type)}
                  className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    active
                      ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-2xs"
                      : "bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Document Cards Grid */}
        {filteredDocuments.length > 0 ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDocuments.map((doc) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                onAskAbout={onAskAbout}
                onPreview={onPreview}
                onToggleStatus={onToggleStatus}
                onDelete={onDelete}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-2xs ring-1 ring-slate-200">
              <FileSearch className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-slate-900">
              No matching documents found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Try adjusting your search keyword or switching the file type filter.
            </p>
            {(searchQuery || activeType !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveType("All");
                }}
                className="mt-4 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-600 shadow-2xs transition hover:bg-indigo-50"
              >
                Reset filters
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
