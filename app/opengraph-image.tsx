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
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          padding: "80px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              background: "#d97706",
              borderRadius: "12px",
              color: "#0f172a",
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: "-2px",
            }}
          >
            p
          </div>
          <div
            style={{
              color: "#f1f5f9",
              fontSize: 36,
              fontWeight: 700,
              letterSpacing: "-1px",
            }}
          >
            ParaLAI
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              color: "#f8fafc",
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-2px",
              maxWidth: "900px",
            }}
          >
            AI-powered legal drafting for Indian lawyers
          </div>
          <div
            style={{
              color: "#cbd5e1",
              fontSize: 28,
              fontWeight: 400,
              lineHeight: 1.3,
              maxWidth: "800px",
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
                background: "#fef3c7",
                color: "#92400e",
                padding: "8px 16px",
                borderRadius: "999px",
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              Built for Indian law
            </div>
            <div
              style={{
                background: "rgba(217, 119, 6, 0.15)",
                color: "#fbbf24",
                padding: "8px 16px",
                borderRadius: "999px",
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              BNS · BNSS · DPDPA 2023
            </div>
          </div>
          <div
            style={{
              color: "#94a3b8",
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
