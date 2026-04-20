import { cn } from "@/lib/utils";

type MarkProps = {
  size?: number;
  accentColor?: string;
  className?: string;
};

// Scales of justice with AI motion accents. Tints with --accent-c so it
// adopts the oxblood (light) / soft terracotta (dark) editorial palette.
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
      <g stroke={acc} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* spearhead finial */}
        <path d="M28 3 L30.5 10 L28 13 L25.5 10 Z" fill={acc} strokeWidth={1} />
        {/* central post */}
        <line x1="28" y1="13" x2="28" y2="44" strokeWidth={2} />
        {/* horizontal beam */}
        <line x1="11" y1="19" x2="45" y2="19" strokeWidth={2} />
        {/* chains */}
        <line x1="13" y1="19" x2="11" y2="26" strokeWidth={1.1} />
        <line x1="13" y1="19" x2="15" y2="26" strokeWidth={1.1} />
        <line x1="43" y1="19" x2="41" y2="26" strokeWidth={1.1} />
        <line x1="43" y1="19" x2="45" y2="26" strokeWidth={1.1} />
        {/* pans (shallow bowls) */}
        <path d="M5 26 Q13 34 21 26" strokeWidth={1.6} />
        <path d="M35 26 Q43 34 51 26" strokeWidth={1.6} />
        {/* base plate */}
        <path d="M18 44 L38 44 L40 48 L16 48 Z" fill={acc} strokeWidth={1.4} />
        {/* AI motion accents through the base */}
        <line x1="14" y1="36" x2="23" y2="31" strokeWidth={1} opacity={0.55} />
        <line x1="33" y1="31" x2="42" y2="36" strokeWidth={1} opacity={0.55} />
        <line x1="19" y1="41" x2="26" y2="37" strokeWidth={1} opacity={0.35} />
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
        className="leading-none"
        style={{
          fontSize: size * 0.95,
          letterSpacing: "-0.03em",
          fontWeight: 600,
        }}
      >
        para<span style={{ color: "var(--accent-c)" }}>L</span>AI
      </span>
      {showTagline && (
        <span
          className="uppercase"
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
