import { ImageResponse } from "next/og";

export const runtime = "edge";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: "6px",
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 56 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g stroke="#FAF7F0" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M28 3 L30.5 10 L28 13 L25.5 10 Z" fill="#FAF7F0" strokeWidth="1" />
            <line x1="28" y1="13" x2="28" y2="44" strokeWidth="2.4" />
            <line x1="11" y1="19" x2="45" y2="19" strokeWidth="2.4" />
            <path d="M5 26 Q13 34 21 26" strokeWidth="2" />
            <path d="M35 26 Q43 34 51 26" strokeWidth="2" />
            <path d="M18 44 L38 44 L40 48 L16 48 Z" fill="#FAF7F0" strokeWidth="1.6" />
          </g>
        </svg>
      </div>
    ),
    { ...size }
  );
}
