import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/* The share card for every page without its own image (Telegram, WhatsApp,
   LinkedIn, X…). Latin text only: the image renderer can't join Persian
   letters, so the Persian name would come out broken. */
export const alt = "sudo studio — Web Design & Development";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/images/logo/sudo-white.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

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
          background: "radial-gradient(circle at 80% 10%, #16424a 0%, #0b0e11 55%)",
          color: "#f3f6f8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={84} height={84} alt="" style={{ objectFit: "contain" }} />
          <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: -1 }}>sudo studio</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
            Web Design & Development
          </div>
          <div style={{ fontSize: 32, color: "#9fb3bb" }}>
            Websites · Online stores · UI/UX · Admin panels · Automation
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#41cddd" }}>
          <span>$ sudo = superuser do</span>
          <span>sudostudio.ir</span>
        </div>
      </div>
    ),
    size,
  );
}
