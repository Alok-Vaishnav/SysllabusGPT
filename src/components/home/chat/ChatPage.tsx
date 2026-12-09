"use client";

import { useEffect, useRef, type FormEvent, type RefObject } from "react";
import {
  BookOpen,
  Bookmark,
  Copy,
  FileText,
  Plus,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import {
  suggestedQuestions,
  type SourceReference,
} from "@/data/mockResponses";
import ChatMessage from "@/components/home/ChatMessage";
import { AppButton, PageHeading } from "@/components/home/shared/ui";
import type { Conversation, Message } from "./types";

interface ChatPageProps {
  conversations: Conversation[];
  activeConversation?: Conversation;
  messages: Message[];
  input: string;
  onInput: (value: string) => void;
  onSend: (event: FormEvent<HTMLFormElement>) => void;
  onNew: () => void;
  onChoose: (id: string) => void;
  onSave: (question: string, message: Message, conversationId: string) => void;
  onCopy: (text: string) => void;
  onFeedback: (id: string, feedback: "up" | "down") => void;
  onSource: (source: SourceReference) => void;
  onSuggested: (question: string) => void;
  sending: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
}

export default function ChatPage({
  conversations,
  activeConversation,
  messages,
  input,
  onInput,
  onSend,
  onNew,
  onChoose,
  onSave,
  onCopy,
  onFeedback,
  onSource,
  onSuggested,
  sending,
  inputRef,
  isAuthenticated,
  onRequireAuth,
}: ChatPageProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  return (
    <div className="animate-fade-slide">
      <PageHeading
        eyebrow="AI STUDY CHAT"
        title="Ask your study assistant"
        subtitle="Get clear explanations and follow each sample citation back to its source."
        action={
          <AppButton onClick={onNew} variant="primary">
            <Plus className="h-4 w-4" /> New conversation
          </AppButton>
        }
      />
      <div className="grid min-h-[650px] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:grid-cols-[245px_minmax(0,1fr)]">
        <aside className="hidden border-r border-slate-100 bg-slate-50/65 p-4 lg:block">
          <div className="mb-3 flex items-center justify-between px-1">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Recent chats
            </p>
            <span className="text-[10px] text-slate-400">
              {conversations.length}
            </span>
          </div>
          <div className="space-y-1">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => onChoose(conversation.id)}
                className={`w-full cursor-pointer rounded-xl p-3 text-left transition ${
                  activeConversation?.id === conversation.id
                    ? "bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200/70"
                    : "text-slate-600 hover:bg-white"
                }`}
              >
                <span className="block truncate text-[11px] font-bold">
                  {conversation.title}
                </span>
                <span className="mt-1 block truncate text-[10px] text-slate-400">
                  {conversation.messages.at(-1)?.content.replace(/\*\*/g, "") ??
                    "New conversation"}
                </span>
                <span className="mt-2 block text-[9px] text-slate-400">
                  {conversation.updatedAt}
                </span>
              </button>
            ))}
          </div>
        </aside>
        <div className="flex min-h-[650px] min-w-0 flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {activeConversation?.title ?? "New study conversation"}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  Demo responses · not connected to a live AI model
                </p>
              </div>
            </div>
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[9px] font-bold text-violet-700">
              SIMULATED
            </span>
          </div>
          <div className="flex-1 space-y-5 overflow-y-auto bg-[#fbfbfe] p-4 sm:p-6">
            {messages.length === 0 && (
              <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <BookOpen className="h-7 w-7" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-800">
                  What are you studying today?
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
                  Choose a suggested question or ask about a topic. Demo answers
                  are simulated.
                </p>
                <div className="mt-5 flex max-w-xl flex-wrap justify-center gap-2">
                  {suggestedQuestions.map((question) => (
                    <button
                      key={question}
                      onClick={() =>
                        isAuthenticated
                          ? onSuggested(question)
                          : onRequireAuth()
                      }
                      className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "user" ? (
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-indigo-600 px-4 py-3 text-xs leading-6 text-white shadow-sm">
                    {message.content}
                  </div>
                ) : (
                  <div className="w-full max-w-[760px]">
                    <div className="flex items-start gap-3">
                      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-slate-700">
                              SyllabusGPT
                            </span>
                            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[8px] font-bold text-indigo-600">
                              SAMPLE
                            </span>
                          </div>
                          <span className="text-[9px] text-slate-400">
                            {message.createdAt}
                          </span>
                        </div>
                        <ChatMessage
                          message={{
                            id: message.id,
                            role: message.role,
                            timestamp: message.createdAt,
                            content: message.content,
                            sources: message.sources,
                          }}
                          onSelectSource={onSource}
                        />
                        {message.sources.length > 0 && (
                          <div className="mt-4 border-t border-slate-100 pt-3">
                            <p className="mb-2 text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                              Sources · sample references
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {message.sources.map((source, sourceIndex) => (
                                <button
                                  key={`${source.documentName}-${source.page}-${sourceIndex}`}
                                  onClick={() => onSource(source)}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/50 px-2.5 py-1.5 text-[9px] font-semibold text-indigo-700 hover:bg-indigo-50"
                                >
                                  <FileText className="h-3 w-3" />
                                  {source.documentName} · p.{source.page}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="mt-4 flex items-center gap-1 border-t border-slate-100 pt-2">
                          <button
                            onClick={() => onCopy(message.content)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[9px] font-semibold text-slate-400 hover:bg-slate-50 hover:text-indigo-600"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Copy answer
                          </button>
                          <button
                            onClick={() =>
                              onSave(
                                messages
                                  .slice(0, index)
                                  .reverse()
                                  .find((item) => item.role === "user")
                                  ?.content ?? "Study answer",
                                message,
                                activeConversation?.id ?? "",
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[9px] font-semibold text-slate-400 hover:bg-slate-50 hover:text-indigo-600"
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                            Save answer
                          </button>
                          <span className="flex-1" />
                          <button
                            title="Helpful"
                            onClick={() => onFeedback(message.id, "up")}
                            className={`cursor-pointer rounded-lg p-1.5 ${
                              message.feedback === "up"
                                ? "bg-emerald-50 text-emerald-600"
                                : "text-slate-400 hover:bg-slate-50"
                            }`}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            title="Not helpful"
                            onClick={() => onFeedback(message.id, "down")}
                            className={`cursor-pointer rounded-lg p-1.5 ${
                              message.feedback === "down"
                                ? "bg-rose-50 text-rose-600"
                                : "text-slate-400 hover:bg-slate-50"
                            }`}
                          >
                            <ThumbsDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[10px] text-slate-500">
                <span className="typing-dot-1 h-2 w-2 rounded-full bg-indigo-500" />
                <span className="typing-dot-2 h-2 w-2 rounded-full bg-indigo-500" />
                <span className="typing-dot-3 h-2 w-2 rounded-full bg-indigo-500" />
                Preparing sample response…
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="border-t border-slate-100 bg-white p-4 sm:p-5">
            <div className="mb-2.5 flex flex-wrap gap-2">
              {suggestedQuestions.slice(0, 3).map((question) => (
                <button
                  key={question}
                  onClick={() =>
                    isAuthenticated
                      ? onSuggested(question)
                      : onRequireAuth()
                  }
                  className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1.5 text-[9px] font-medium text-slate-500 hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
                >
                  {question}
                </button>
              ))}
            </div>
            <form
              onSubmit={onSend}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-1.5 pl-3.5 focus-within:border-indigo-300 focus-within:bg-white"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => onInput(event.target.value)}
                onFocus={() => {
                  if (!isAuthenticated) onRequireAuth();
                }}
                readOnly={!isAuthenticated}
                placeholder={
                  isAuthenticated
                    ? "Ask a question about your study materials…"
                    : "Sign in to ask a study question"
                }
                className="min-w-0 flex-1 bg-transparent py-2 text-xs outline-none placeholder:text-slate-400"
              />
              <button
                disabled={sending}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
            <p className="mt-2 text-center text-[9px] text-slate-400">
              Sample answers are simulated for this frontend preview. No real AI
              or RAG connection is active.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
