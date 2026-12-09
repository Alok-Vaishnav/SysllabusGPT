# SyllabusGPT client

Next.js frontend for SyllabusGPT. Clerk handles authentication directly; the
workspace reads the signed-in user's name and email from Clerk. No separate API
server or MongoDB profile service is required.

## Setup

Create `.env.local` from `.env.example` and configure the Clerk keys for your
Clerk application. Keep `CLERK_SECRET_KEY` server-only.

```powershell
npm install
npm run dev
```

Document reading, AI answers, and RAG remain simulated in this phase.
