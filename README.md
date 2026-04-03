# ParaLAI — Legal AI for Indian Law Firms

ParaLAI is an AI-powered legal document platform built for Indian law firms. It helps lawyers review, generate, and edit legal documents using Claude AI, with all analysis grounded in Indian law (Indian Contract Act 1872, Arbitration and Conciliation Act 1996).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 14 (App Router) with TypeScript |
| **Styling** | Tailwind CSS 3 |
| **AI** | Anthropic Claude API (claude-opus-4-5) |
| **Data Storage** | Local JSON files (no database) |
| **PDF Extraction** | pdf-parse v2 |
| **DOCX Extraction** | mammoth.js |
| **PDF Export** | pdfkit |
| **DOCX Export** | docx (officegen) |
| **Icons** | lucide-react |
| **IDs** | uuid |

## Architecture

```
paralai/
├── app/                    # Next.js App Router pages & API routes
│   ├── page.tsx            # Dashboard
│   ├── review/             # Module 1: Document Review
│   │   ├── page.tsx        # Upload & document list
│   │   └── [id]/page.tsx   # Analysis, risk summary, chat, editor
│   ├── templates/          # Module 2: Template Library
│   │   ├── page.tsx        # Template list with upload, search, filter
│   │   └── [id]/page.tsx   # Template detail & variable view
│   ├── generate/           # Module 3: Document Generation
│   │   ├── page.tsx        # Path A (template) / Path B (description)
│   │   └── [id]/page.tsx   # Generated doc with editor & assumptions panel
│   └── api/                # Backend API routes
│       ├── extract/        # Upload & AI extraction
│       ├── analyse/        # AI risk analysis
│       ├── chat/           # Document Q&A chat
│       ├── generate/       # Document generation (Path A & B)
│       ├── edit/           # AI inline editing
│       ├── export/         # DOCX & PDF export
│       ├── rename/         # Document rename
│       ├── documents/      # List all documents
│       ├── templates-list/ # List all templates
│       └── templates-upload/ # Upload templates
├── components/             # Shared UI components
│   ├── navigation.tsx      # Top nav bar
│   ├── upload-zone.tsx     # Drag & drop file upload
│   ├── extraction-panel.tsx # Extracted metadata display
│   ├── risk-summary.tsx    # Risk level & flags display
│   ├── chat-panel.tsx      # Document chat interface
│   ├── inline-editor.tsx   # Rich text contentEditable editor
│   ├── compare-view.tsx    # Side-by-side diff view
│   ├── assumptions-panel.tsx # Assumptions & required info sidebar
│   ├── document-card.tsx   # Document list card
│   └── template-card.tsx   # Template list card
├── lib/                    # Shared utilities
│   ├── types.ts            # TypeScript interfaces & constants
│   ├── prompts.ts          # All Claude system prompts
│   ├── anthropic.ts        # Claude API client
│   ├── storage.ts          # JSON file read/write operations
│   ├── extract-text.ts     # PDF & DOCX text extraction
│   ├── parse-json.ts       # Safe JSON parsing from AI responses
│   └── parse-assumptions.ts # Extract [ASSUMED] & [REQUIRED] markers
├── data/                   # Local JSON data store
│   ├── documents.json
│   ├── templates.json
│   └── conversations.json
└── uploads/                # Uploaded file storage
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

## Getting Started

### Prerequisites
- Node.js 18+
- Anthropic API key

### Setup

```bash
# Clone the repo
git clone https://github.com/yash735/paralai.git
cd paralai

# Switch to development branch
git checkout development

# Install dependencies (auto-creates /data and /uploads directories)
npm install

# Create environment file
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the app opens directly to the dashboard as Advocate Sharma (Sharma and Associates). No login required.

### Build for Production

```bash
npm run build
npm start
```

## Default User

Authentication is skipped for now. The app uses a hardcoded default user:

```
Name: Advocate Sharma
Firm: Sharma and Associates
```

## Key Design Decisions

1. **Full document context** — entire document text sent to Claude in every API call (no chunking, no RAG). Claude's 200k context window handles all legal documents.
2. **Two text fields** — `originalText` (never changes) and `currentText` (updates with every edit). Compare view always diffs these two.
3. **India jurisdiction only** — all prompts default to Indian law, Indian Contract Act 1872, Arbitration and Conciliation Act 1996.
4. **No database** — everything stored in local JSON files in `/data`.
5. **No re-uploads** — once text is extracted it stays in memory for the entire session.

## License

Private — All rights reserved.
