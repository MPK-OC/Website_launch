import { ImageResponse } from "next/og";

export const alt = "Ova Cure: women's health platform for India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Share card shown when the site is pasted into WhatsApp, LinkedIn and so on. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, color: "#ffffff", background: "linear-gradient(160deg, #2a1640 0%, #4a2466 45%, #8a3f7a 78%, #d9799b 100%)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: -2 }}>ova<span style={{ color: "#dcc6fb" }}>cure</span><span style={{ color: "#f283ab" }}>.</span></div>
          <div style={{ display: "flex", width: 150, height: 150, borderRadius: 150, background: "radial-gradient(circle at 35% 30%, #fff0c9 0%, #ff9dbd 45%, #c0447c 100%)" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2 }}>Your cycle, understood.</div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 34, lineHeight: 1.3, color: "#ffd3e2", maxWidth: 940 }}>Cycle tracking, online gynaecologists and women&apos;s health care, made for India.</div>
        </div>
      </div>
    ),
    size,
  );
}
