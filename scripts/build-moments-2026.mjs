// Makes the "Find yourself" files for The Altar from the 2026 album photos, and puts them in src/data/moments.json.
// Run from the project folder: node scripts/build-moments-2026.mjs   (safe to run again)
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

// Where the small tile starts on an upright photo (0 = top of the photo), chosen by eye so that faces are never cut off.
const top = {
  "eternity-13": 0.08, "eternity-06": 0.22, "eternity-12": 0.36, "eternity-01": 0.24, "eternity-16": 0.25, "eternity-11": 0.3, "eternity-09": 0.26, "eternity-05": 0.24, "eternity-10": 0.2, "eternity-02": 0.24,
  "isaiah-01": 0.26, "isaiah-04": 0.12, "isaiah-07": 0.16, "isaiah-02": 0.24, "isaiah-06": 0.2,
  "teye-09": 0.06, "teye-02": 0.1, "teye-11": 0.15, "teye-03": 0.24, "teye-07": 0.22,
  "peprah-06": 0.28, "peprah-01": 0.25, "peprah-08": 0.25, "peprah-04": 0.35,
  "enuonyam-01": 0.2, "enuonyam-07": 0.15, "enuonyam-03": 0.34, "enuonyam-04": 0.17, "enuonyam-11": 0.05,
  "joa-01": 0.16, "joa-04": 0.18, "joa-07": 0.22,
  "bentil-01": 0.1, "bentil-05": 0.33, "bentil-10": 0.2,
  "kuffour-02": 0.27, "kuffour-03": 0.05, "kuffour-04": 0.25, "kuffour-06": 0.27, "kuffour-10": 0.2,
  "newton-09": 0.25, "newton-05": 0.3, "newton-07": 0.35, "newton-02": 0.25, "newton-10": 0.3,
  "stevebryte-02": 0.08, "stevebryte-01": 0.05,
};

const album = readFileSync("src/data/albums.ts", "utf8");
const files = [...new Set([...album.matchAll(/\bp\("([^"]+)"/g)].map((m) => m[1]))];
const made = await Promise.all(
  files.map(async (f) => {
    const src = `public/images/albums/2026/${f}.jpg`;
    const { width, height } = await sharp(src).metadata();
    const tile = Math.min(height, Math.round(width / 1.5));
    const from = Math.min(height - tile, Math.round(height * (top[f] ?? 0.2)));
    await sharp(src).extract(height > width ? { left: 0, top: from, width, height: tile } : { left: 0, top: 0, width, height }).resize(540, 360, { fit: "cover" }).webp({ quality: 78 }).toFile(`public/images/moments/t/26-${f}.webp`);
    await sharp(src).webp({ quality: 82 }).toFile(`public/images/moments/f/26-${f}.webp`);
    return [`26-${f}`, width, height];
  }),
);
const others = JSON.parse(readFileSync("src/data/moments.json", "utf8")).filter((m) => !m[0].startsWith("26-"));
writeFileSync("src/data/moments.json", JSON.stringify([...made, ...others]));
console.log(`${made.length} photos from The Altar`);
