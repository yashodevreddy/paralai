# ParaLAI — Legal AI for Indian Law Firms

ParaLAI is an AI-powered legal document platform built for Indian law firms. It helps lawyers review, generate, and edit legal documents using Claude AI, with all analysis grounded in Indian law (Indian Contract Act 1872, Arbitration and Conciliation Act 1996).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 14 (App Router) with TypeScript |
| **Styling** | Tailwind CSS 3 with light/dark mode (`next-themes`) |
| **AI** | Anthropic Claude API (Opus 4.5 for drafting/analysis, Sonnet 4.5 for chat) |
| **Auth & Data** | Supabase (SSR auth + Postgres + RLS) |
| **Transactional Email** | Resend (password reset, account-deletion confirmation) |
| **Bot Protection** | Cloudflare Turnstile (verified server-side by Supabase) |
| **Error Tracking** | Sentry (`@sentry/nextjs`) |
| **Structured Logging** | Pino |
| **Hosting** | Vercel (region pinned to Mumbai `bom1` via `vercel.json`) |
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
│   ├── robots.ts, sitemap.ts    # SEO metadata routes
│   ├── icon.tsx, apple-icon.tsx # Favicons
│   ├── opengraph-image.tsx, twitter-image.tsx  # Social share cards
│   ├── (auth)/                  # Public auth routes
│   │   ├── login/               # Login + Turnstile widget
│   │   ├── signup/              # Signup + Turnstile widget
│   │   ├── forgot-password/     # Request password reset (Resend email)
│   │   ├── reset-password/      # Complete password reset
│   │   └── callback/            # Supabase OAuth + magic-link callback
│   ├── (app)/                   # Authenticated app shell (each route has layout.tsx + loading.tsx)
│   │   ├── dashboard/
│   │   ├── review/              # Module 1: Document Review
│   │   ├── templates/           # Module 2: Template Library
│   │   ├── generate/            # Module 3: Document Generation
│   │   └── settings/            # Profile, theme, delete account
│   ├── (public)/                # Unauthenticated public pages
│   │   ├── terms/               # Terms of Service
│   │   └── privacy/             # Privacy Policy (DPDP Act 2023)
│   └── api/                     # Backend API routes (all auth-gated)
│       ├── extract/             # Upload & AI extraction
│       ├── analyse/             # AI risk analysis
│       ├── chat/                # Document Q&A chat
│       ├── generate/            # Document generation (Path A & B)
│       ├── generate/chat/       # Guided generation chat (Path B)
│       ├── edit/                # AI inline editing
│       ├── export/              # DOCX & PDF export
│       ├── rename/              # Document rename
│       ├── documents/           # List + delete documents
│       ├── templates-list/, templates-upload/, templates-delete/, templates-save/
│       ├── account/delete/      # Delete account (CASCADE + goodbye email)
│       ├── account/update/      # Update display name
│       └── health/              # Health check (pings Supabase)
├── components/                  # Shared UI components
│   ├── navigation.tsx           # Sidebar nav with theme toggle
│   ├── theme-provider.tsx, theme-toggle.tsx
│   ├── auth-provider.tsx        # Supabase auth context
│   ├── upload-zone.tsx, extraction-panel.tsx, risk-summary.tsx
│   ├── chat-panel.tsx, inline-editor.tsx, compare-view.tsx
│   ├── document-card.tsx, template-card.tsx, empty-state.tsx
│   ├── rename-modal.tsx, template-quick-use-modal.tsx
│   ├── built-in-template-card.tsx, built-in-quick-use-modal.tsx, save-template-modal.tsx
│   └── delete-account-modal.tsx
├── lib/
│   ├── types.ts                 # TypeScript interfaces & constants
│   ├── prompts.ts               # All Claude system prompts
│   ├── anthropic.ts             # Claude API client (two-tier: Opus + Sonnet)
│   ├── usage.ts                 # Per-user daily token budget (atomic via usage_increment RPC)
│   ├── storage.ts               # Supabase data access (user-scoped)
│   ├── auth.ts                  # requireAuth helper + Sentry user tagging
│   ├── rate-limit.ts            # Distributed rate limiter (Postgres-backed)
│   ├── validation.ts            # Zod schemas + file validation
│   ├── email.ts                 # Resend wrapper (no-ops when RESEND_API_KEY unset)
│   ├── logger.ts                # Pino structured logger
│   ├── markdown.ts              # Markdown rendering + stripping
│   ├── built-in-templates.ts    # Bundled starter templates
│   ├── statutes/                # Indian Contract Act 1872, Arbitration Act 1996 references
│   ├── supabase/                # SSR + browser Supabase clients
│   └── extract-text.ts          # PDF & DOCX text extraction
├── middleware.ts                # Supabase session refresh + CSP/HSTS/Turnstile headers
├── instrumentation.ts           # Sentry server/edge init
├── sentry.*.config.ts           # Sentry client/server/edge configs (env-gated)
├── vercel.json                  # Mumbai region + per-route timeouts
├── docs/
│   ├── RUNBOOK.md               # Incident response, backups, key rotation
│   └── SETUP_CHECKLIST.md       # Manual launch checklist
├── .github/workflows/ci.yml     # CI: lint, typecheck, build on every PR
└── scripts/
    ├── setup-db.ts              # Provision Supabase tables for a fresh project
    ├── migrations/              # 001–005 (latest: atomic usage counter + RLS/search_path hardening)
    ├── run-feature-tests.ts     # Feature regression suite (templates, generation, sanitization)
    ├── run-e2e-tests.ts         # End-to-end functional test suite
    └── run-security-tests.ts    # Auth, isolation & rate-limit tests
