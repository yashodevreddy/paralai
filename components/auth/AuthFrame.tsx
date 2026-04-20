import Link from "next/link";
import { ParaLaiWordmark } from "@/components/brand/Logo";

type AuthFrameProps = {
  headline: React.ReactNode;
  subheadline: string;
  children: React.ReactNode;
};

export function AuthFrame({
  headline,
  subheadline,
  children,
}: AuthFrameProps) {
  return (
    <div
      className="min-h-screen grid grid-cols-1 lg:grid-cols-2"
      style={{ background: "var(--paper)" }}
    >
      {/* Left — quiet panel */}
      <div
        className="hidden lg:flex flex-col justify-between"
        style={{
          padding: "48px 56px",
          borderRight: "1px solid var(--border)",
          background: "var(--paper-pure)",
        }}
      >
        <Link href="/" aria-label="ParaLAI home">
          <ParaLaiWordmark size={22} />
        </Link>
        <div>
          <h1
            style={{
              fontSize: "clamp(40px, 4.6vw, 56px)",
              letterSpacing: "-0.025em",
              lineHeight: 1.02,
              fontWeight: 500,
            }}
          >
            {headline}
          </h1>
          <p
            className="mt-7 max-w-[460px]"
            style={{ fontSize: 17, color: "var(--text-muted)", lineHeight: 1.6 }}
          >
            {subheadline}
          </p>
        </div>
        <div />
      </div>

      {/* Right — form */}
      <div
        className="flex items-center justify-center"
        style={{ padding: "48px 24px" }}
      >
        <div className="w-full" style={{ maxWidth: 380 }}>
          {/* Mobile wordmark (left panel hidden on <lg) */}
          <div className="lg:hidden mb-10">
            <Link href="/" aria-label="ParaLAI home">
              <ParaLaiWordmark size={22} />
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
