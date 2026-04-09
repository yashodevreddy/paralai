# ParaLAI — Legal AI for Indian Law Firms

ParaLAI is an AI-powered legal document platform built for Indian law firms. It helps lawyers review, generate, and edit legal documents using Claude AI, with all analysis grounded in Indian law (Indian Contract Act 1872, Arbitration and Conciliation Act 1996).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 14 (App Router) with TypeScript |
| **Styling** | Tailwind CSS 3 with light/dark mode (`next-themes`) |
| **AI** | Anthropic Claude API (claude-opus-4-5) |
| **Auth & Data** | Supabase (SSR auth + Postgres) |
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
│       └── account/delete/      # Delete account (CASCADE wipes user data)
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
│   ├── anthropic.ts             # Claude API client
│   ├── storage.ts               # Supabase data access (user-scoped)
│   ├── auth.ts                  # requireAuth helper for API routes
│   ├── rate-limit.ts            # In-memory rate limiter
│   ├── validation.ts            # Zod schemas + file validation
│   ├── supabase/                # SSR + browser Supabase clients
│   ├── extract-text.ts          # PDF & DOCX text extraction
│   └── markdown-render.ts       # Markdown rendering helpers
├── middleware.ts                # Supabase session refresh + security headers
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
- Node.js 18+
- Anthropic API key
- Supabase project (URL + anon key + service role key)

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

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), sign up or sign in, and you'll land on the dashboard.

### Build for Production

```bash
npm run build
npm start
```

## Authentication & Authorization

ParaLAI uses Supabase SSR auth. Every API route calls `requireAuth(request)` and every storage query is scoped to the authenticated user's ID, so users can only see and mutate their own documents, templates, and conversations. Auth state is refreshed in `middleware.ts`, which also sets security headers (CSP, HSTS, X-Frame-Options, etc.).

Inputs are validated with Zod schemas in `lib/validation.ts` (UUIDs, file types, payload shapes), and a per-user/per-route in-memory rate limiter in `lib/rate-limit.ts` returns `429` when limits are exceeded.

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
5. **Files are transient** — uploads are deleted from disk immediately after text extraction; only the extracted text is persisted.

## License

Private — All rights reserved.