```

## Modules

### Module 1 — Review Document
Upload a PDF or DOCX. The AI extracts metadata (parties, jurisdiction, governing law, dates, summary) and runs risk analysis with HIGH/MEDIUM/LOW flags citing specific clauses. Lawyers can chat with the document and get clause-referenced answers.

### Module 2 — Template Library
Upload DOCX/PDF templates. The system auto-detects `{{variable}}` placeholders. Templates are categorised (NDA, Employment Agreement, Shareholder Agreement, Service Agreement, Other) and versioned.

### Module 3 — Document Generation
- **Path A:** Select a template, fill in variables, AI drafts the document with a consistency check.
- **Path B:** Guided chat — describe what you need, the AI asks targeted follow-up questions until it has enough context, then generates the full document in one pass.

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
- Resend API key + verified sending domain (optional locally — emails no-op when unset)
- Cloudflare Turnstile site key (optional locally — captcha widget is skipped when unset)
- Sentry DSN (optional — env-gated; no init when unset)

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
# Fill in .env.local — see .env.example for the full list and inline comments.
# Required locally: ANTHROPIC_API_KEY, NEXT_PUBLIC_SUPABASE_URL,
#                   NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
# Optional locally: RESEND_API_KEY + EMAIL_FROM, NEXT_PUBLIC_TURNSTILE_SITE_KEY,
#                   SENTRY_DSN + NEXT_PUBLIC_SENTRY_DSN, DAILY_TOKEN_LIMIT_PER_USER,
#                   MAX_DOC_CHARS, NEXT_PUBLIC_SITE_URL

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
Supabase SSR auth. Every API route calls `requireAuth(request)` and every storage query is scoped to the authenticated user's ID. Auth state is refreshed in `middleware.ts`, which also sets security headers (CSP with `blob:` allowed for Turnstile workers, HSTS, X-Frame-Options, referrer-policy, permissions-policy).

### Bot Protection
Cloudflare Turnstile widget renders on signup, login, and password reset. The **site key** is public (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`); the **secret key** is pasted into Supabase Auth so verification happens server-side on every credentialed request.

### Password Hygiene
Supabase **Leaked Password Protection** is enabled (Pro tier) — signup and password changes are blocked when the chosen password appears in the HaveIBeenPwned breach corpus.

### Transactional Email
Resend sends password-reset links, account-deletion confirmations, and welcome emails. When `RESEND_API_KEY` is unset `lib/email.ts` no-ops gracefully so local dev and account deletion still work.

