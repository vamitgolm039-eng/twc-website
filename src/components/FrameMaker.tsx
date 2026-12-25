"use client";

import { useEffect, useRef, useState } from "react";

// Puts a TWC frame on the visitor's own photo (1080×1350, Instagram portrait). Everything happens on their phone.
export type FrameEdition = { label: string; theme: string; tag: string };

const W = 1080;
const H = 1350;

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
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 3, sw, sh, x, y, w, h);
}

export function FrameMaker({ editions }: { editions: FrameEdition[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [pick, setPick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const ed = editions[pick];

  useEffect(() => {
    try {
      const f = new File([new Blob(["x"], { type: "image/png" })], "x.png", { type: "image/png" });
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser-only state after the page loads
      setCanShare(!!navigator.canShare?.({ files: [f] }));
    } catch {}
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;
      const css = getComputedStyle(document.documentElement);
      const serif = `${css.getPropertyValue("--font-eb-garamond").trim() || "Georgia"}, Georgia, serif`;
      const sans = `${css.getPropertyValue("--font-dm-sans").trim() || "system-ui"}, system-ui, sans-serif`;
      await Promise.all([document.fonts.load(`600 100px ${serif}`), document.fonts.load(`700 40px ${sans}`)]).catch(() => {});
      const [logo, img] = await Promise.all([loadImage("/images/brand/logo.png"), loadImage(photo ?? "/images/hero/worship-lights.jpg")]);
      if (cancelled) return;

      ctx.fillStyle = "#050d2e";
      ctx.fillRect(0, 0, W, H);
      cover(ctx, img, 0, 0, W, H);
      if (!photo) {
        ctx.fillStyle = "rgba(5,13,46,0.55)";
        ctx.fillRect(0, 0, W, H);
      }

      // Soft navy fade at the bottom for the words
      const fade = ctx.createLinearGradient(0, H * 0.55, 0, H);
      fade.addColorStop(0, "rgba(5,13,46,0)");
      fade.addColorStop(0.55, "rgba(5,13,46,0.82)");
      fade.addColorStop(1, "rgba(5,13,46,0.97)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, H * 0.55, W, H * 0.45);

      // Gold frame
      ctx.strokeStyle = "#f5a623";
      ctx.lineWidth = 10;
      ctx.strokeRect(36, 36, W - 72, H - 72);

      // Logo badge
      const lw = 230;
      const lh = (logo.height / logo.width) * lw;
      ctx.drawImage(logo, 72, 72, lw, lh);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffbe4d";
      ctx.font = `700 36px ${sans}`;
      ctx.letterSpacing = "12px";
      ctx.fillText("I WAS AT", W / 2, H - 330);
      ctx.letterSpacing = "0px";

      ctx.fillStyle = "#ffffff";
      let px = 132;
      ctx.font = `600 ${px}px ${serif}`;
      while (px > 60 && ctx.measureText(ed.theme).width > W - 180) {
        px -= 6;
        ctx.font = `600 ${px}px ${serif}`;
      }
      ctx.fillText(ed.theme, W / 2, H - 200);

      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = `700 34px ${sans}`;
      ctx.fillText(ed.tag, W / 2, H - 120);
    })();
    return () => {
      cancelled = true;
    };
  }, [photo, ed]);

  async function getFile() {
    const blob = await new Promise<Blob | null>((r) => canvasRef.current?.toBlob(r, "image/jpeg", 0.92));
    if (!blob) throw new Error("Could not create the image");
    return new File([blob], `twc-${ed.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`, { type: "image/jpeg" });
  }

  async function share() {
    setBusy(true);
    try {
      await navigator.share({ files: [await getFile()], text: "I was at The Worship Convocation 🙌" });
    } catch {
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

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-start">
      <div className="max-w-xl">
        <label className="block">
          <span className="font-display text-sm font-bold text-navy-950">1. Choose your photo</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setPhoto(URL.createObjectURL(f));
            }}
            className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-navy-950 file:px-5 file:py-2.5 file:font-bold file:text-white"
          />
          <span className="mt-2 block text-sm text-slate-500">Your photo stays on your phone. Nothing is uploaded.</span>
        </label>
        <label className="mt-6 block">
          <span className="font-display text-sm font-bold text-navy-950">2. Which convocation?</span>
          <select value={pick} onChange={(e) => setPick(Number(e.target.value))} className="field mt-2">
            {editions.map((e, i) => (
              <option key={e.label} value={i}>{e.label}</option>
            ))}
          </select>
        </label>
        <div className="mt-8 flex flex-wrap gap-3">
          {canShare && (
            <button type="button" onClick={share} disabled={busy || !photo} className="btn-primary">
              Share to WhatsApp / Instagram
            </button>
          )}
          <button type="button" onClick={download} disabled={busy || !photo} className={canShare ? "btn-ghost" : "btn-primary"}>
            Download photo
          </button>
        </div>
        {!photo && <p className="mt-3 text-sm text-slate-500">Choose a photo to save or share it.</p>}
      </div>
      <canvas ref={canvasRef} width={W} height={H} className="mx-auto w-full max-w-[340px] rounded-2xl shadow-2xl ring-1 ring-slate-200 sm:max-w-[400px]" aria-label="Preview of your framed photo" />
    </div>
  );
}
