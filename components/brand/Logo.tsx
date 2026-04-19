import { cn } from "@/lib/utils";

type MarkProps = {
  size?: number;
  accentColor?: string;
  className?: string;
};

export function ParaLaiMark({ size = 22, accentColor, className }: MarkProps) {
  const acc = accentColor ?? "var(--accent-c)";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={className}
    >
      <path d="M16 4 L16 28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      <path d="M5 10 L27 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      <path d="M5 10 L2.5 16 L7.5 16 Z" stroke="currentColor" strokeWidth="1.2" fill="none" />
      <path d="M27 10 L24.5 16 L29.5 16 Z" stroke={acc} strokeWidth="1.2" fill="none" />
      <path d="M11 28 L21 28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

type WordmarkProps = {
  size?: number;
  showTagline?: boolean;
  className?: string;
};

export function ParaLaiWordmark({ size = 22, showTagline = false, className }: WordmarkProps) {
  return (
    <div
      className={cn("inline-flex items-center gap-2.5", className)}
      style={{ color: "var(--text)" }}
    >
      <ParaLaiMark size={size} />
      <span
        className="font-display leading-none"
        style={{
          fontSize: size * 0.95,
          letterSpacing: "-0.02em",
          fontWeight: 500,
        }}
      >
        para<span style={{ color: "var(--accent-c)" }}>L</span>AI
      </span>
      {showTagline && (
        <span
          className="font-mono uppercase"
          style={{
            fontSize: 10,
            letterSpacing: "0.12em",
            color: "var(--text-faint)",
            marginLeft: 4,
            borderLeft: "1px solid var(--border)",
            paddingLeft: 10,
          }}
        >
          Indian Legal AI
        </span>
      )}
    </div>
  );
}
