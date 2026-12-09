import { BookMarked, FileCheck2, SearchCheck } from "lucide-react";

const features = [
  {
    icon: BookMarked,
    title: "Syllabus-Grounded Answers",
    description:
      "Responses stay aligned with your exact university syllabus units instead of generic internet summaries.",
    accent: "bg-indigo-50 text-indigo-600 border-indigo-100",
  },
  {
    icon: FileCheck2,
    title: "Exact Page Citations",
    description:
      "Every explanation lists the source document and page number so you can verify definitions before exams.",
    accent: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    icon: SearchCheck,
    title: "Past-Paper Pattern Finder",
    description:
      "Quickly surface recurring questions, mark distributions, and high-yield topics from previous-year papers.",
    accent: "bg-violet-50 text-violet-600 border-violet-100",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="about"
      className="border-y border-slate-200/70 bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
            Why SyllabusGPT
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Built for Focused Exam Preparation
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Bring your course syllabus, lecture slides, and past papers into one
            clean study space designed for fast revision.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:shadow-lg hover:shadow-indigo-500/5"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${item.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-xs font-bold tracking-widest text-slate-300 transition-colors group-hover:text-indigo-300">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
