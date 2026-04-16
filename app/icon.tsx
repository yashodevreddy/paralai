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
          background: "#0f172a",
          borderRadius: "6px",
          color: "#d97706",
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: "-1px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        p
      </div>
    ),
    { ...size }
  );
}
