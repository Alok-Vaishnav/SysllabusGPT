import Link from "next/link";
import {
  ArrowRight, Bookmark, BookOpenCheck, Check, FileText,
  GraduationCap, MessageSquareText, Search, ShieldCheck, Sparkles, Upload, Clock3, Link2,
  History, Settings2, UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const features = [
  { icon: Upload, title: "Bring your study files", text: "Keep syllabi, lecture notes, and past papers together in one tidy library." },
  { icon: MessageSquareText, title: "Ask about your material", text: "Explore clear sample explanations linked to pages in your course documents." },
  { icon: Bookmark, title: "Keep useful answers", text: "Save helpful explanations and return to the conversation when you need them." },
  { icon: Search, title: "Find a topic quickly", text: "Search document names and sample passages instead of digging through folders." },
  { icon: Link2, title: "See source references", text: "Review the sample document and page behind each explanation." },
  { icon: Clock3, title: "Return to study history", text: "Pick up earlier conversations and revisit useful study sessions." },
];

const steps = [
  { number: "01", title: "Add your materials", text: "Choose PDFs, DOCX notes, or a plain text syllabus." },
  { number: "02", title: "Organize your library", text: "Keep each course's files together and easy to find." },
  { number: "03", title: "Ask a focused question", text: "Ask about a course concept, a unit, or a past paper." },
  { number: "04", title: "Follow the sources", text: "Review the sample answer and open its cited document page." },
];

const demoNavigation: { icon: LucideIcon; label: string; active: boolean }[] = [
  { icon: MessageSquareText, label: "AI Chat", active: true },
  { icon: FileText, label: "My Documents", active: false },
  { icon: History, label: "Chat History", active: false },
  { icon: UserRound, label: "Profile", active: false },
  { icon: Settings2, label: "Settings", active: false },
];

function PreviewStat({ label, value, icon: Icon, color }: { label: string; value: string; icon: LucideIcon; color: string }) {
  const palette: Record<string, string> = { indigo: "bg-indigo-50 text-indigo-600", blue: "bg-blue-50 text-blue-600", violet: "bg-violet-50 text-violet-600" };
  return <div className="rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3"><span className="flex items-center justify-between"><span className={`flex h-7 w-7 items-center justify-center rounded-lg ${palette[color]}`}><Icon className="h-3.5 w-3.5" /></span><span className="font-display text-sm font-extrabold text-slate-900">{value}</span></span><span className="mt-2 block truncate text-[7px] font-semibold text-slate-500 sm:text-[8px]">{label}</span></div>;
}

export default function LandingPage() {
  return <div className="min-h-screen bg-[#fafaff] text-slate-900">
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="SyllabusGPT home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-600/20"><GraduationCap className="h-5 w-5" /></span>
          <span className="font-display text-lg font-extrabold tracking-tight">Syllabus<span className="text-indigo-600">GPT</span></span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          <a href="#home" className="text-xs font-semibold text-slate-500 transition hover:text-indigo-700">Home</a>
          <a href="#features" className="text-xs font-semibold text-slate-500 transition hover:text-indigo-700">Features</a>
          <a href="#how-it-works" className="text-xs font-semibold text-slate-500 transition hover:text-indigo-700">How it works</a>
          <a href="#workspace-preview" className="text-xs font-semibold text-slate-500 transition hover:text-indigo-700">Workspace preview</a>
          <a href="#about" className="text-xs font-semibold text-slate-500 transition hover:text-indigo-700">About</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden rounded-xl px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 sm:inline-flex">Sign in</Link>
          <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 sm:px-4">Open AI Chat <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </div>
    </header>

    <main>
      <section id="home" className="relative scroll-mt-24 overflow-hidden bg-dot-grid">
        <div aria-hidden="true" className="pointer-events-none absolute -top-48 left-[55%] h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-br from-violet-200/50 via-indigo-100/60 to-sky-100/60 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[1fr_.95fr] lg:gap-16 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/85 px-3 py-1.5 text-[10px] font-bold text-indigo-700 shadow-sm"><Sparkles className="h-3.5 w-3.5" /> A calmer way to study from your own materials</span>
            <h1 className="mt-6 font-display text-[42px] font-extrabold leading-[1.08] tracking-[-0.04em] text-slate-950 sm:text-5xl lg:text-[58px]">Your Study Materials.<br /><span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 bg-clip-text text-transparent">One Intelligent Study Space.</span></h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">Bring your syllabus, notes and previous-year papers together. Explore your documents, understand difficult concepts and make studying easier with your personal AI study assistant.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700">Sign in to try it <ArrowRight className="h-4 w-4" /></Link>
              <a href="#features" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-700">Explore features</a>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[10px] font-semibold text-slate-500"><span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-500" />Browse before signing in</span><span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-500" />PDF · DOCX · TXT</span><span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-500" />Sources you can inspect</span></div>
          </div>

          <div id="preview" className="relative mx-auto w-full max-w-[560px] scroll-mt-28">
            <div aria-hidden="true" className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-indigo-300/25 to-sky-200/30 blur-2xl" />
            <div className="relative rounded-[26px] border border-slate-200/90 bg-white p-4 shadow-[0_24px_80px_-30px_rgba(65,73,150,.25)] sm:p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><BookOpenCheck className="h-4.5 w-4.5" /></span><div><p className="text-xs font-bold text-slate-800">Your study workspace</p><p className="mt-0.5 text-[10px] text-slate-400">Documents and questions together</p></div></div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-700">SAMPLE PREVIEW</span></div>
              <div className="mt-4 grid gap-3 sm:grid-cols-[.82fr_1.18fr]">
                <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/45 p-3.5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm"><Upload className="h-4 w-4" /></span><p className="mt-3 text-[11px] font-bold text-slate-800">Study library</p><p className="mt-1 text-[9px] leading-4 text-slate-500">Drop your notes and syllabus here.</p><div className="mt-3 space-y-2">{[["Computer Networks.pdf", "PDF"], ["DBMS Notes.pdf", "PDF"], ["Semester Syllabus.txt", "TXT"]].map(([name, type]) => <div key={name} className="flex min-w-0 items-center gap-2 rounded-lg border border-white bg-white/90 px-2 py-2"><FileText className="h-3.5 w-3.5 shrink-0 text-indigo-500" /><span className="min-w-0 flex-1 truncate text-[8px] font-semibold text-slate-600">{name}</span><span className="text-[7px] font-bold text-slate-400">{type}</span></div>)}</div></div>
                <div className="flex min-h-[250px] flex-col rounded-2xl border border-slate-200 bg-[#fcfcff] p-3.5"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white"><Sparkles className="h-3.5 w-3.5" /></span><div><p className="text-[10px] font-bold text-slate-800">Ask about your files</p><p className="text-[8px] text-slate-400">Sample study chat</p></div></div><div className="mt-4 self-end rounded-xl rounded-tr-sm bg-indigo-600 px-3 py-2 text-[9px] font-medium text-white">Explain normalization in simple terms.</div><div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-[9px] leading-5 text-slate-600 shadow-sm"><p><span className="font-bold text-slate-800">Normalization</span> organizes database tables to reduce repeated data and prevent update problems.</p><div className="mt-2 flex flex-wrap gap-1.5"><span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-1.5 py-1 text-[7px] font-semibold text-indigo-700"><FileText className="h-2.5 w-2.5" />DBMS Notes · p.21</span><span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-1.5 py-1 text-[7px] font-semibold text-blue-700"><FileText className="h-2.5 w-2.5" />Past Paper · p.7</span></div></div><div className="mt-auto flex items-center gap-2 pt-3"><div className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[8px] text-slate-400">Ask another question…</div><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white"><ArrowRight className="h-3.5 w-3.5" /></span></div></div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-100 bg-white px-3 py-2.5"><span className="flex items-center gap-2 text-[9px] font-semibold text-slate-600"><ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />Every preview citation opens its source</span><span className="text-[8px] font-bold text-slate-400">DEMO DATA</span></div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-24 border-y border-slate-200/70 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-bold tracking-[.18em] text-indigo-600 uppercase">A little more focus, a lot less file hunting</p><h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Everything you need to study from your files</h2><p className="mt-3 text-sm leading-6 text-slate-500">Move naturally from your course material to a question, a useful answer, and the source behind it.</p></div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map(({ icon: Icon, title, text }, index) => <article key={title} className="rounded-2xl border border-slate-200/80 bg-[#fdfdff] p-5 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-950/5"><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${index % 2 ? "bg-sky-50 text-sky-600" : "bg-indigo-50 text-indigo-600"}`}><Icon className="h-5 w-5" /></span><h3 className="mt-4 font-display text-sm font-bold text-slate-800">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{text}</p></article>)}</div>
        </div>
      </section>

      <section id="workspace-preview" className="scroll-mt-24 bg-gradient-to-b from-indigo-50/50 to-[#fafaff] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[10px] font-bold tracking-[.18em] text-indigo-600 uppercase">Workspace Preview – Demo Data</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">A study space built around your documents</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">Preview how your files, questions, and study history come together. This is sample data; your personal workspace opens after sign-in.</p>
          </div>

          <div className="mx-auto mt-9 max-w-6xl overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_-32px_rgba(50,55,120,.28)]">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-5"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-300" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-300" /><span className="ml-3 text-[9px] font-semibold text-slate-400">SyllabusGPT · study workspace</span></div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[8px] font-bold tracking-wide text-amber-700">DEMO DATA</span></div>
            <div className="flex min-h-[520px]">
              <aside className="hidden w-[176px] shrink-0 border-r border-slate-100 bg-white p-3 md:block"><div className="mb-5 flex items-center gap-2 px-1"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white"><GraduationCap className="h-4 w-4" /></span><span className="font-display text-[10px] font-extrabold">Syllabus<span className="text-indigo-600">GPT</span></span></div><p className="px-2 pb-2 text-[7px] font-bold tracking-[.16em] text-slate-400">STUDY SPACE</p><div className="space-y-1">{demoNavigation.map(({ icon: Icon, label, active }) => <div key={label} className={`flex items-center gap-2 rounded-lg px-2 py-2 text-[8px] font-semibold ${active ? "bg-indigo-50 text-indigo-700" : "text-slate-500"}`}><Icon className="h-3.5 w-3.5" />{label}</div>)}</div><div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-2.5"><Sparkles className="h-3.5 w-3.5 text-indigo-600" /><p className="mt-2 text-[8px] font-bold text-slate-700">Study smarter</p><p className="mt-1 text-[7px] leading-4 text-slate-500">Files and study sessions, together.</p></div></aside>
              <div className="min-w-0 flex-1 bg-[#f8f9fd] p-3 sm:p-5 lg:p-6"><div className="mb-4 flex items-center justify-between"><div><p className="text-[8px] font-bold tracking-[.15em] text-indigo-600 uppercase">YOUR STUDY SPACE</p><h3 className="mt-1 font-display text-base font-extrabold text-slate-900 sm:text-xl">Your Personal Study Space</h3><p className="mt-1 text-[8px] text-slate-500 sm:text-[10px]">Everything you need to understand and explore your study materials.</p></div><span className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-[8px] font-semibold text-slate-500 sm:inline-flex">Demo student</span></div>
                <div className="grid grid-cols-3 gap-2 sm:gap-3"><PreviewStat label="Study documents" value="6" icon={FileText} color="indigo" /><PreviewStat label="Questions asked" value="12" icon={MessageSquareText} color="blue" /><PreviewStat label="Saved answers" value="3" icon={Bookmark} color="violet" /></div>
                <div className="mt-3 grid gap-3 lg:grid-cols-[.92fr_1.08fr]">
                  <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4"><div className="mb-3 flex items-center justify-between"><div><p className="text-[9px] font-bold text-slate-800 sm:text-[10px]">Your documents</p><p className="mt-1 text-[7px] text-slate-400">Files and processing status</p></div><span className="rounded-lg bg-indigo-50 px-2 py-1 text-[7px] font-bold text-indigo-700">+ Add files</span></div><div className="space-y-1.5">{[["Computer Networks.pdf", "48 pages", "Processed"], ["DBMS Notes.pdf", "36 pages", "Processed"], ["Operating Systems.docx", "29 pages", "Processed"], ["Semester Syllabus.txt", "6 pages", "Processing"]].map(([name, pages, state]) => <div key={name} className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-100 px-2 py-2"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600"><FileText className="h-3.5 w-3.5" /></span><span className="min-w-0 flex-1"><span className="block truncate text-[7px] font-bold text-slate-700 sm:text-[8px]">{name}</span><span className="mt-0.5 block text-[7px] text-slate-400">{pages}</span></span><span className={`rounded-full px-1.5 py-1 text-[6px] font-bold ${state === "Processed" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{state}</span></div>)}</div></div>
                  <div className="flex min-h-[255px] flex-col rounded-xl border border-slate-200 bg-white"><div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-blue-600 text-white"><Sparkles className="h-3.5 w-3.5" /></span><div><p className="text-[8px] font-bold text-slate-800">Study chat</p><p className="text-[7px] text-slate-400">Sample answer with source references</p></div></div><div className="flex-1 space-y-2.5 p-3"><div className="ml-auto max-w-[88%] rounded-xl rounded-tr-sm bg-indigo-600 px-2.5 py-2 text-[7px] leading-4 text-white">Explain normalization in simple terms.</div><div className="max-w-[95%] rounded-xl border border-slate-100 bg-[#fcfcff] p-2.5 text-[7px] leading-4 text-slate-600 sm:text-[8px]"><p><strong className="text-slate-800">Normalization</strong> organizes database tables to reduce repeated data and update problems. Each step aims to store facts in a clear, consistent place.</p><div className="mt-2 flex flex-wrap gap-1"><span className="rounded bg-indigo-50 px-1.5 py-1 font-semibold text-indigo-700">DBMS Notes · p.21</span><span className="rounded bg-blue-50 px-1.5 py-1 font-semibold text-blue-700">Past Paper · p.7</span></div></div><div className="ml-auto max-w-[88%] rounded-xl rounded-tr-sm bg-indigo-600 px-2.5 py-2 text-[7px] text-white">Which normalization form removes transitive dependencies?</div><div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[7px] text-slate-400"><span className="flex-1">Ask about your study files…</span><span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-white"><ArrowRight className="h-3 w-3" /></span></div></div><div className="border-t border-slate-100 px-3 py-2 text-center text-[7px] text-slate-400">Answers and citations shown here are sample content.</div></div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 text-center sm:flex-row"><p className="text-xs text-slate-500">Like this workspace? Sign in to open your personal AI Chat.</p><Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-[10px] font-bold text-white hover:bg-indigo-700">Sign in to try it <ArrowRight className="h-3.5 w-3.5" /></Link></div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 py-16 sm:py-20"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold tracking-[.18em] text-indigo-600 uppercase">A simple study loop</p><h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900">From file to understanding</h2></div><Link href="/login" className="inline-flex w-fit items-center gap-2 text-xs font-bold text-indigo-600 hover:text-indigo-800">Explore the workspace <ArrowRight className="h-3.5 w-3.5" /></Link></div><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{steps.map((step, index) => <div key={step.number} className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="font-display text-xs font-extrabold tracking-widest text-indigo-500">{step.number}</span><h3 className="mt-3 font-display text-sm font-bold text-slate-800">{step.title}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{step.text}</p>{index < steps.length - 1 && <ArrowRight className="absolute right-5 top-6 hidden h-4 w-4 text-slate-300 md:block" />}</div>)}</div></div></section>

      <section id="about" className="scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-[28px] bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 p-7 text-white shadow-xl shadow-indigo-950/10 sm:flex-row sm:items-center sm:p-10"><div><p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[9px] font-bold"><Sparkles className="h-3 w-3" /> READY WHEN YOU ARE</p><h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Make Your Study Materials Work Smarter.</h2><p className="mt-2 max-w-xl text-xs leading-5 text-indigo-100">Explore the sample workspace, then sign in to open your personal study space.</p></div><Link href="/login" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-indigo-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-50">Start Your Study Journey <ArrowRight className="h-4 w-4" /></Link></div></section>
    </main>
    <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"><span className="font-display font-bold text-slate-700">Syllabus<span className="text-indigo-600">GPT</span> · A focused space for curious students</span><nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer"><a href="#about" className="hover:text-indigo-700">About</a><a href="#features" className="hover:text-indigo-700">Features</a><a href="mailto:hello@syllabusgpt.example" className="hover:text-indigo-700">Contact</a><a href="#privacy" className="hover:text-indigo-700">Privacy Policy</a><a href="#terms" className="hover:text-indigo-700">Terms of Service</a></nav><span className="text-[10px]">Preview responses and document references are simulated.</span></div></footer>
  </div>;
}
