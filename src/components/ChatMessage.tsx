"use client";

import { Sparkles, User } from "lucide-react";
import type { ChatMessageItem, SourceReference } from "@/data/mockResponses";
import Sources from "./Sources";

interface ChatMessageProps {
  message: ChatMessageItem;
  onSelectSource?: (source: SourceReference) => void;
}

function formatInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function FormattedContent({ content }: { content: string }) {
  const lines = content.split("\n");

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-700">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={index} className="h-1" />;

        if (trimmed.startsWith("• ")) {
          return (
            <div key={index} className="flex items-start gap-2.5 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <p className="flex-1">{formatInlineBold(trimmed.slice(2))}</p>
            </div>
          );
        }

        return <p key={index}>{formatInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}

export default function ChatMessage({
  message,
  onSelectSource,
}: ChatMessageProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="animate-fade-slide flex justify-end gap-3">
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3 text-sm leading-relaxed text-white shadow-sm shadow-indigo-500/20 sm:max-w-xl">
          <p>{message.content}</p>
          <p className="mt-1.5 text-right text-[10px] font-medium text-indigo-100/80">
            {message.timestamp}
          </p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200/80 text-slate-700">
          <User className="h-4 w-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-slide flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-white shadow-sm shadow-indigo-500/25">
        <Sparkles className="h-4 w-4" />
      </div>

      <div className="max-w-[90%] flex-1 rounded-2xl rounded-tl-sm border border-slate-200/90 bg-white p-4 shadow-2xs sm:max-w-2xl sm:p-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-indigo-700">SyllabusGPT</span>
          <span className="text-[11px] text-slate-400">
            {message.timestamp}
          </span>
        </div>

        <FormattedContent content={message.content} />

        <Sources sources={message.sources} onSelectSource={onSelectSource} />
      </div>
    </div>
  );
}
