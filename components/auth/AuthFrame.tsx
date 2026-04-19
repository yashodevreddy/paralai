import Link from "next/link";
import { ParaLaiWordmark } from "@/components/brand/Logo";

type AuthFrameProps = {
  eyebrow: string;
  headline: React.ReactNode;
  subheadline: string;
  footerLeft?: string;
  footerRight?: string;
  children: React.ReactNode;
};

export function AuthFrame({
  eyebrow,
  headline,
  subheadline,
  footerLeft = "Vol. I · Edition 01",
  footerRight = "Signed · New Delhi",
  children,
}: AuthFrameProps) {
  return (
    <div
      className="min-h-screen grid grid-cols-1 lg:grid-cols-2"
      style={{ background: "var(--paper)" }}
    >
      {/* Left — editorial */}
      <div
        className="hidden lg:flex flex-col justify-between"
        style={{
          padding: "48px 56px",
          borderRight: "1px solid var(--border)",
          background: "var(--paper-pure)",
        }}
      >
        <Link href="/" aria-label="ParaLAI home">
          <ParaLaiWordmark size={22} showTagline />
        </Link>
        <div>
          <div
            className="inline-flex items-center gap-3 font-mono uppercase"
            style={{
              fontSize: 11,
              letterSpacing: "0.18em",
              color: "var(--text-muted)",
            }}
          >
            <span
              style={{
                height: 1,
                width: 24,
                background: "var(--border-strong)",
                display: "inline-block",
              }}
            />
            {eyebrow}
          </div>
          <h1
            className="font-display mt-7"
            style={{
              fontSize: "clamp(44px, 5vw, 64px)",
              letterSpacing: "-0.025em",
              lineHeight: 1,
              fontWeight: 420,
            }}
          >
            {headline}
          </h1>
          <p
            className="mt-8 max-w-[460px]"
            style={{ fontSize: 17, color: "var(--text-muted)", lineHeight: 1.6 }}
          >
            {subheadline}
          </p>
        </div>

        <div
          className="flex justify-between font-mono uppercase"
          style={{
            fontSize: 11,
            letterSpacing: "0.12em",
            color: "var(--text-faint)",
          }}
        >
          <span>{footerLeft}</span>
          <span>{footerRight}</span>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex items-center justify-center" style={{ padding: "48px 24px" }}>
        <div className="w-full" style={{ maxWidth: 380 }}>
          {/* Mobile wordmark (left panel hidden on <lg) */}
          <div className="lg:hidden mb-10">
            <Link href="/" aria-label="ParaLAI home">
              <ParaLaiWordmark size={22} showTagline />
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
