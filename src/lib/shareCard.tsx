import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { type Edition, ordinal } from "@/data/editions";
import { hoursOf } from "@/lib/ministers";

// Turns a file in /public into a data URL the image renderer can draw. Missing file = no image.
async function asset(path: string): Promise<string | null> {
  if (!path.startsWith("/")) return null;
  try {
    const buf = await readFile(join(process.cwd(), "public", path));
    const type = path.endsWith(".png") ? "image/png" : "image/jpeg";
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

const NAVY = "#070B3A";
const SKY = "#7DD3FC";
const GOLD = "#F5B700";

/**
 * Picture cards for sharing:
 *  - "link": 1200×630, what WhatsApp / Facebook / X show when an edition's link is pasted
 *  - "status": 1080×1920, the "I was there" recap card for a WhatsApp status or Instagram story
 */
export async function editionCard(e: Edition, variant: "link" | "status") {
  const [flyer, logo] = await Promise.all([asset(e.flyer), asset("/images/brand/logo.png")]);
  const hours = hoursOf(e.time);
  const ministers = e.ministers.length + e.alsoMinistering.length;
  const status = variant === "status";
  const size = status ? { width: 1080, height: 1920 } : { width: 1200, height: 630 };
  const tag = `TWC'${String(e.year).slice(2)}`;

  const stats = [
    hours ? `${hours % 1 ? hours : Math.round(hours)} hours of worship` : null,
    ministers ? `${ministers} ministers` : null,
    `${ordinal(e.number)} convocation`,
  ].filter(Boolean) as string[];

  return new ImageResponse(
    status ? (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: NAVY, color: "white", position: "relative" }}>
        {flyer && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={flyer} alt="" width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 1920, objectFit: "cover", opacity: 0.22, filter: "blur(6px)" }} />
        )}
        <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 1920, display: "flex", backgroundImage: "linear-gradient(180deg, rgba(7,11,58,0.6) 0%, rgba(7,11,58,0.82) 45%, rgba(7,11,58,1) 85%)" }} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "140px 80px 0", position: "relative", flex: 1 }}>
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" width={348} height={230} style={{ width: 348, height: 230 }} />
          )}
          <div style={{ marginTop: 160, fontSize: 48, letterSpacing: 10, color: SKY, textTransform: "uppercase", display: "flex" }}>I was there</div>
          <div style={{ marginTop: 30, fontSize: 150, lineHeight: 1, textAlign: "center", display: "flex" }}>{e.theme}</div>
          <div style={{ marginTop: 30, fontSize: 46, color: GOLD, display: "flex" }}>
            {tag} · {e.scripture}
          </div>
          <div style={{ marginTop: 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
            {stats.map((s) => (
              <div key={s} style={{ fontSize: 54, display: "flex" }}>
                {s}
              </div>
            ))}
          </div>
          <div style={{ marginTop: "auto", marginBottom: 120, fontSize: 40, color: "rgba(255,255,255,0.75)", display: "flex" }}>Many churches. One Name.</div>
        </div>
      </div>
    ) : (
      <div style={{ width: "100%", height: "100%", display: "flex", background: NAVY, color: "white" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 64px", flex: 1 }}>
          <div style={{ fontSize: 28, letterSpacing: 6, color: SKY, textTransform: "uppercase", display: "flex" }}>
            {ordinal(e.number)} convocation · {e.year}
          </div>
          <div style={{ marginTop: 18, fontSize: 92, lineHeight: 1.02, display: "flex" }}>{e.theme}</div>
          <div style={{ marginTop: 18, fontSize: 34, color: GOLD, display: "flex" }}>{e.scripture}</div>
          <div style={{ marginTop: 36, fontSize: 28, color: "rgba(255,255,255,0.8)", display: "flex" }}>{stats.join("  ·  ")}</div>
          <div style={{ marginTop: 48, fontSize: 26, color: "rgba(255,255,255,0.6)", display: "flex" }}>The Worship Convocation</div>
        </div>
        {flyer && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={flyer} alt="" width={420} height={630} style={{ width: 420, height: 630, objectFit: "cover", objectPosition: "top" }} />
        )}
      </div>
    ),
    size,
  );
}
