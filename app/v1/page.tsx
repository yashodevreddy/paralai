import Link from "next/link";
import { Scale, FileSearch, Library, FilePlus, CheckCircle, ArrowRight, Shield, Download } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen dark:bg-zinc-950" style={{ backgroundImage: "none" }}>
      {/* Nav */}
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50 dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <Scale className="h-7 w-7 text-accent" />
            <span className="text-xl font-bold text-navy dark:text-zinc-100">ParaLAI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-stone-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="btn-press rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-amber-600 shadow-sm"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-stone-50 px-6 py-24 text-center dark:from-zinc-950 dark:to-zinc-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(217,119,6,0.04),transparent_50%),radial-gradient(circle_at_70%_80%,rgba(13,148,136,0.04),transparent_50%)]" />
        <div className="relative mx-auto max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent-light/50 px-4 py-1.5 text-sm font-medium text-accent dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
            <Scale className="h-3.5 w-3.5" />
            Built for Indian Law
          </div>
          <h1 className="text-4xl font-bold leading-tight text-navy sm:text-5xl lg:text-6xl dark:text-zinc-100">
            Draft Legal Documents in{" "}
            <span className="text-accent dark:text-amber-400">Minutes</span>, Not Hours
          </h1>
          <p className="mt-5 text-lg text-slate-600 leading-relaxed dark:text-zinc-300">
            AI-powered drafting grounded in Indian law. Review contracts, generate documents, and manage templates — all in one platform built for Indian lawyers.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link
              href="/signup"
              className="btn-press inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-base font-semibold text-white shadow-md transition-all hover:bg-amber-600 hover:shadow-lg"
            >
              Start Free Trial
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="btn-press rounded-lg border border-stone-300 px-6 py-3 text-base font-medium text-slate-700 transition-all hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              See How It Works
            </a>
          </div>
          <p className="mt-4 text-sm text-slate-400 dark:text-zinc-500">No credit card required</p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-3 text-center text-2xl font-bold text-navy sm:text-3xl dark:text-zinc-100">Everything You Need</h2>
          <p className="mb-12 text-center text-slate-500 dark:text-zinc-400">Three powerful modules to handle your legal drafting workflow</p>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="h-1 bg-blue-500" />
              <div className="p-8">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                  <FileSearch className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-navy dark:text-zinc-100">AI Risk Analysis</h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                  Upload any contract or legal document. Get instant risk flags, clause-by-clause analysis, and actionable recommendations — all grounded in Indian law.
                </p>
              </div>
            </div>

            <div className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="h-1 bg-amber-500" />
              <div className="p-8">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-500/10">
                  <FilePlus className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-navy dark:text-zinc-100">Smart Drafting</h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                  Describe what you need in plain English. Our AI drafts complete legal documents with proper structure, clauses, and Indian legal formatting.
                </p>
              </div>
            </div>

            <div className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="h-1 bg-purple-500" />
              <div className="p-8">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-500/10">
                  <Library className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-navy dark:text-zinc-100">Template Library</h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                  Store your standard documents as templates. Auto-detected variables let you generate new versions in seconds with a quick-fill form.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="bg-white px-6 py-20 dark:bg-zinc-900">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-12 text-center text-2xl font-bold text-navy sm:text-3xl dark:text-zinc-100">How It Works</h2>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              { step: "1", title: "Upload or Describe", desc: "Upload a document for review, or describe the document you need in plain English." },
              { step: "2", title: "AI Analyses & Drafts", desc: "Our AI reviews for risks, extracts key details, or generates a complete legal document." },
              { step: "3", title: "Review & Export", desc: "Edit with AI assistance, compare changes, and export as professional DOCX or PDF." },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-accent to-amber-600 text-lg font-bold text-white shadow-md">
                  {item.step}
                </div>
                <h3 className="mb-2 font-semibold text-navy dark:text-zinc-100">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-md text-center">
          <h2 className="mb-3 text-2xl font-bold text-navy sm:text-3xl dark:text-zinc-100">Simple Pricing</h2>
          <p className="mb-8 text-slate-500 dark:text-zinc-400">One plan. Everything included.</p>

          <div className="overflow-hidden rounded-2xl border-2 border-accent/30 bg-white shadow-card-hover dark:border-amber-500/30 dark:bg-zinc-900">
            <div className="bg-gradient-to-r from-accent-light/50 to-accent-light/20 px-8 py-4 dark:from-amber-500/15 dark:to-amber-500/5">
              <p className="text-sm font-semibold text-accent dark:text-amber-400">Solo Lawyer</p>
            </div>
            <div className="p-8">
              <div className="my-2">
                <span className="text-5xl font-bold text-navy dark:text-zinc-100">&#8377;999</span>
                <span className="text-slate-500 dark:text-zinc-400">/month</span>
              </div>

              <ul className="mb-8 mt-6 space-y-3 text-left text-sm">
                {[
                  "Unlimited document reviews",
                  "AI-powered document generation",
                  "Template library with auto-fill",
                  "Risk analysis with recommendations",
                  "Built-in editor for quick fixes",
                  "DOCX & PDF export",
                  "AI editing assistant",
                ].map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 text-green-500" />
                    <span className="text-slate-700 dark:text-zinc-200">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/signup"
                className="btn-press block w-full rounded-lg bg-accent py-3 text-center text-sm font-semibold text-white shadow-sm transition-all hover:bg-amber-600 hover:shadow-md"
              >
                Start Free Trial
              </Link>
              <p className="mt-3 text-xs text-slate-400 dark:text-zinc-500">Team plans coming soon</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="bg-white px-6 py-16 dark:bg-zinc-900">
        <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-3">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light dark:bg-amber-500/15">
              <Scale className="h-7 w-7 text-accent dark:text-amber-400" />
            </div>
            <h3 className="mb-1 font-semibold text-navy dark:text-zinc-100">Built for Indian Law</h3>
            <p className="text-sm text-slate-500 dark:text-zinc-400">BNS, BNSS, BSA, Indian Contract Act, and more</p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 dark:bg-teal-500/15">
              <Shield className="h-7 w-7 text-secondary dark:text-teal-400" />
            </div>
            <h3 className="mb-1 font-semibold text-navy dark:text-zinc-100">Your Data Stays Yours</h3>
            <p className="text-sm text-slate-500 dark:text-zinc-400">Encrypted storage. Never used for AI training.</p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-500/15">
              <Download className="h-7 w-7 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="mb-1 font-semibold text-navy dark:text-zinc-100">Export Anywhere</h3>
            <p className="text-sm text-slate-500 dark:text-zinc-400">Professional DOCX and PDF with legal formatting</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-stone-50 px-6 py-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-accent" />
            <span className="text-sm font-semibold text-navy dark:text-zinc-100">ParaLAI</span>
          </div>
          <p className="text-xs text-slate-400 dark:text-zinc-500">Made in India</p>
        </div>
      </footer>
    </div>
  );
}
