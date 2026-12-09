"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { GraduationCap, LogOut, Menu, Sparkles, X } from "lucide-react";
import DatabaseStatus from "@/components/shared/DatabaseStatus";

interface NavbarProps {
  onStartStudying: () => void;
  onSignOut: () => void;
  isAuthenticated: boolean;
}

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "My Documents", href: "#documents" },
  { label: "About", href: "#about" },
];

export default function Navbar({ onStartStudying, onSignOut, isAuthenticated }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (
    e: MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleStartClick = () => {
    setMobileOpen(false);
    onStartStudying();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, "#home")}
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-white shadow-sm shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            Syllabus
            <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              GPT
            </span>
          </span>
        </a>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary Navigation">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <DatabaseStatus />
          {isAuthenticated ? (
            <button type="button" onClick={onSignOut} className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          ) : (
            <Link href="/login" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:text-indigo-700">Sign in</Link>
          )}
          <button
            type="button"
            onClick={handleStartClick}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-indigo-500 hover:to-blue-500 hover:shadow-md hover:shadow-indigo-500/30 active:translate-y-0"
          >
            <Sparkles className="h-4 w-4" />
            Start Studying
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-50 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-200/80 bg-white px-4 py-4 shadow-lg md:hidden">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-indigo-600"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2">
              {isAuthenticated ? (
                <button type="button" onClick={() => { setMobileOpen(false); onSignOut(); }} className="mb-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              ) : (
                <Link href="/login" onClick={() => setMobileOpen(false)} className="mb-2 flex w-full items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">Sign in</Link>
              )}
              <button
                type="button"
                onClick={handleStartClick}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
              >
                <Sparkles className="h-4 w-4" />
                Start Studying
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
