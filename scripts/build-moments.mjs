// Builds the "Every face" wall: a mosaic of real TWC photos, plus the photos for /moments.
// Usage: node scripts/build-moments.mjs wall|photos|start   (source photos live outside the repo)
// To take someone's photo down: remove its number from PICK, run both steps again, and commit.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC = process.env.MOMENTS_SRC ?? "D:/TWC-photos";
const DAY = `${SRC}/drive-2026-12-25`;
const OUT = "public/images/moments";
const MASTER = `${DAY}/cand/twc25-2.jpg`; // the picture the wall forms
const HI = `${SRC}/hi`; // full-size (5000px) originals of the opening photo and of the picture the wall forms
const START = "24-243"; // the single photo the scroll begins inside

// The hand-picked photos, by year and photo number. Left out on purpose: small children up close, people being
// cared for, and anything with the 2025 banner or photo frame (they show Efe Grace, who did not minister).
const PICK = {
  23: "1 2 3 4 7 10 14 16 19 24 29 30 38 53 54 55 56 58 60 64 68 73 76 78 81 85 87 91 96 98 102 108 110 129 130 132 134 137 138 139 140 142 143 147 161 164 165 168 171 176 177",
  24: "6 8 12 13 18 19 20 21 23 24 26 29 30 31 37 40 43 49 50 52 57 58 60 63 70 71 74 75 78 79 80 83 85 89 91 92 93 94 96 97 99 102 110 111 114 115 117 121 122 125 126 127 130 134 136 138 139 140 141 145 147 149 150 151 152 153 154 155 156 157 158 159 160 161 162 163 164 167 168 172 173 175 178 179 182 183 184 185 186 188 190 192 193 198 199 200 201 203 206 210 211 213 214 215 218 219 220 221 222 223 226 234 240 243 244 247 251 253 255 262 264 265 267 268 269 272 274 278 282 296 299 300 301 306 307 308 309 310 311 312 320 321 324 326 327 329",
  25: "1 2 10 13 17 18 19 20 24 26 28 31 33 35 37 38 39 41 62 63 65 67 69 70 71 72 74 75 80 81 83 84 85 86 87 88 90 98 100 101 102 103 106 107 108 110 112 114 115 116 117 118 119 120 124 125 127 142 143 145 151 152 159 161 162 164 166 168 169 170 172 173 175 177 179 181 182 184 186 187 188 189 191 193 194 195 196 199 200 201 202 203 209 210 211 213 215 216 219 220 221 222 223",
};
const picked = new Set(Object.entries(PICK).flatMap(([y, l]) => l.split(" ").map((n) => `${y}-${n}`)));

const index = JSON.parse(fs.readFileSync(`${SRC}/index.json`, "utf8"));
const all = ["23", "24", "25"]
  .flatMap((y) => index[`twc${y}`].map((p) => ({ id: `${y}-${p.n}`, y, drive: p.id })))
  .filter((p) => picked.has(p.id));

const COLS = 48, ROWS = 48; // 3:2 tiles in a 48x48 grid make a 3:2 picture
const TW = 72, TH = 48; // tile size in the wall image
const CORE = 15, CW = 162, CH = 108; // sharper middle block, used while zoomed in
const LTW = 108, LTH = 72, LCW = 270, LCH = 180; // the same two for large screens
const NEAR = 5, NW = 768, NH = 512; // the photos right around the opening one, sharper still

async function pool(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } }));
  return out;
}

