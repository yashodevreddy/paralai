import { cn } from "@/lib/utils";

type MarkProps = {
  size?: number;
  accentColor?: string;
  className?: string;
};

// Pilcrow (¶) — the paragraph mark. More distinctive than generic scales,
// sits flush with the "paraLAI" wordmark, and doubles down on the editorial
// thesis (legal text is paragraphs; paragraphs have a mark).
export function ParaLaiMark({ size = 22, accentColor, className }: MarkProps) {
  const acc = accentColor ?? "var(--accent-c)";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden
      className={className}
    >
      <g fill={acc} fillRule="evenodd" transform="translate(4 0)">
        <rect x="32" y="8" width="6" height="42" />
        <rect x="14" y="8" width="6" height="42" />
        <path d="M14 8 h20 a11 11 0 0 1 0 22 h-14 v-6 h14 a5 5 0 0 0 0 -10 h-20 z" />
      </g>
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
