"use client";

import { useEffect, useRef, useState } from "react";

// Makes a personal invitation card (1080×1920, WhatsApp/Instagram status size) entirely in the browser.
// Nothing is uploaded: the name and photo never leave the visitor's phone.
export type InviteEvent = {
  heading: string; // e.g. "The Altar" or "The Worship Convocation"
  lines: string[]; // date, venue... (may be empty when the next date isn't announced)
  upcoming: boolean;
};

const W = 1080;
const H = 1920;
const BG = "/images/hero/worship-lights.jpg";
const LOGO = "/images/brand/logo.png";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s;
  const sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

// Largest font size (down to `min`) at which the text fits in `max` pixels.
function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, start: number, min: number, max: number) {
  let px = start;
  ctx.font = font(px);
  while (px > min && ctx.measureText(text).width > max) {
    px -= 4;
    ctx.font = font(px);
  }
  return px;
}

export function InviteMaker({ event, url }: { event: InviteEvent; url: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);

  useEffect(() => {
    try {
      const f = new File([new Blob(["x"], { type: "image/png" })], "x.png", { type: "image/png" });
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser-only state after the page loads
      setCanShareFiles(!!navigator.canShare?.({ files: [f] }));
    } catch {}
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;

      const css = getComputedStyle(document.documentElement);
      const serif = `${css.getPropertyValue("--font-eb-garamond").trim() || "Georgia"}, Georgia, serif`;
      const sans = `${css.getPropertyValue("--font-dm-sans").trim() || "system-ui"}, system-ui, sans-serif`;
      await Promise.all([document.fonts.load(`600 100px ${serif}`), document.fonts.load(`700 40px ${sans}`)]).catch(() => {});
      const [bg, logo, face] = await Promise.all([loadImage(BG), loadImage(LOGO), photo ? loadImage(photo) : Promise.resolve(null)]);
      if (cancelled) return;

      // Background: worship photo under a deep navy wash.
      ctx.fillStyle = "#050d2e";
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.55;
      cover(ctx, bg, 0, 0, W, H);
      ctx.globalAlpha = 1;
      const wash = ctx.createLinearGradient(0, 0, 0, H);
      wash.addColorStop(0, "rgba(5,13,46,0.55)");
      wash.addColorStop(0.45, "rgba(6,18,63,0.75)");
      wash.addColorStop(1, "rgba(5,13,46,0.97)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, W, H);
      const glow = ctx.createRadialGradient(W / 2, 260, 0, W / 2, 260, 520);
      glow.addColorStop(0, "rgba(43,155,244,0.35)");
      glow.addColorStop(1, "rgba(43,155,244,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, 800);

      // Logo
      const lw = 440;
      const lh = (logo.height / logo.width) * lw;
      ctx.drawImage(logo, (W - lw) / 2, 130, lw, lh);

      let y = 130 + lh + 90;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";

      // Optional photo in a gold ring
      if (face) {
        const r = 200;
        const cy = y + r;
        ctx.save();
        ctx.beginPath();
        ctx.arc(W / 2, cy, r, 0, Math.PI * 2);
        ctx.clip();
        cover(ctx, face, W / 2 - r, cy - r, r * 2, r * 2);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(W / 2, cy, r + 10, 0, Math.PI * 2);
        ctx.lineWidth = 12;
        ctx.strokeStyle = "#f5a623";
        ctx.stroke();
        y = cy + r + 130;
      } else {
        y += 260;
      }

      // "<Name> is going to" / "<Name> invites you to"
      const who = name.trim() || "Your name";
      ctx.fillStyle = "#ffffff";
      fit(ctx, who, (px) => `600 ${px}px ${serif}`, 120, 56, 920);
      ctx.fillText(who, W / 2, y);
      y += 80;
      ctx.fillStyle = "#ffbe4d";
      ctx.font = `700 40px ${sans}`;
      ctx.letterSpacing = "10px";
      ctx.fillText(event.upcoming ? "IS GOING TO" : "INVITES YOU TO", W / 2, y);
      ctx.letterSpacing = "0px";
      y += 150;

      // Event heading
      ctx.fillStyle = "#ffffff";
      const hp = fit(ctx, event.heading, (px) => `600 ${px}px ${serif}`, 150, 70, 960);
      ctx.fillText(event.heading, W / 2, y);
      y += Math.round(hp * 0.35) + 40;

      // Gold rule
      ctx.fillStyle = "#f5a623";
      ctx.fillRect(W / 2 - 60, y, 120, 6);
      y += 90;

      // Details
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      for (const line of event.lines) {
        fit(ctx, line, (px) => `500 ${px}px ${sans}`, 46, 30, 940);
        ctx.fillText(line, W / 2, y);
        y += 70;
      }

      // Call to action
      y = Math.max(y + 60, H - 360);
      ctx.fillStyle = "#ffffff";
      ctx.font = `italic 600 76px ${serif}`;
      ctx.fillText("Come with me.", W / 2, y);

      // Footer pill with the website
      const pill = url.replace(/^https?:\/\//, "");
      ctx.font = `700 40px ${sans}`;
      const pw = ctx.measureText(pill).width + 100;
      const py = H - 220;
      ctx.fillStyle = "#2b9bf4";
      ctx.beginPath();
      ctx.roundRect((W - pw) / 2, py, pw, 96, 48);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(pill, W / 2, py + 62);
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = `600 32px ${sans}`;
      ctx.fillText("Free entry · All are welcome", W / 2, H - 70);
    })();
    return () => {
      cancelled = true;
    };
  }, [name, photo, event, url]);

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(URL.createObjectURL(file));
  }

  async function getFile() {
    const blob = await new Promise<Blob | null>((r) => canvasRef.current?.toBlob(r, "image/png"));
    if (!blob) throw new Error("Could not create the image");
    const slug = (name.trim() || "my").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return new File([blob], `twc-invite-${slug}.png`, { type: "image/png" });
  }

  async function share() {
    setBusy(true);
    try {
      const file = await getFile();
      await navigator.share({ files: [file], text: `Come with me to The Worship Convocation! ${url}/events` });
    } catch {
      // cancelled or unsupported: nothing to do
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    setBusy(true);
    try {
      const file = await getFile();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } finally {
      setBusy(false);
    }
  }

  const waText = encodeURIComponent(`Come with me to The Worship Convocation! ${url}/events`);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-start">
      <div className="max-w-xl">
        <label className="block">
          <span className="font-display text-sm font-bold text-navy-950">Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 40))}
            placeholder="e.g. Selorm"
            autoComplete="given-name"
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-lg outline-none focus:border-royal-600 focus:ring-2 focus:ring-royal-600/20"
          />
        </label>
        <label className="mt-6 block">
          <span className="font-display text-sm font-bold text-navy-950">Your photo (optional)</span>
          <input
            type="file"
            accept="image/*"
            onChange={onPhoto}
            className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-navy-950 file:px-5 file:py-2.5 file:font-bold file:text-white"
          />
          <span className="mt-2 block text-sm text-slate-500">Your name and photo stay on your phone. Nothing is uploaded.</span>
        </label>
        {photo && (
          <button type="button" onClick={() => setPhoto(null)} className="mt-2 text-sm font-semibold text-royal-700">
            Remove photo
          </button>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {canShareFiles && (
            <button type="button" onClick={share} disabled={busy} className="btn-primary">
              Share to WhatsApp / Instagram
            </button>
          )}
          <button type="button" onClick={download} disabled={busy} className={canShareFiles ? "btn-ghost" : "btn-primary"}>
            Download image
          </button>
          <a href={`https://wa.me/?text=${waText}`} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            Send the link on WhatsApp
          </a>
        </div>
        <p className="mt-4 text-sm text-slate-500">Tip: post it on your WhatsApp status and tag a friend who needs to be there.</p>
      </div>

      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="mx-auto w-full max-w-[300px] rounded-3xl shadow-2xl ring-1 ring-slate-200 sm:max-w-[340px]"
        aria-label="Preview of your invitation card"
      />
    </div>
  );
}
