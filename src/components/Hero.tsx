"use client";

import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  FileSearch,
  FileText,
  Sparkles,
  Upload,
} from "lucide-react";

interface HeroProps {
  onUploadClick: () => void;
  onExploreClick: () => void;
  documentCount: number;
}

export default function Hero({
  onUploadClick,
  onExploreClick,
  documentCount,
}: HeroProps) {
  return (
    <section
      id="home"
      className="bg-dot-grid relative overflow-hidden bg-gradient-to-b from-white via-slate-50/80 to-slate-50 pt-14 pb-20 sm:pt-20 sm:pb-24"
    >
      {/* Subtle Ambient Background Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 z-0 flex justify-center overflow-hidden blur-3xl"
      >
        <div className="h-80 w-[44rem] rounded-full bg-gradient-to-tr from-indigo-200/45 via-violet-200/35 to-blue-200/40" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Content */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span>AI Study Workspace for University Courses</span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Your AI-Powered University{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 bg-clip-text text-transparent">
                Study Assistant
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Upload your syllabus, previous-year papers, and study notes. Ask
              questions, understand difficult topics, and find answers directly
              from your documents.
            </p>

            {/* CTA Buttons */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onUploadClick}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-indigo-500 hover:to-blue-500 hover:shadow-lg hover:shadow-indigo-500/25"
              >
                <Upload className="h-4 w-4" />
                Upload Documents
              </button>

              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-slate-50 hover:text-indigo-700"
              >
                Explore Features
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Trust / Quick Stats */}
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200/80 pt-6 text-xs font-medium text-slate-500 sm:text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>PDF, DOCX &amp; TXT supported</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Page-level source citations</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>{documentCount} active study files</span>
              </div>
            </div>
          </div>

          {/* Right Abstract AI / Document Workspace Graphic */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-blue-500/10 blur-xl"
              />

              <div className="relative rounded-3xl border border-slate-200/90 bg-white/95 p-5 shadow-2xl shadow-indigo-500/10 backdrop-blur-sm sm:p-6">
                {/* Floating Accent Pill */}
                <div className="animate-float-slow -top-3.5 right-6 hidden items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3.5 py-1 text-[11px] font-semibold text-indigo-700 shadow-md shadow-indigo-500/10 sm:absolute sm:inline-flex">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500" />
                  Verified Page Citations
                </div>

                {/* Floating Bottom-Left Metric Pill */}
                <div className="animate-float-slow -bottom-4 left-6 hidden items-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-3.5 py-2 text-[11px] font-semibold text-slate-700 shadow-lg shadow-slate-200/70 sm:absolute sm:inline-flex">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                    ✓
                  </span>
                  <span>
                    <strong className="text-slate-900">98%</strong> Syllabus Match
                  </span>
                </div>
                {/* Mock Window Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <BookOpenCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        CS301 Exam Prep Workspace
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Grounded in uploaded course materials
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Synced
                  </span>
                </div>

                {/* Indexed Document Pills */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        Computer Networks.pdf
                      </p>
                      <p className="text-[11px] text-slate-500">48 pages • Ready</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <FileSearch className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        Previous Year Paper.pdf
                      </p>
                      <p className="text-[11px] text-slate-500">12 pages • Ready</p>
                    </div>
                  </div>
                </div>

                {/* Mock AI Question & Cited Answer */}
                <div className="mt-4 space-y-3 rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/60 via-white to-blue-50/50 p-4">
                  <div className="flex justify-end">
                    <div className="rounded-xl rounded-tr-xs bg-gradient-to-r from-indigo-600 to-blue-600 px-3.5 py-2 text-xs font-medium text-white shadow-2xs">
                      What are the key layers tested from Unit 2?
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-2xs">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex-1 space-y-2.5">
                      <p className="text-xs leading-relaxed text-slate-700">
                        Unit 2 focuses heavily on the{" "}
                        <span className="font-semibold text-slate-900">
                          7-layer OSI Reference Model
                        </span>
                        —especially Transport (TCP/UDP) and Network layer routing
                        protocols.
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200/80 bg-white px-2 py-1 text-[11px] font-medium text-indigo-700 shadow-2xs">
                          <FileText className="h-3 w-3 text-indigo-500" />
                          Computer Networks.pdf · p.12
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-blue-200/80 bg-white px-2 py-1 text-[11px] font-medium text-blue-700 shadow-2xs">
                          <FileText className="h-3 w-3 text-blue-500" />
                          Previous Year Paper.pdf · p.4
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
