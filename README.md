# ParaLAI — Legal AI for Indian Law Firms

ParaLAI is an AI-powered legal document platform built for Indian law firms. It helps lawyers review, generate, and edit legal documents using Claude AI, with all analysis grounded in Indian law (Indian Contract Act 1872, Arbitration and Conciliation Act 1996).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 14 (App Router) with TypeScript |
| **Styling** | Tailwind CSS 3 with light/dark mode (`next-themes`) |
| **AI** | Anthropic Claude API (Opus 4.5 for drafting/analysis, Sonnet 4.5 for chat) |
| **Auth & Data** | Supabase (SSR auth + Postgres + RLS) |
| **Error Tracking** | Sentry |
| **CI** | GitHub Actions |
| **Validation** | Zod |
| **PDF Extraction** | pdf-parse v2 |
| **DOCX Extraction** | mammoth.js |
| **PDF Export** | pdfkit |
| **DOCX Export** | docx (officegen) |
| **Icons** | lucide-react |
| **IDs** | uuid |

## Architecture

```
paralai/
├── app/
│   ├── page.tsx                 # Marketing landing page
│   ├── layout.tsx               # Root layout + ThemeProvider (light/dark)
│   ├── (auth)/                  # Public auth routes
│   │   ├── login/
│   │   ├── signup/
│   │   └── callback/            # Supabase OAuth callback
│   ├── (app)/                   # Authenticated app shell
│   │   ├── layout.tsx           # Sidebar + AuthProvider
│   │   ├── dashboard/
│   │   ├── review/              # Module 1: Document Review
│   │   ├── templates/           # Module 2: Template Library
│   │   └── generate/            # Module 3: Document Generation
│   ├── (public)/                # Unauthenticated public pages
│   │   ├── terms/               # Terms of Service
│   │   └── privacy/             # Privacy Policy (DPDP Act 2023)
│   └── api/                     # Backend API routes (all auth-gated)
│       ├── extract/             # Upload & AI extraction
│       ├── analyse/             # AI risk analysis
│       ├── chat/                # Document Q&A chat
│       ├── generate/            # Document generation (Path A & B)
│       ├── generate/chat/       # Guided generation chat
│       ├── edit/                # AI inline editing
│       ├── export/              # DOCX & PDF export
│       ├── rename/              # Document rename
│       ├── documents/           # List documents
│       ├── documents/delete/    # Delete document
│       ├── templates-list/      # List templates
│       ├── templates-upload/    # Upload templates
│       ├── templates-delete/    # Delete template
│       ├── account/delete/      # Delete account (CASCADE wipes user data)
│       └── health/              # Health check (pings Supabase)
├── components/                  # Shared UI components
│   ├── navigation.tsx           # Sidebar nav with theme toggle
│   ├── theme-provider.tsx       # next-themes wrapper
│   ├── theme-toggle.tsx         # Sun/moon switcher button
│   ├── auth-provider.tsx        # Supabase auth context
│   ├── upload-zone.tsx, extraction-panel.tsx, risk-summary.tsx,
│   ├── chat-panel.tsx, inline-editor.tsx, compare-view.tsx,
│   ├── document-card.tsx, template-card.tsx, empty-state.tsx,
│   ├── rename-modal.tsx, template-quick-use-modal.tsx
├── lib/
│   ├── types.ts                 # TypeScript interfaces & constants
│   ├── prompts.ts               # All Claude system prompts
│   ├── anthropic.ts             # Claude API client (two-tier: Opus + Sonnet)
│   ├── usage.ts                 # Per-user daily token budget + doc size guard
│   ├── storage.ts               # Supabase data access (user-scoped)
│   ├── auth.ts                  # requireAuth helper + Sentry user tagging
│   ├── rate-limit.ts            # Distributed rate limiter (Postgres-backed)
│   ├── validation.ts            # Zod schemas + file validation
│   ├── supabase/                # SSR + browser Supabase clients
│   ├── extract-text.ts          # PDF & DOCX text extraction
│   └── markdown-render.ts       # Markdown rendering helpers
├── middleware.ts                # Supabase session refresh + security headers
├── instrumentation.ts          # Sentry server/edge init
├── sentry.*.config.ts          # Sentry client/server/edge configs
├── .github/workflows/ci.yml   # CI: lint, typecheck, build on every PR
└── scripts/
    ├── setup-db.ts              # Provision Supabase tables for a fresh project
    ├── migrations/              # SQL migrations for existing projects
    ├── run-e2e-tests.ts         # End-to-end functional test suite
    └── run-security-tests.ts    # Auth, isolation & rate-limit tests
```

## Modules

### Module 1 — Review Document
Upload a PDF or DOCX. The AI extracts metadata (parties, jurisdiction, governing law, dates, summary) and runs risk analysis with HIGH/MEDIUM/LOW flags citing specific clauses. Lawyers can chat with the document and get clause-referenced answers.

