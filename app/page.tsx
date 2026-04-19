import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { ArrowRight, Check } from "lucide-react";
import { ParaLaiMark, ParaLaiWordmark } from "@/components/brand/Logo";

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

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--paper)", color: "var(--text)" }}
    >
      {/* ===== Masthead dateline ===== */}
      <div
        className="hidden md:flex items-center justify-between font-mono uppercase"
        style={{
          borderBottom: "1px solid var(--border)",
          padding: "8px 48px",
          fontSize: 11,
          letterSpacing: "0.14em",
          color: "var(--text-muted)",
        }}
      >
        <span>Vol. I · Indian Legal AI</span>
        <span>New Delhi · {today}</span>
        <span>Edition 01 · paralai.in</span>
      </div>

      {/* ===== Header ===== */}
      <header
        className="flex items-center justify-between"
        style={{
          padding: "20px 48px",
          borderBottom: "1px solid var(--border)",
          background: "var(--paper)",
        }}
      >
        <ParaLaiWordmark size={22} showTagline />
        <nav
          className="hidden lg:flex gap-8 text-sm"
          style={{ color: "var(--text-muted)" }}
        >
          <Link href="#modules">Risk Analysis</Link>
          <Link href="#modules">Drafting</Link>
          <Link href="#modules">Templates</Link>
          <Link href="#pricing">Pricing</Link>
        </nav>
        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="px-3 py-1.5 text-sm rounded-r-2 transition-colors"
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
              borderRadius: "var(--r-2, 4px)",
            }}
          >
            Start free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* ===== Hero ===== */}
      <section
        style={{ padding: "80px 48px 64px", borderBottom: "1px solid var(--border)" }}
      >
        <div className="max-w-[1200px] mx-auto">
          <div className="grid gap-16 lg:gap-[72px] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start">
            {/* Left — display headline */}
            <div>
              <Eyebrow number="Issue № 01">The drafting newspaper, for Indian lawyers</Eyebrow>
              <h1
                className="font-display mt-7"
                style={{
                  fontSize: "clamp(48px, 7vw, 96px)",
                  fontWeight: 420,
                  letterSpacing: "-0.025em",
                  lineHeight: 0.96,
                }}
              >
                Draft, review,
                <br />
                and{" "}
                <span
                  className="font-display italic"
                  style={{ color: "var(--accent-c)", fontWeight: 420 }}
                >
                  defend
                </span>{" "}
                —
                <br />
                in the time
                <br />
                a kettle boils.
              </h1>

              <p
                className="mt-8 max-w-[520px]"
                style={{ fontSize: 19, lineHeight: 1.55, color: "var(--ink-700)" }}
              >
                <span style={{ fontWeight: 500, color: "var(--text)" }}>ParaLAI</span>{" "}
                is the AI-native workspace for solo advocates and small firms in India.
                Upload a contract for a clause-by-clause risk review grounded in the{" "}
                <em className="italic-serif">Indian Contract Act</em>, draft full
                documents from a one-line brief, and keep your chamber&apos;s templates
                in a single searchable library.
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
                  className="font-mono uppercase ml-1"
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.12em",
                    color: "var(--text-faint)",
                  }}
                >
                  · No card required
                </span>
              </div>

              {/* Trust byline */}
              <div
                className="mt-12 pt-6 flex flex-wrap gap-10 text-sm"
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

            {/* Right — NDA pull-quote */}
            <aside
              className="flex flex-col justify-between"
              style={{
                borderLeft: "1px solid var(--border)",
                paddingLeft: 40,
                alignSelf: "stretch",
              }}
            >
              <div>
                <Eyebrow>Live from an NDA review</Eyebrow>
                <div className="mt-4">
                  <div
                    className="font-mono uppercase"
                    style={{
                      fontSize: 11.5,
                      letterSpacing: "0.1em",
                      color: "var(--text-muted)",
                    }}
                  >
                    Clause 6.2 · Indemnity
                  </div>
                  <p
                    className="font-display italic mt-3"
                    style={{
                      fontSize: 22,
                      lineHeight: 1.35,
                      color: "var(--text)",
                      borderLeft: "2px solid var(--accent-c)",
                      paddingLeft: 20,
                    }}
                  >
                    &quot;The Receiving Party shall indemnify the Disclosing Party against
                    any and all losses, including consequential damages of whatsoever
                    nature…&quot;
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <div className="flex items-start gap-2.5">
                    <Tag tone="high">High</Tag>
                    <div
                      style={{ fontSize: 14.5, lineHeight: 1.5, color: "var(--text)" }}
                    >
                      <b>Unlimited liability.</b> Consequential damages should be
                      expressly excluded under §73 of the Indian Contract Act, 1872.
                    </div>
                  </div>
                  <Citation>ICA 1872 · §73 · Smt. Gauri Devi v. UOI (2019)</Citation>
                </div>
              </div>

              <div
                className="mt-10 flex justify-between items-center text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                <span>— ParaLAI flagged 4 items, 12 seconds.</span>
                <span className="font-mono" style={{ letterSpacing: "0.1em" }}>
                  01/04
                </span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ===== Logo bar (built with input from advocates) ===== */}
      <section
        style={{
          padding: "28px 48px",
          borderBottom: "1px solid var(--border)",
          background: "var(--paper-pure)",
        }}
      >
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-8 flex-wrap">
          <div
            className="font-mono uppercase"
            style={{
              fontSize: 11,
              letterSpacing: "0.14em",
              color: "var(--text-muted)",
            }}
          >
            Built with input from advocates at
          </div>
          <div
            className="flex gap-11 flex-wrap font-display italic"
            style={{ fontSize: 18, color: "var(--text-muted)", fontWeight: 420 }}
          >
            <span>Delhi High Court Bar</span>
            <span>Bombay Bar Association</span>
            <span>Karnataka State Bar</span>
            <span>NLSIU Alumni</span>
          </div>
        </div>
      </section>

      {/* ===== § II Three modules ===== */}
      <section id="modules" style={{ padding: "96px 48px" }}>
        <div className="max-w-[1200px] mx-auto">
          <div className="flex flex-wrap justify-between items-end mb-14 gap-10">
            <div>
              <Eyebrow number="§ II">The three instruments</Eyebrow>
              <h2
                className="font-display mt-5"
                style={{
                  fontSize: "clamp(36px, 4.5vw, 56px)",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.05,
                  maxWidth: 720,
                }}
              >
                One workspace. Three precise tools.
              </h2>
            </div>
            <p
              className="max-w-[380px]"
              style={{ fontSize: 16, color: "var(--text-muted)", lineHeight: 1.55 }}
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

      {/* ===== § III Workflow ===== */}
      <section
        style={{
          padding: "96px 48px",
          borderTop: "1px solid var(--border)",
          background: "var(--paper-pure)",
        }}
      >
        <div className="max-w-[1200px] mx-auto">
          <Eyebrow number="§ III">The workflow</Eyebrow>
          <h2
            className="font-display mt-5"
            style={{
              fontSize: "clamp(36px, 4.5vw, 56px)",
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
              maxWidth: 780,
            }}
          >
            Four steps between brief and{" "}
            <span className="italic-serif" style={{ color: "var(--accent-c)" }}>
              signature.
            </span>
          </h2>

          <ol
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 mt-16"
            style={{ listStyle: "none", padding: 0, borderTop: "1px solid var(--border)" }}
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
                  borderRight:
                    i < 3 ? "1px solid var(--border)" : undefined,
                  padding: "40px 28px 32px",
                  paddingLeft: i === 0 ? 0 : undefined,
                }}
              >
                <div
                  className="font-mono"
                  style={{
                    fontSize: 12,
                    color: "var(--accent-c)",
                    letterSpacing: "0.14em",
                    marginBottom: 20,
                  }}
                >
                  {n}
                </div>
                <div
                  className="font-display"
                  style={{ fontSize: 30, marginBottom: 12, letterSpacing: "-0.015em" }}
                >
                  {h}
                </div>
                <div
                  style={{ fontSize: 14.5, color: "var(--text-muted)", lineHeight: 1.55 }}
                >
                  {d}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== § IV Pricing ===== */}
      <section
        id="pricing"
        style={{ padding: "96px 48px", borderTop: "1px solid var(--border)" }}
      >
        <div className="max-w-[1200px] mx-auto grid lg:grid-cols-2 gap-16 items-start">
          <div>
            <Eyebrow number="§ IV">Pricing, plainly</Eyebrow>
            <h2
              className="font-display mt-5"
              style={{
                fontSize: "clamp(36px, 4.5vw, 56px)",
                letterSpacing: "-0.02em",
                lineHeight: 1.02,
              }}
            >
              One plan.{" "}
              <span className="italic-serif">Everything included.</span>
            </h2>
            <p
              className="mt-6 max-w-[460px]"
              style={{ fontSize: 17, color: "var(--text-muted)", lineHeight: 1.6 }}
            >
              Most Indian lawyers don&apos;t need 14 pricing tiers — they need good
              software at a fair price. Team plans with multi-seat permissions and
              Bar Council branding are coming in Q3.
            </p>

            <ul className="mt-9 flex flex-col gap-3.5" style={{ listStyle: "none", padding: 0 }}>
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

          {/* Pricing ticket */}
          <div
            className="relative"
            style={{
              background: "var(--bg-elev-1)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: 44,
            }}
          >
            <div
              className="absolute left-0 right-0 top-0"
              style={{ height: 4, background: "var(--accent-c)" }}
            />
            <div className="flex justify-between items-start">
              <div>
                <Eyebrow>Solo advocate plan</Eyebrow>
                <div
                  className="font-mono uppercase mt-2.5"
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.12em",
                    color: "var(--text-faint)",
                  }}
                >
                  SKU · PA-SOLO-26
                </div>
              </div>
              <div
                className="font-mono uppercase"
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: 2,
                  padding: "6px 10px",
                  fontSize: 11,
                  letterSpacing: "0.1em",
                  color: "var(--text-muted)",
                }}
              >
                Monthly
              </div>
            </div>

            <div className="mt-9 mb-7 flex items-baseline gap-2.5">
              <span
                className="font-display"
                style={{ fontSize: 96, lineHeight: 0.9, letterSpacing: "-0.03em" }}
              >
                ₹999
              </span>
              <span style={{ fontSize: 18, color: "var(--text-muted)" }}>
                / month · incl. GST
              </span>
            </div>
            <div
              className="font-mono"
              style={{ fontSize: 12, color: "var(--text-muted)", letterSpacing: "0.08em" }}
            >
              ≈ ₹33 / day — less than a chai and samosa at Connaught Place.
            </div>

            <div
              className="my-8"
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
              Cancel anytime · No card · Full feature access · Export your data
            </div>
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer
        style={{
          borderTop: "1px solid var(--border)",
          padding: "48px 48px 32px",
          background: "var(--paper-pure)",
        }}
      >
        <div className="max-w-[1200px] mx-auto">
          <div className="grid gap-12 lg:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              <ParaLaiWordmark size={26} showTagline />
              <p
                className="mt-4 max-w-[360px]"
                style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}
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
                <div className="caps" style={{ color: "var(--text-faint)" }}>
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
            className="mt-12 pt-6 flex flex-wrap justify-between gap-4 font-mono uppercase"
            style={{
              borderTop: "1px solid var(--border)",
              fontSize: 12,
              letterSpacing: "0.12em",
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

/* ========== small presentational helpers ========== */

function Eyebrow({
  children,
  number,
}: {
  children: React.ReactNode;
  number?: string;
}) {
  return (
    <div
      className="inline-flex items-center gap-3 font-mono uppercase"
      style={{
        fontSize: 11,
        letterSpacing: "0.18em",
        color: "var(--text-muted)",
      }}
    >
      {number && <span style={{ color: "var(--accent-c)" }}>{number}</span>}
      <span
        style={{
          height: 1,
          width: 24,
          background: "var(--border-strong)",
          display: "inline-block",
        }}
      />
      {children}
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

function Citation({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="font-mono"
      style={{
        fontSize: 12,
        color: "var(--text-muted)",
        borderLeft: "2px solid var(--accent-c)",
        paddingLeft: 8,
        marginLeft: 2,
      }}
    >
      {children}
    </span>
  );
}

function TrustCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div
        className="font-mono uppercase"
        style={{
          fontSize: 11,
          letterSpacing: "0.12em",
          color: "var(--text-faint)",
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

/* ========== Module cells ========== */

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
      className="flex flex-col gap-6"
      style={{
        padding: "40px 32px",
        borderRight: isLast ? undefined : "1px solid var(--border)",
        background: isFirst ? "var(--paper-pure)" : undefined,
      }}
    >
      <div
        className="font-mono"
        style={{
          fontSize: 12,
          color: "var(--accent-c)",
          letterSpacing: "0.14em",
        }}
      >
        {num}
      </div>
      <h3
        className="font-display"
        style={{ fontSize: 32, letterSpacing: "-0.015em", lineHeight: 1.08 }}
      >
        {title}
      </h3>
      <p
        style={{ fontSize: 14.5, color: "var(--text-muted)", lineHeight: 1.55, margin: 0 }}
      >
        {desc}
      </p>
      <div className="mt-2">{demo}</div>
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
          padding: 14,
          borderBottom: "1px solid var(--border)",
          fontSize: 12,
          color: "var(--text-muted)",
        }}
      >
        <span className="mono">Clause 6.2 · Indemnity</span>
        <Tag tone="high">High</Tag>
      </div>
      <div
        className="font-display italic"
        style={{ padding: 14, fontSize: 13, lineHeight: 1.5 }}
      >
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
          padding: "12px 14px",
          fontSize: 12,
          color: "var(--text-muted)",
          borderTop: "1px solid var(--border)",
          background: "var(--bg-sunken)",
        }}
      >
        Consequential damages → exclude per ICA §73.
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
        className="flex items-center gap-2"
        style={{
          padding: 14,
          fontSize: 12.5,
          color: "var(--text-muted)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <span className="mono">Brief</span>
      </div>
      <div
        style={{ padding: 14, fontSize: 13.5, color: "var(--text)", lineHeight: 1.5 }}
      >
        &quot;3-year consultancy retainer for a <u>CA firm</u>, ₹1.5L/mo, 30-day
        notice, Bangalore jurisdiction…&quot;
      </div>
      <div
        className="flex justify-between"
        style={{
          padding: "10px 14px",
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
          padding: 14,
          fontSize: 13,
          fontWeight: 500,
          borderBottom: "1px solid var(--border)",
        }}
      >
        <span>Mutual NDA</span>
        <Tag tone="accent">22 vars</Tag>
      </div>
      <div
        className="font-mono flex flex-col gap-1"
        style={{
          padding: "12px 14px",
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