### Rate Limiting
Distributed rate limiter backed by a Postgres table (`rate_limit`) and an atomic `rate_limit_increment` SQL function. Fixed-window counter — one row per identifier per minute. Limits: 20 req/min for AI routes, 60 req/min for general routes. The table has RLS enabled with a deny-all policy for browser-facing roles (migration 005); only the service role writes to it. Fails open if Supabase is unreachable.

### AI Spend Protection
- **Two-tier model routing:** Opus 4.5 for high-stakes work (extraction, analysis, editing, generation). Sonnet 4.5 for chat/Q&A (~5x cheaper).
- **Per-user daily token budget:** 500k tokens/day tracked atomically via the `usage_increment` RPC (migration 004 — single-statement upsert avoids lost-update races under concurrent calls). Returns 429 when exceeded.
- **Document size guard:** Rejects documents over 400k characters before calling Claude.
- **Anthropic-side hard cap:** Configured in the Anthropic console as a backstop against per-user cap failures.

### Validation
Zod schemas in `lib/validation.ts` validate all inputs (UUIDs, file types, payload shapes). File uploads are limited to 10MB, PDF/DOCX only.

### Error Tracking & Logging
Sentry captures unhandled errors (client, server, edge) with user ID tagging via `requireAuth`. Init is env-gated — no-ops when `SENTRY_DSN` is unset so dev errors don't pollute prod issues. Error boundaries (`app/error.tsx`, `app/global-error.tsx`) catch React crashes. Structured server-side logs via Pino (`lib/logger.ts`).

### Hardened Postgres Functions
All custom SQL functions (`usage_increment`, `rate_limit_increment`, `handle_new_user`) have `search_path` pinned to `public` to prevent schema-shadowing attacks via a hijacked role search path (migrations 004 + 005).

### CI
GitHub Actions runs lint, typecheck, and production build on every PR to `main`.

## Database Setup

For a fresh Supabase project:

```bash
npx tsx scripts/setup-db.ts
```

For existing projects, apply migrations from `scripts/migrations/` instead.

## Testing

Three scripted suites run against a live dev server (`npm run dev` on `localhost:3000`) — 40 tests total:

```bash
# Feature regressions (template generation, variable handling, XSS, size limits)
npx tsx scripts/run-feature-tests.ts

# Functional end-to-end (signup → upload → analyse → chat → edit → export → delete account)
npx tsx scripts/run-e2e-tests.ts

# Security (UUID validation, cross-user isolation, rate limiting, account-delete confirmation)
npx tsx scripts/run-security-tests.ts
```

All three create throwaway users via the Supabase admin API and clean up after themselves. Override the target with `TEST_BASE_URL=https://paralai.in` to run the security suite against production.

**Note:** if Turnstile is enabled in Supabase Auth, the test users can't sign in via the public auth flow (CAPTCHA required). Either temporarily disable Supabase bot protection for the test run or skip local testing and rely on the prod security suite after deploy.

## Key Design Decisions

1. **Full document context** — entire document text sent to Claude in every API call (no chunking, no RAG). Claude's 200k context window handles all legal documents.
2. **Two text fields** — `originalText` (never changes) and `currentText` (updates with every edit). Compare view always diffs these two.
3. **India jurisdiction only** — all prompts default to Indian law, Indian Contract Act 1872, Arbitration and Conciliation Act 1996.
4. **User-scoped storage** — every Supabase query filters by `user_id`; no shared global state.
5. **Files are transient** — uploads are processed in-memory (Buffer → pdf-parse/mammoth); no disk writes. Only extracted text is persisted.
6. **Fail-open rate limiter** — if Supabase is unreachable, requests pass through rather than blocking the app. Other code paths would already be broken.
7. **DPDP Act 2023 compliance** — privacy policy discloses Anthropic as sub-processor, provides grievance officer contact, documents data retention and deletion flows.

## Operations

- **`docs/RUNBOOK.md`** — incident response, backup/restore procedure, key rotation steps, monitoring setup. Read end-to-end before touching production.
- **`docs/SETUP_CHECKLIST.md`** — manual dashboard/console work required before inviting paying firms (Resend, Turnstile, Google OAuth, Supabase URL config, domain/DNS, Sentry, Anthropic spend cap).

## License

Private — All rights reserved.
