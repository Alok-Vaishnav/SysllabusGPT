"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { CheckCircle2, FileUp, FolderOpen, Sparkles } from "lucide-react";
import type { StudyDocument } from "@/data/mockDocuments";

interface UploadSectionProps {
  onFilesAdded: (files: File[]) => void;
  recentUploads: StudyDocument[];
  isAuthenticated: boolean;
  onRequestLogin: () => void;
}

const supportedFormats = [
  { label: "PDF", style: "border-rose-200 bg-rose-50 text-rose-700" },
  { label: "DOCX", style: "border-blue-200 bg-blue-50 text-blue-700" },
  { label: "TXT", style: "border-violet-200 bg-violet-50 text-violet-700" },
];

export default function UploadSection({
  onFilesAdded,
  recentUploads,
  isAuthenticated,
  onRequestLogin,
}: UploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadNotice, setUploadNotice] = useState("");

  const processSelectedFiles = (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    if (!files.length) return;
    if (!isAuthenticated) {
      onRequestLogin();
      return;
    }

    const acceptedExtensions = ["pdf", "docx", "txt"];
    const validFiles = files.filter((file) => {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      return acceptedExtensions.includes(ext);
    });

    if (!validFiles.length) {
      setUploadNotice("Please select PDF, DOCX, or TXT files.");
      return;
    }

    onFilesAdded(validFiles);
    setUploadNotice(
      `Added ${validFiles.length} ${validFiles.length === 1 ? "document" : "documents"} to My Documents.`
    );
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isAuthenticated) {
      onRequestLogin();
      return;
    }
    processSelectedFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    processSelectedFiles(e.target.files);
    e.target.value = "";
  };

  return (
    <section id="upload" className="bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" />
            Quick Document Import
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Upload Your Study Materials
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            Add your course syllabus, lecture slides, handwritten transcripts, or
            previous-year question papers to preview them in your library.
          </p>
        </div>

        {/* Upload Card */}
        <div className="mt-9 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-lg shadow-slate-200/50 sm:p-6">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={(event) => {
              if (!isAuthenticated && !(event.target instanceof HTMLButtonElement)) onRequestLogin();
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all duration-200 ${
              isDragging
                ? "scale-[1.005] border-indigo-500 bg-indigo-50/70"
                : "border-slate-300/90 bg-slate-50/60 hover:border-indigo-300 hover:bg-indigo-50/30"
            }`}
          >
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-colors ${
                isDragging
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                  : "bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-600 ring-1 ring-indigo-100"
              }`}
            >
              <FileUp className="h-8 w-8" />
            </div>

            <h3 className="mt-5 font-display text-lg font-bold text-slate-900">
              Drag &amp; drop your study files here
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-500">
              Select syllabi, unit notes, or exam question papers from your
              computer for instant local preview.
            </p>

            {/* Supported Format Labels */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {supportedFormats.map((fmt) => (
                <span
                  key={fmt.label}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${fmt.style}`}
                >
                  {fmt.label}
                </span>
              ))}
              <span className="text-xs text-slate-400">
                • Up to 25 MB per file
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.docx,.txt"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Choose study documents"
            />

            <button
              type="button"
              onClick={() => {
                if (!isAuthenticated) onRequestLogin();
                else fileInputRef.current?.click();
              }}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-indigo-500 hover:to-blue-500 hover:shadow-md"
            >
              <FolderOpen className="h-4 w-4" />
              Browse Files
            </button>
          </div>

          {/* Feedback / Recently Selected Queue */}
          {(uploadNotice || recentUploads.length > 0) && (
            <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
              {uploadNotice && (
                <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{uploadNotice}</span>
                </div>
              )}

              {recentUploads.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {recentUploads.map((doc) => (
                    <span
                      key={doc.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs"
                    >
                      <span className="font-semibold text-indigo-600">
                        {doc.type}
                      </span>
                      <span className="max-w-[180px] truncate">{doc.name}</span>
                      <span className="text-slate-400">({doc.size})</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