async function wall() {
  const tiles = (await pool(all, 8, async (p) => {
    try {
      const f = `${DAY}/full/${p.drive}.jpg`;
      const big = await sharp(f).resize(CW, CH, { fit: "cover" }).removeAlpha().toColourspace("srgb").raw().toBuffer();
      const raw = { raw: { width: CW, height: CH, channels: 3 } };
      const small = await sharp(big, raw).resize(TW, TH).raw().toBuffer();
      const sig = await sharp(big, raw).resize(3, 2, { fit: "fill" }).raw().toBuffer();
      const mean = [0, 1, 2].map((c) => { let s = 0; for (let i = c; i < small.length; i += 3) s += small[i]; return s / (small.length / 3); });
      return { ...p, big, small, sig, mean, used: 0 };
    } catch { console.log("skipped (unreadable):", p.id); return null; }
  })).filter(Boolean);

  const target = await sharp(MASTER).resize(COLS * 3, ROWS * 2, { fit: "cover" }).modulate({ brightness: 1.12, saturation: 1.1 }).removeAlpha().raw().toBuffer();
  const cellSig = (c, r) => {
    const s = [];
    for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { const i = ((r * 2 + y) * COLS * 3 + c * 3 + x) * 3; s.push(target[i], target[i + 1], target[i + 2]); }
    return s;
  };
  const mid = [COLS / 2, ROWS / 2];
  const grid = new Array(COLS * ROWS).fill(null);
  // Busiest order: random but repeatable, so no corner gets only leftovers.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const order = grid.map((_, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const startCell = mid[1] * COLS + mid[0];
  const first = tiles.find((t) => t.id === START);
  grid[startCell] = first; first.used++;
  const dist = (t, want) => {
    let d = 0;
    for (let k = 0; k < 18; k += 3) d += 0.3 * (t.sig[k] - want[k]) ** 2 + 0.59 * (t.sig[k + 1] - want[k + 1]) ** 2 + 0.11 * (t.sig[k + 2] - want[k + 2]) ** 2;
    return d / 6;
  };
  // Everyone gets a place first: each photo takes the free spot it suits best.
  const wants = grid.map((_, i) => cellSig(i % COLS, (i / COLS) | 0));
  for (const t of tiles) {
    if (t.used) continue;
    let best = -1, bd = Infinity;
    for (let i = 0; i < grid.length; i++) { if (grid[i]) continue; const d = dist(t, wants[i]); if (d < bd) { bd = d; best = i; } }
    grid[best] = t; t.used++;
  }
  // Then the best matches fill the rest.
  for (const cell of order) {
    if (grid[cell]) continue;
    const c = cell % COLS, r = (cell / COLS) | 0, want = cellSig(c, r);
    const near = new Set();
    for (let y = Math.max(0, r - 4); y <= Math.min(ROWS - 1, r + 4); y++) for (let x = Math.max(0, c - 4); x <= Math.min(COLS - 1, c + 4); x++) { const g = grid[y * COLS + x]; if (g) near.add(g); }
    let best = null, bd = Infinity;
    for (const t of tiles) {
      if (near.has(t)) continue;
      const d = dist(t, want) + t.used ** 2 * 260; // spread the photos out
      if (d < bd) { bd = d; best = t; }
    }
    grid[cell] = best; best.used++;
  }

  const paint = async (x0, y0, n, m, w, h, key, amount, file, q) => {
    const W = n * w, H = m * h, buf = Buffer.alloc(W * H * 3);
    for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) {
      const t = grid[(y0 + r) * COLS + x0 + c], want = cellSig(x0 + c, y0 + r);
      const shift = [0, 1, 2].map((k) => ((want[k] + want[k + 3] + want[k + 6] + want[k + 9] + want[k + 12] + want[k + 15]) / 6 - t.mean[k]) * amount);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const s = (y * w + x) * 3, d = ((r * h + y) * W + c * w + x) * 3;
        for (let k = 0; k < 3; k++) buf[d + k] = Math.max(0, Math.min(255, t[key][s + k] + shift[k]));
      }
    }
    await sharp(buf, { raw: { width: W, height: H, channels: 3 } }).avif({ quality: q, effort: 3, chromaSubsampling: "4:4:4" }).toFile(`${OUT}/${file}`);
    console.log(file, W, H, (fs.statSync(`${OUT}/${file}`).size / 1024) | 0, "KB");
  };
  fs.mkdirSync(OUT, { recursive: true });
  await paint(0, 0, COLS, ROWS, TW, TH, "small", 0.62, "wall.avif", 58);
  const o = (CORE - 1) / 2;
  await paint(mid[0] - o, mid[1] - o, CORE, CORE, CW, CH, "big", 0.3, "core.avif", 62);
  await pool(tiles.filter((t) => t.used), 6, async (t) => {
    const f = `${DAY}/full/${t.drive}.jpg`;
    t.large = await sharp(f).resize(LCW, LCH, { fit: "cover" }).removeAlpha().toColourspace("srgb").raw().toBuffer();
    t.mid = await sharp(t.large, { raw: { width: LCW, height: LCH, channels: 3 } }).resize(LTW, LTH).raw().toBuffer();
  });
  await paint(0, 0, COLS, ROWS, LTW, LTH, "mid", 0.62, "wall-large.avif", 58);
  await paint(mid[0] - o, mid[1] - o, CORE, CORE, LCW, LCH, "large", 0.3, "core-large.avif", 60);
  const o2 = (NEAR - 1) / 2;
  for (let r = -o2; r <= o2; r++) for (let c = -o2; c <= o2; c++) {
    const t = grid[(mid[1] + r) * COLS + mid[0] + c];
    t.near ??= await sharp(`${DAY}/big/${t.id}.jpg`).resize(NW, NH, { fit: "cover" }).removeAlpha().toColourspace("srgb").raw().toBuffer();
  }
  await paint(mid[0] - o2, mid[1] - o2, NEAR, NEAR, NW, NH, "near", 0.3, "near.avif", 64);
  await sharp(`${HI}/25-2.jpg`).resize(3000, 2000, { fit: "cover" }).modulate({ brightness: 1.08 }).avif({ quality: 64 }).toFile(`${OUT}/master.avif`);
  console.log("photos in the wall:", tiles.filter((t) => t.used).length, "of", tiles.length, "| most used:", Math.max(...tiles.map((t) => t.used)));
}

async function photos() {
  fs.mkdirSync(`${OUT}/t`, { recursive: true });
  fs.mkdirSync(`${OUT}/f`, { recursive: true });
  const keep = new Set(all.map((p) => `${p.id}.webp`));
  for (const d of ["t", "f"]) for (const f of fs.readdirSync(`${OUT}/${d}`)) if (!keep.has(f)) fs.unlinkSync(path.join(OUT, d, f));
  const list = (await pool(all, 6, async (p) => {
    const src = `${DAY}/big/${p.id}.jpg`, f = `${OUT}/f/${p.id}.webp`, t = `${OUT}/t/${p.id}.webp`;
    try {
      if (!fs.existsSync(f)) await sharp(src).resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true }).webp({ quality: 76 }).toFile(f);
      if (!fs.existsSync(t)) await sharp(src).resize(540, 360, { fit: "cover", position: "attention" }).webp({ quality: 72 }).toFile(t);
      const m = await sharp(f).metadata();
      return [p.id, m.width, m.height];
    } catch { console.log("missing:", p.id); return null; }
  })).filter(Boolean);
  fs.writeFileSync("src/data/moments.json", JSON.stringify(list));
  // The opening photo fills the whole screen, so it gets a larger file of its own.
  await openingPhoto();
  console.log("photos ready:", list.length);
}

async function openingPhoto() {
  await sharp(`${HI}/${START}.jpg`).resize(3840, 2560, { fit: "cover" }).avif({ quality: 70 }).toFile(`${OUT}/start.avif`);
}

if (process.argv[2] === "photos") await photos();
else if (process.argv[2] === "start") await openingPhoto();
else await wall();
