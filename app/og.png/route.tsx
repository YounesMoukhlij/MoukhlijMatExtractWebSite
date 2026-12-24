import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
import { ogSize as size } from "@/lib/og";

export const dynamic = "force-static";

// The social-preview image, one for every language. A route (not opengraph-image.tsx) so the static export writes
// out/og.png with an extension, which GitHub Pages serves as image/png.

const mark = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), "brand", "mme-mark-on-dark.svg")).toString("base64")}`;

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
          color: "#ffffff",
          backgroundImage:
            "radial-gradient(circle at 78% 45%, rgba(93,127,201,0.35), rgba(93,127,201,0) 45%), linear-gradient(180deg, #0a1024 0%, #101c3f 55%, #1a2c57 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <img src={mark} width={72} height={72} alt="" />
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
        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 22, color: "rgba(255,255,255,0.55)" }}>
          <span>LS2ME · Multidisciplinary Faculty of Khouribga · Sultan Moulay Slimane University (USMS)</span>
          <span>AGPL-3.0 · Python 3.11+</span>
        </div>
      </div>
    ),
    size,
  );
}
