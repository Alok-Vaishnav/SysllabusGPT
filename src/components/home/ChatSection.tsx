"use client";

import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import {
  FileStack,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type { StudyDocument } from "@/data/mockDocuments";
import {
  getDemoResponse,
  initialMessages,
  suggestedQuestions,
  type ChatMessageItem,
  type SourceReference,
} from "@/data/mockResponses";
import ChatMessage from "./ChatMessage";

interface ChatSectionProps {
  documents: StudyDocument[];
  inputValue: string;
  onInputChange: (val: string) => void;
  chatInputRef: RefObject<HTMLInputElement | null>;
  onSelectSource: (source: SourceReference) => void;
  isAuthenticated: boolean;
  onRequestLogin: () => void;
}

export default function ChatSection({
  documents,
  inputValue,
  onInputChange,
  chatInputRef,
  onSelectSource,
  isAuthenticated,
  onRequestLogin,
}: ChatSectionProps) {
  const [messages, setMessages] = useState<ChatMessageItem[]>(initialMessages);
  const [isTyping, setIsTyping] = useState(false);
  const [studyMode, setStudyMode] = useState<"Exam Prep" | "Quick Summary" | "Past Paper">("Exam Prep");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasInteractedRef = useRef(false);

  const readyDocsCount = documents.filter((d) => d.status === "Ready").length;

  useEffect(() => {
    if (hasInteractedRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const formatTime = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequestLogin();
      return;
    }
    const trimmed = inputValue.trim();
    if (!trimmed || isTyping) return;

    const demoResponse = getDemoResponse(trimmed, documents);
    if (!demoResponse) {
      onInputChange("");
      return;
    }

    hasInteractedRef.current = true;

    const userMessage: ChatMessageItem = {
      id: `user-${Date.now()}`,
      role: "user",
      timestamp: formatTime(),
      content: trimmed,
      sources: [],
    };

    setMessages((prev) => [...prev, userMessage]);
    onInputChange("");
    setIsTyping(true);

    timeoutRef.current = setTimeout(() => {
      const aiMessage: ChatMessageItem = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        timestamp: formatTime(),
        content: demoResponse.content,
        sources: demoResponse.sources,
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsTyping(false);
    }, 550);
  };

  const handleSuggestedClick = (question: string) => {
    if (!isAuthenticated) {
      onRequestLogin();
      return;
    }
    onInputChange(question);
    chatInputRef.current?.focus();
  };

  const handleResetChat = () => {
    if (!isAuthenticated) {
      onRequestLogin();
      return;
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsTyping(false);
    setMessages(initialMessages);
    onInputChange("");
  };

  return (
    <section
      id="chat"
      className="border-t border-slate-200/70 bg-slate-50 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow-2xs">
            <MessageSquareText className="h-3.5 w-3.5" />
            Interactive Demo Chat
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Ask Your Study Assistant
          </h2>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm text-slate-600 sm:text-base">
            Preview predefined study Q&amp;A responses and inspect verified
            document citations below each answer.
          </p>
        </div>

        {/* Chat Container */}
        <div className="mt-9 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-indigo-500/10 ring-1 ring-slate-900/5">
          {/* Subtle Top Gradient Accent */}
          <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500" />
          {/* Chat Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-5 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-2xs">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display text-sm font-bold text-slate-900">
                    SyllabusGPT Assistant
                  </p>
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                    Demo Only
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                  <FileStack className="h-3.5 w-3.5 text-indigo-500" />
                  Predefined Q&amp;A across {readyDocsCount} ready{" "}
                  {readyDocsCount === 1 ? "document" : "documents"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 sm:flex">
                {(["Exam Prep", "Quick Summary", "Past Paper"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => isAuthenticated ? setStudyMode(mode) : onRequestLogin()}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      studyMode === mode
                        ? "bg-white text-indigo-700 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleResetChat}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Chat
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="h-[460px] space-y-5 overflow-y-auto bg-slate-50/65 p-4 sm:h-[500px] sm:p-6">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                onSelectSource={onSelectSource}
              />
            ))}

            {isTyping && (
              <div className="animate-fade-slide flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-white shadow-2xs">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-slate-200/90 bg-white px-4 py-3.5 shadow-2xs">
                  <span className="typing-dot-1 h-2 w-2 rounded-full bg-indigo-500" />
                  <span className="typing-dot-2 h-2 w-2 rounded-full bg-indigo-500" />
                  <span className="typing-dot-3 h-2 w-2 rounded-full bg-indigo-500" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions + Demo Composer */}
          <div className="border-t border-slate-200/80 bg-white p-4 sm:p-5">
            <div className="mb-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Suggested Demo Questions (Click to Populate)
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((question) => {
                  const isSelected = inputValue.trim() === question;
                  return (
                    <button
                      key={question}
                      type="button"
                      onClick={() => handleSuggestedClick(question)}
                      className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                        isSelected
                          ? "border-indigo-400 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/15"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      }`}
                    >
                      {question}
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-1.5 pl-4 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/15"
            >
              <input
                ref={chatInputRef}
                type="text"
                readOnly
                onClick={() => { if (!isAuthenticated) onRequestLogin(); }}
                value={inputValue}
                placeholder="Click a suggested question above to preview..."
                aria-label="Selected demo question"
                className="flex-1 cursor-default bg-transparent py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={() => isAuthenticated ? onInputChange("") : onRequestLogin()}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Clear selected question"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition-all hover:from-indigo-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className="hidden sm:inline">Send</span>
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
