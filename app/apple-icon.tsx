import { ImageResponse } from "next/og";

export const runtime = "edge";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: "#6B1D1D",
          borderRadius: "36px",
        }}
      >
        <svg
          width="120"
          height="120"
          viewBox="0 0 56 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g stroke="#FAF7F0" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M28 3 L30.5 10 L28 13 L25.5 10 Z" fill="#FAF7F0" strokeWidth="1" />
            <line x1="28" y1="13" x2="28" y2="44" strokeWidth="2" />
            <line x1="11" y1="19" x2="45" y2="19" strokeWidth="2" />
            <line x1="13" y1="19" x2="11" y2="26" strokeWidth="1.1" />
            <line x1="13" y1="19" x2="15" y2="26" strokeWidth="1.1" />
            <line x1="43" y1="19" x2="41" y2="26" strokeWidth="1.1" />
            <line x1="43" y1="19" x2="45" y2="26" strokeWidth="1.1" />
            <path d="M5 26 Q13 34 21 26" strokeWidth="1.6" />
            <path d="M35 26 Q43 34 51 26" strokeWidth="1.6" />
            <path d="M18 44 L38 44 L40 48 L16 48 Z" fill="#FAF7F0" strokeWidth="1.4" />
            <line x1="14" y1="36" x2="23" y2="31" strokeWidth="1" opacity="0.55" />
            <line x1="33" y1="31" x2="42" y2="36" strokeWidth="1" opacity="0.55" />
          </g>
        </svg>
      </div>
    ),
    { ...size }
  );
}
