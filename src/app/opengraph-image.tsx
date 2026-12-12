import { ImageResponse } from "next/og";
import { MARK } from "@/components/redesign/BoxMark";

/* The link preview for every page that has no picture of its own
   (Telegram, WhatsApp, LinkedIn, X, Google Discover…). */
export const alt = "sudo studio — Web Design & Development";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "radial-gradient(circle at 80% 10%, #16323a 0%, #0b0e12 55%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <svg width="120" height="120" viewBox="0 0 112 112">
            <path d={MARK.top} fill="#ffffff" />
            <path d={MARK.bottom} fill="#ffffff" />
            <path d={MARK.pixel} fill={MARK.cyan} />
          </svg>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700, letterSpacing: -1 }}>sudo studio</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            Websites, stores & software —
          </div>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, color: MARK.cyan }}>
            designed and built end to end.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#8d97a4" }}>
          <div style={{ display: "flex" }}>$ sudo build --your-idea</div>
          <div style={{ display: "flex" }}>Web design · Development · E-commerce</div>
        </div>
      </div>
    ),
    size,
  );
}
