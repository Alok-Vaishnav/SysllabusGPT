export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-12 text-white">
      <section className="w-full max-w-2xl rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl sm:p-12">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
          Next.js starter
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Build something great.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
          Your TypeScript page is ready. Customize this screen and use Tailwind
          CSS utility classes to shape the design.
        </p>
        <a
          className="mt-8 inline-flex rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
          href="https://nextjs.org/docs"
          target="_blank"
          rel="noreferrer"
        >
          Explore Next.js
        </a>
      </section>
    </main>
  );
}
