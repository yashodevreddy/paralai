import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "ParaLAI — AI-Powered Legal Drafting for Indian Lawyers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          background: "#FAF7F0",
          padding: "80px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 72,
              height: 72,
              background: "#6B1D1D",
              borderRadius: "14px",
            }}
          >
            <svg width="46" height="46" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g stroke="#FAF7F0" strokeLinecap="round" strokeLinejoin="round" fill="none">
                <path d="M28 3 L30.5 10 L28 13 L25.5 10 Z" fill="#FAF7F0" strokeWidth="1" />
                <line x1="28" y1="13" x2="28" y2="44" strokeWidth="2" />
                <line x1="11" y1="19" x2="45" y2="19" strokeWidth="2" />
                <path d="M5 26 Q13 34 21 26" strokeWidth="1.6" />
                <path d="M35 26 Q43 34 51 26" strokeWidth="1.6" />
                <path d="M18 44 L38 44 L40 48 L16 48 Z" fill="#FAF7F0" strokeWidth="1.4" />
              </g>
            </svg>
          </div>
          <div
            style={{
              color: "#1A1814",
              fontSize: 40,
              fontWeight: 600,
              letterSpacing: "-1.2px",
              display: "flex",
            }}
          >
            para<span style={{ color: "#6B1D1D" }}>L</span>AI
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              color: "#1A1814",
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-2px",
              maxWidth: "900px",
            }}
          >
            AI-powered legal drafting for Indian lawyers
          </div>
          <div
            style={{
              color: "#5C574D",
              fontSize: 28,
              fontWeight: 400,
              lineHeight: 1.3,
              maxWidth: "860px",
            }}
          >
            Draft, review, and edit documents in minutes — grounded in Indian law.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "12px",
              alignItems: "center",
            }}
          >
            <div
              style={{
                background: "#FBEDED",
                color: "#6B1D1D",
                padding: "10px 18px",
                borderRadius: "999px",
                fontSize: 18,
                fontWeight: 600,
                border: "1px solid #EFBABA",
              }}
            >
              Built for Indian law
            </div>
            <div
              style={{
                background: "transparent",
                color: "#5C574D",
                padding: "10px 18px",
                borderRadius: "999px",
                fontSize: 18,
                fontWeight: 600,
                border: "1px solid #DDD8CE",
              }}
            >
              BNS · BNSS · DPDPA 2023
            </div>
          </div>
          <div
            style={{
              color: "#7A7468",
              fontSize: 20,
              fontWeight: 500,
            }}
          >
            paralai.in
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