### Module 2 — Template Library
Upload DOCX/PDF templates. The system auto-detects `{{variable}}` placeholders. Templates are categorised (NDA, Employment Agreement, Shareholder Agreement, Service Agreement, Other) and versioned.

### Module 3 — Document Generation
- **Path A:** Select a template, fill in variables, AI runs consistency check
- **Path B:** Describe what you need in plain English, AI drafts the full document with `[ASSUMED: ...]` and `[REQUIRED: ...]` markers

### Inline Editor (Shared)
A rich text editor that works like a word processor. Lawyers give AI edit instructions in plain English, review changes in a compare view, accept/reject, and manually fine-tune. Exports to DOCX and PDF with proper legal formatting.

### Bridges
- **Review → Generate:** "Generate Our Version" carries extracted context to Module 3
- **Generate → Review:** "Analyse This Document" sends generated text back for risk analysis

## Theming

Light and dark modes are supported via [`next-themes`](https://github.com/pacocoursey/next-themes). The theme defaults to the user's system preference and can be toggled from the sun/moon button in the sidebar (or top bar on mobile). Tailwind is configured with `darkMode: "class"`, and dark variants are applied across all pages, components, and the auth/landing surfaces.

## Getting Started

### Prerequisites
- Node.js 20+ (pinned via `.nvmrc`)
- Anthropic API key
- Supabase project (URL + anon key + service role key)
- Sentry DSN (optional — for error tracking)

### Setup

```bash
# Clone the repo
git clone https://github.com/yash735/paralai.git
cd paralai

# Switch to development branch
git checkout development

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
# Edit .env.local and add:
#   ANTHROPIC_API_KEY
#   NEXT_PUBLIC_SUPABASE_URL
#   NEXT_PUBLIC_SUPABASE_ANON_KEY
#   SUPABASE_SERVICE_ROLE_KEY
#   SENTRY_DSN (optional)

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), sign up or sign in, and you'll land on the dashboard.

### Build for Production

```bash
npm run build
npm start
```

## Security & Infrastructure

### Authentication & Authorization
Supabase SSR auth. Every API route calls `requireAuth(request)` and every storage query is scoped to the authenticated user's ID. Auth state is refreshed in `middleware.ts`, which also sets security headers (CSP, HSTS, X-Frame-Options, etc.).

### Rate Limiting
Distributed rate limiter backed by a Postgres table (`rate_limit`) and an atomic `rate_limit_increment` SQL function. Fixed-window counter — one row per identifier per minute. Limits: 20 req/min for AI routes, 60 req/min for general routes. Fails open if Supabase is unreachable.

### AI Spend Protection
- **Two-tier model routing:** Opus 4.5 for high-stakes work (extraction, analysis, editing, generation). Sonnet 4.5 for chat/Q&A (~5x cheaper).
- **Per-user daily token budget:** 500k tokens/day tracked in `usage_log` table. Returns 429 when exceeded.
- **Document size guard:** Rejects documents over 400k characters before calling Claude.

### Validation
Zod schemas in `lib/validation.ts` validate all inputs (UUIDs, file types, payload shapes). File uploads are limited to 10MB, PDF/DOCX only.

### Error Tracking
Sentry captures all unhandled errors (client, server, edge) with user ID tagging via `requireAuth`. Error boundaries (`app/error.tsx`, `app/global-error.tsx`) catch React crashes and forward to Sentry.

### CI
GitHub Actions runs lint, typecheck, and production build on every PR to `main`.

## Database Setup

For a fresh Supabase project:

```bash
npx tsx scripts/setup-db.ts
```

For existing projects, apply migrations from `scripts/migrations/` instead.

## Testing

Two scripted suites run against a live dev server (`npm run dev` on `localhost:3000`):

```bash
# Functional end-to-end (signup → upload → analyse → chat → edit → export → delete)
npx tsx scripts/run-e2e-tests.ts

# Security (UUID validation, cross-user isolation, rate limiting)
npx tsx scripts/run-security-tests.ts
```

Both create throwaway users via the Supabase admin API and clean up after themselves.

## Key Design Decisions

1. **Full document context** — entire document text sent to Claude in every API call (no chunking, no RAG). Claude's 200k context window handles all legal documents.
2. **Two text fields** — `originalText` (never changes) and `currentText` (updates with every edit). Compare view always diffs these two.
3. **India jurisdiction only** — all prompts default to Indian law, Indian Contract Act 1872, Arbitration and Conciliation Act 1996.
4. **User-scoped storage** — every Supabase query filters by `user_id`; no shared global state.
5. **Files are transient** — uploads are processed in-memory (Buffer → pdf-parse/mammoth); no disk writes. Only extracted text is persisted.
6. **Fail-open rate limiter** — if Supabase is unreachable, requests pass through rather than blocking the app. Other code paths would already be broken.
7. **DPDP Act 2023 compliance** — privacy policy discloses Anthropic as sub-processor, provides grievance officer contact, documents data retention and deletion flows.

## License

Private — All rights reserved.
