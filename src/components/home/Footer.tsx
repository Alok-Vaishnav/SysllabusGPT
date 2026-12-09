"use client";

import type { MouseEvent } from "react";
import { GraduationCap } from "lucide-react";

export default function Footer() {
  const scrollTo = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div>
            <span className="font-display text-sm font-bold text-slate-900">
              SyllabusGPT
            </span>
            <p className="text-xs text-slate-500">
              AI-Powered University Study Assistant
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-600">
          <a
            href="#home"
            onClick={(e) => scrollTo(e, "#home")}
            className="transition hover:text-indigo-600"
          >
            Home
          </a>
          <a
            href="#upload"
            onClick={(e) => scrollTo(e, "#upload")}
            className="transition hover:text-indigo-600"
          >
            Upload
          </a>
          <a
            href="#documents"
            onClick={(e) => scrollTo(e, "#documents")}
            className="transition hover:text-indigo-600"
          >
            My Documents
          </a>
          <a
            href="#chat"
            onClick={(e) => scrollTo(e, "#chat")}
            className="transition hover:text-indigo-600"
          >
            Study Chat
          </a>
        </nav>

        <p className="text-xs text-slate-400">
          Frontend UI Preview • Ready for RAG integration
        </p>
      </div>
    </footer>
  );
}
