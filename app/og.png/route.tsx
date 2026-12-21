import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
import { ogSize as size } from "@/lib/og";

export const dynamic = "force-static";

// The social-preview image, one for every language. A route (not opengraph-image.tsx) so the static export writes
// out/og.png with an extension, which GitHub Pages serves as image/png.

export function GET() {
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
          background: "linear-gradient(180deg, #0a1024 0%, #101c3f 55%, #1a2c57 100%)",
          color: "#ffffff",
          backgroundImage:
            "radial-gradient(circle at 78% 45%, rgba(79,216,255,0.35), transparent 45%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "flex-end", justifyContent: "flex-end", padding: 10 }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: "#4fd8ff" }} />
          </div>
          <div style={{ fontSize: 30, letterSpacing: -0.5 }}>MoukhlijMatExtract</div>
          <div style={{ marginLeft: "auto", fontSize: 22, color: "#f3e68c", fontFamily: "monospace" }}>{`v${site.version}`}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 70, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
            Solid-state battery data, read from the literature — not by hand.
          </div>
          <div style={{ marginTop: 28, fontSize: 28, color: "rgba(255,255,255,0.72)", maxWidth: 960 }}>
            Extract · Rank · Classify — solid electrolytes, cathodes and anodes. Open source, measured, reproducible.
          </div>
        </div>
        <div style={{ display: "flex", gap: 40, fontSize: 22, color: "rgba(255,255,255,0.55)" }}>
          <span>LS2ME · Multidisciplinary Faculty of Khouribga · Sultan Moulay Slimane University (USMS)</span>
          <span>AGPL-3.0</span>
          <span>Python 3.11+</span>
        </div>
      </div>
    ),
    size,
  );
}
