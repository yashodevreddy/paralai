import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { ArrowRight, Check } from "lucide-react";
import { ParaLaiWordmark } from "@/components/brand/Logo";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {},
      },
    }
  );
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--paper)", color: "var(--text)" }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between"
        style={{
          padding: "20px 40px",
          borderBottom: "1px solid var(--border)",
          background: "var(--paper)",
        }}
      >
        <ParaLaiWordmark size={22} />
        <nav
          className="hidden lg:flex gap-8 text-sm"
          style={{ color: "var(--text-muted)" }}
        >
          <Link href="#modules">Features</Link>
          <Link href="#workflow">How it works</Link>
          <Link href="#pricing">Pricing</Link>
        </nav>
        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="px-3 py-1.5 text-sm"
            style={{ color: "var(--text)" }}
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors"
            style={{
              background: "var(--accent-c)",
              color: "#FFF8F0",
              borderRadius: 4,
            }}
          >
            Start free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Hero — single column */}
      <section
        style={{
          padding: "96px 40px 80px",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="max-w-[880px] mx-auto">
          <h1
            style={{
              fontSize: "clamp(44px, 6.4vw, 80px)",
              fontWeight: 500,
              letterSpacing: "-0.025em",
              lineHeight: 1.02,
            }}
          >
            Draft, review, and defend —
            <br />
            in minutes, not hours.
          </h1>

          <p
            className="mt-8 max-w-[620px]"
            style={{ fontSize: 18.5, lineHeight: 1.55, color: "var(--text-muted)" }}
          >
            <span style={{ fontWeight: 500, color: "var(--text)" }}>ParaLAI</span>{" "}
            is the AI-native workspace for Indian advocates and small firms.
            Clause-by-clause contract review with statute citations, full document
            drafting from a one-line brief, and your chamber&apos;s templates in
            one searchable library.
          </p>

          <div className="mt-9 flex flex-wrap gap-3.5 items-center">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-[15px] font-medium transition-colors"
              style={{
                background: "var(--accent-c)",
                color: "#FFF8F0",
                borderRadius: 4,
              }}
            >
              Begin 14-day trial
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#modules"
              className="inline-flex items-center px-6 py-3.5 text-[15px] font-medium transition-colors"
              style={{
                border: "1px solid var(--border-strong)",
                color: "var(--text)",
                borderRadius: 4,
              }}
            >
              See how it works
            </Link>
            <span
              style={{ fontSize: 13, color: "var(--text-faint)", marginLeft: 4 }}
            >
              No card required
            </span>
          </div>

          {/* Trust byline */}
          <div
            className="mt-14 pt-6 flex flex-wrap gap-10 text-sm"
            style={{
              borderTop: "1px solid var(--border)",
              color: "var(--text-muted)",
            }}
          >
            <TrustCell label="Grounded in" value="BNS · BNSS · BSA · ICA 1872" />
            <TrustCell label="Privacy" value="Encrypted · never trained on" />
            <TrustCell label="Export" value="DOCX · PDF · stamp-paper ready" />
          </div>
        </div>
      </section>

      {/* Modules */}
      <section id="modules" style={{ padding: "88px 40px" }}>
        <div className="max-w-[1200px] mx-auto">
          <div className="max-w-[680px] mb-12">
            <h2
              style={{
                fontSize: "clamp(30px, 3.8vw, 44px)",
                letterSpacing: "-0.02em",
                lineHeight: 1.1,
                fontWeight: 500,
              }}
            >
              One workspace. Three precise tools.
            </h2>
            <p
              className="mt-5"
              style={{
                fontSize: 16.5,
                color: "var(--text-muted)",
                lineHeight: 1.55,
              }}
            >
              Every feature is a tool with a single purpose — no dashboards for
              dashboards&apos; sake, no AI chat pretending to be a product.
            </p>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-0"
            style={{
              border: "1px solid var(--border)",
              borderRadius: 8,
              overflow: "hidden",
            }}
          >
            <ModuleCell
              num="01"
              title="Risk Analysis"
              desc="Upload a contract. Get clause-by-clause flags with a statute citation for every flag. Not a summary — a working redline."
              demo={<RiskDemo />}
              isFirst
            />
            <ModuleCell
              num="02"
              title="Smart Drafting"
              desc="Describe the document in plain English. ParaLAI drafts the full text with clauses, recitals, and Indian legal formatting — stamp-paper line included."
              demo={<DraftDemo />}
            />
            <ModuleCell
              num="03"
              title="Template Library"
              desc="Upload your firm's standards. Variables auto-detected. Generate a new version in 40 seconds with a quick-fill form."
              demo={<TemplateDemo />}
              isLast
            />
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section
        id="workflow"
        style={{
          padding: "88px 40px",
          borderTop: "1px solid var(--border)",
          background: "var(--paper-pure)",
        }}
      >
        <div className="max-w-[1200px] mx-auto">
          <h2
            style={{
              fontSize: "clamp(30px, 3.8vw, 44px)",
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
              fontWeight: 500,
              maxWidth: 720,
            }}
          >
            Four steps between brief and signature.
          </h2>

          <ol
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 mt-12"
            style={{
              listStyle: "none",
              padding: 0,
              borderTop: "1px solid var(--border)",
            }}
          >
            {[
              ["01", "Brief", "Upload a PDF, DOCX, or describe the document you need in one paragraph. No prompt engineering required."],
              ["02", "Extract", "We pull out parties, governing law, effective date — and surface what's missing."],
              ["03", "Analyse", "Every clause gets a risk verdict with the statute it's weighed against."],
              ["04", "Export", "Edit inline, regenerate any clause, export to DOCX or PDF. Ready for the file."],
            ].map(([n, h, d], i) => (
              <li
                key={n}
                style={{
                  borderRight: i < 3 ? "1px solid var(--border)" : undefined,
                  padding: "32px 28px",
                  paddingLeft: i === 0 ? 0 : undefined,
                }}
              >
                <div
                  style={{
                    fontSize: 12.5,
                    color: "var(--accent-c)",
                    fontWeight: 500,
                    marginBottom: 14,
                  }}
                >
                  {n}
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 500,
                    marginBottom: 10,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {h}
                </div>
                <div
                  style={{
                    fontSize: 14.5,
                    color: "var(--text-muted)",
                    lineHeight: 1.55,
                  }}
                >
                  {d}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        style={{ padding: "88px 40px", borderTop: "1px solid var(--border)" }}
      >
        <div className="max-w-[1200px] mx-auto grid lg:grid-cols-2 gap-16 items-start">
          <div>
            <h2
              style={{
                fontSize: "clamp(30px, 3.8vw, 44px)",
                letterSpacing: "-0.02em",
                lineHeight: 1.1,
                fontWeight: 500,
              }}
            >
              One plan. Everything included.
            </h2>
            <p
              className="mt-5 max-w-[460px]"
              style={{
                fontSize: 16.5,
                color: "var(--text-muted)",
                lineHeight: 1.6,
              }}
            >
              Most Indian lawyers don&apos;t need 14 pricing tiers — they need good
              software at a fair price. Team plans with multi-seat permissions and
              Bar Council branding are coming in Q3.
            </p>

            <ul
              className="mt-8 flex flex-col gap-3.5"
              style={{ listStyle: "none", padding: 0 }}
            >
              {[
                ["Unlimited", "document reviews & drafts"],
                ["Every statute", "BNS, BNSS, BSA, ICA 1872, and 40+ more"],
                ["Full history", "— version compare, clause regenerate"],
                ["DOCX + PDF", "export, ready for stamp paper"],
                ["Private by default", "— your drafts never train any model"],
              ].map(([k, v]) => (
                <li
                  key={k}
                  className="grid items-baseline"
                  style={{
                    gridTemplateColumns: "16px 140px 1fr",
                    gap: 16,
                    fontSize: 15.5,
                  }}
                >
                  <Check
                    className="h-4 w-4"
                    style={{ color: "var(--accent-c)" }}
                  />
                  <span style={{ fontWeight: 500 }}>{k}</span>
                  <span style={{ color: "var(--text-muted)" }}>{v}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pricing card */}
          <div
            className="relative"
            style={{
              background: "var(--bg-elev-1)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: 40,
            }}
          >
            <div
              className="absolute left-0 right-0 top-0"
              style={{
                height: 3,
                background: "var(--accent-c)",
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
              }}
            />
            <div
              style={{
                fontSize: 13,
                color: "var(--text-muted)",
                marginBottom: 14,
                fontWeight: 500,
              }}
            >
              Solo advocate plan
            </div>

            <div className="flex items-baseline gap-2.5 mb-2">
              <span
                style={{
                  fontSize: 72,
                  lineHeight: 1,
                  letterSpacing: "-0.03em",
                  fontWeight: 500,
                }}
              >
                ₹999
              </span>
              <span style={{ fontSize: 16, color: "var(--text-muted)" }}>
                / month · incl. GST
              </span>
            </div>
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
              ≈ ₹33 / day — less than your morning chai.
            </div>

            <div
              className="my-7"
              style={{ height: 1, background: "var(--border)" }}
            />

            <Link
              href="/signup"
              className="inline-flex items-center justify-between w-full px-6 py-3.5 text-[15px] font-medium transition-colors"
              style={{
                background: "var(--primary-bg)",
                color: "var(--primary-fg)",
                borderRadius: 4,
              }}
            >
              <span>Begin 14-day free trial</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <div
              className="mt-4 text-center"
              style={{ fontSize: 12.5, color: "var(--text-muted)" }}
            >
              Cancel anytime · No card · Full feature access
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid var(--border)",
          padding: "48px 40px 32px",
          background: "var(--paper-pure)",
        }}
      >
        <div className="max-w-[1200px] mx-auto">
          <div className="grid gap-12 lg:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              <ParaLaiWordmark size={22} />
              <p
                className="mt-4 max-w-[360px]"
                style={{
                  color: "var(--text-muted)",
                  fontSize: 14,
                  lineHeight: 1.6,
                }}
              >
                Drafting infrastructure for Indian legal practice. Built in
                Bengaluru, maintained by advocates and engineers.
              </p>
            </div>
            {(
              [
                ["Product", ["Risk Analysis", "Smart Drafting", "Templates", "Changelog", "Roadmap"]],
                ["Company", ["About", "Security", "Privacy", "Terms", "Contact"]],
                ["Statutes", ["BNS 2023", "BNSS 2023", "BSA 2023", "ICA 1872", "IT Act 2000"]],
              ] as const
            ).map(([head, items]) => (
              <div key={head}>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--text-faint)",
                    fontWeight: 500,
                    letterSpacing: "0.02em",
                  }}
                >
                  {head}
                </div>
                <ul
                  className="mt-3.5 flex flex-col gap-2 text-sm"
                  style={{ listStyle: "none", padding: 0 }}
                >
                  {items.map((x) => (
                    <li key={x}>
                      <span style={{ color: "var(--text-muted)" }}>{x}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div
            className="mt-12 pt-6 flex flex-wrap justify-between gap-4"
            style={{
              borderTop: "1px solid var(--border)",
              fontSize: 13,
              color: "var(--text-faint)",
            }}
          >
            <span>© 2026 ParaLAI Technologies Pvt. Ltd.</span>
            <span>Made with care in Bengaluru · भारत</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ========== presentational helpers ========== */

function TrustCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div
        style={{
          fontSize: 12,
          color: "var(--text-faint)",
          fontWeight: 500,
        }}
      >
        {label}
      </div>
      <div className="mt-1" style={{ fontWeight: 500, color: "var(--text)" }}>
        {value}
      </div>
    </div>
  );
}

function Tag({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "high" | "med" | "low";
}) {
  const tones: Record<string, { bg: string; fg: string; bd: string }> = {
    neutral: {
      bg: "var(--ink-100)",
      fg: "var(--ink-700)",
      bd: "var(--ink-200)",
    },
    accent: {
      bg: "var(--accent-soft-bg)",
      fg: "var(--accent-c)",
      bd: "var(--accent-soft-border)",
    },
    high: {
      bg: "var(--risk-high-bg)",
      fg: "var(--risk-high)",
      bd: "color-mix(in oklab, var(--risk-high) 30%, transparent)",
    },
    med: {
      bg: "var(--risk-med-bg)",
      fg: "var(--risk-med)",
      bd: "color-mix(in oklab, var(--risk-med) 30%, transparent)",
    },
    low: {
      bg: "var(--risk-low-bg)",
      fg: "var(--risk-low)",
      bd: "color-mix(in oklab, var(--risk-low) 30%, transparent)",
    },
  };
  const t = tones[tone];
  return (
    <span
      className="inline-flex items-center gap-1.5"
      style={{
        padding: "2px 8px",
        borderRadius: 2,
        background: t.bg,
        color: t.fg,
        border: `1px solid ${t.bd}`,
        fontSize: 11.5,
        fontWeight: 500,
      }}
    >
      {children}
    </span>
  );
}

function ModuleCell({
  num,
  title,
  desc,
  demo,
  isFirst,
  isLast,
}: {
  num: string;
  title: string;
  desc: string;
  demo: React.ReactNode;
  isFirst?: boolean;
  isLast?: boolean;
}) {
  return (
    <div
      className="flex flex-col gap-5"
      style={{
        padding: "36px 28px",
        borderRight: isLast ? undefined : "1px solid var(--border)",
        background: isFirst ? "var(--paper-pure)" : undefined,
      }}
    >
      <div
        style={{
          fontSize: 12.5,
          color: "var(--accent-c)",
          fontWeight: 500,
        }}
      >
        {num}
      </div>
      <h3
        style={{
          fontSize: 24,
          letterSpacing: "-0.015em",
          lineHeight: 1.1,
          fontWeight: 500,
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontSize: 14.5,
          color: "var(--text-muted)",
          lineHeight: 1.55,
          margin: 0,
        }}
      >
        {desc}
      </p>
      <div className="mt-1">{demo}</div>
    </div>
  );
}

function RiskDemo() {
  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: 4,
        overflow: "hidden",
        background: "var(--bg-elev-2)",
      }}
    >
      <div
        className="flex items-center justify-between"
        style={{
          padding: 12,
          borderBottom: "1px solid var(--border)",
          fontSize: 12,
          color: "var(--text-muted)",
        }}
      >
        <span>Clause 6.2 · Indemnity</span>
        <Tag tone="high">High</Tag>
      </div>
      <div style={{ padding: 12, fontSize: 13, lineHeight: 1.5 }}>
        &quot;…indemnify against{" "}
        <span
          style={{
            background: "var(--risk-high-bg)",
            color: "var(--risk-high)",
            padding: "0 3px",
          }}
        >
          all losses, including consequential damages
        </span>
        …&quot;
      </div>
      <div
        style={{
          padding: "10px 12px",
          fontSize: 12,
          color: "var(--text-muted)",
          borderTop: "1px solid var(--border)",
          background: "var(--bg-sunken)",
        }}
      >
        Exclude consequential damages per ICA §73.
      </div>
    </div>
  );
}

function DraftDemo() {
  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: 4,
        overflow: "hidden",
        background: "var(--bg-elev-2)",
      }}
    >
      <div
        style={{
          padding: 12,
          fontSize: 12,
          color: "var(--text-muted)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        Brief
      </div>
      <div
        style={{
          padding: 12,
          fontSize: 13,
          color: "var(--text)",
          lineHeight: 1.5,
        }}
      >
        &quot;3-year consultancy retainer for a CA firm, ₹1.5L/mo, 30-day notice,
        Bangalore jurisdiction…&quot;
      </div>
      <div
        className="flex justify-between"
        style={{
          padding: "10px 12px",
          borderTop: "1px solid var(--border)",
          background: "var(--bg-sunken)",
          fontSize: 12,
          color: "var(--text-muted)",
        }}
      >
        <span>Drafting · 34 clauses</span>
        <span style={{ color: "var(--accent-c)" }}>00:47</span>
      </div>
    </div>
  );
}

function TemplateDemo() {
  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: 4,
        overflow: "hidden",
        background: "var(--bg-elev-2)",
      }}
    >
      <div
        className="flex justify-between items-center"
        style={{
          padding: 12,
          fontSize: 13,
          fontWeight: 500,
          borderBottom: "1px solid var(--border)",
        }}
      >
        <span>Mutual NDA</span>
        <Tag tone="accent">22 vars</Tag>
      </div>
      <div
        className="flex flex-col gap-1"
        style={{
          padding: "10px 12px",
          fontSize: 12.5,
          color: "var(--text-muted)",
          lineHeight: 1.5,
        }}
      >
        <div>{"{{party_1_name}}"}</div>
        <div>{"{{effective_date}}"}</div>
        <div>
          {"{{governing_state}}"}{" "}
          <span style={{ color: "var(--text-faint)" }}>· 19 more</span>
        </div>
      </div>
    </div>
  );
}
