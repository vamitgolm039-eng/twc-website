"use client";

import { useRef, useState } from "react";
import { baseType, type UploadKind } from "@/lib/testimony-upload";
import { TestimonyRecorder } from "./TestimonyRecorder";
import { useSubmit } from "./useSubmit";

const ways = [
  { id: "text", label: "Write it" },
  { id: "audio", label: "Audio" },
  { id: "video", label: "Video" },
] as const;

/** Sends the recording to private storage and reports progress. Returns where it was saved. */
async function uploadRecording(kind: UploadKind, file: Blob, onProgress: (pct: number) => void): Promise<string> {
  const type = baseType(file.type);
  const res = await fetch("/api/testimony/upload", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind, type, size: file.size }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "We couldn't start the upload. Please try again.");
  await new Promise<void>((done, stop) => {
    const failed = () => stop(new Error("The upload stopped. Please check your internet and try again."));
    const x = new XMLHttpRequest();
    x.open("PUT", json.url);
    x.setRequestHeader("content-type", type);
    x.setRequestHeader("apikey", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "");
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    x.onload = () => (x.status < 300 ? done() : failed());
    x.onerror = failed;
    x.send(file);
  });
  return json.path;
}

export function TestimonyForm({ years }: { years: number[] }) {
  const { state, error, submit, reset } = useSubmit("/api/testimony");
  const [way, setWay] = useState<(typeof ways)[number]["id"]>("text");
  const [file, setFile] = useState<Blob | null>(null);
  const [progress, setProgress] = useState(0);
  const [missing, setMissing] = useState("");
  const sent = useRef<{ file: Blob; path: string } | null>(null); // so a second try doesn't upload twice

  function send(e: React.FormEvent<HTMLFormElement>) {
    if (way === "text") return submit(e);
    if (!file) {
      e.preventDefault();
      return setMissing(`Please record or choose your ${way} first.`);
    }
    setMissing("");
    setProgress(0);
    return submit(e, async () => {
      if (sent.current?.file !== file) sent.current = { file, path: await uploadRecording(way, file, setProgress) };
      return { upload: sent.current.path };
    });
  }

  function again() {
    setFile(null);
    setWay("text");
    reset();
  }

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-sky-400/40 bg-sky-100 p-6 text-navy-950">
        <h3 className="text-xl font-extrabold">Thank you for sharing! 🙌</h3>
        <p className="mt-2">Your testimony has been received. Once the team has approved it, it will appear on this page.</p>
        <button type="button" onClick={again} className="btn-ghost mt-4">Share another</button>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="t-name" className="label">Your name *</label>
        <input id="t-name" name="name" required maxLength={80} autoComplete="name" className="field" />
        <p className="mt-1.5 text-xs text-slate-500">Shown with your testimony. First name is fine.</p>
      </div>
      <div>
        <label htmlFor="t-email" className="label">Email *</label>
        <input id="t-email" name="email" type="email" required autoComplete="email" className="field" />
        <p className="mt-1.5 text-xs text-slate-500">Never shown. Only so we can reach you.</p>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="t-edition" className="label">Which convocation?</label>
        <select id="t-edition" name="edition" defaultValue="" className="field">
          <option value="">Not tied to one convocation</option>
          {years.map((y) => (
            <option key={y} value={y}>TWC {y}</option>
          ))}
        </select>
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="label">How would you like to share? *</legend>
        <div className="grid grid-cols-3 gap-2">
          {ways.map((w) => (
            <label
              key={w.id}
              className={`cursor-pointer rounded-xl border-2 px-2 py-3 text-center text-sm font-bold transition-colors focus-within:ring-2 focus-within:ring-sky-400 ${way === w.id ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 text-navy-900 hover:border-navy-900"}`}
            >
              <input
                type="radio"
                name="way"
                value={w.id}
                checked={way === w.id}
                disabled={state === "loading"}
                onChange={() => {
                  setWay(w.id);
                  setFile(null);
                  setMissing("");
                }}
                className="sr-only"
              />
              {w.label}
            </label>
          ))}
        </div>
      </fieldset>
      {way !== "text" && (
        <div className={`sm:col-span-2 ${state === "loading" ? "pointer-events-none opacity-60" : ""}`}>
          <TestimonyRecorder key={way} kind={way} file={file} onFile={(f) => { setFile(f); setMissing(""); }} />
        </div>
      )}
      <div className="sm:col-span-2">
        <label htmlFor="t-body" className="label">
          {way === "text" ? "Your testimony *" : <>A few words about it <span className="font-normal text-slate-500">(optional)</span></>}
        </label>
        <textarea id="t-body" name="body" required={way === "text"} minLength={way === "text" ? 20 : undefined} maxLength={3000} rows={way === "text" ? 7 : 3} className="field resize-y" placeholder="What did God do for you?" />
      </div>
      {way === "text" && (
      <div className="sm:col-span-2">
        <label htmlFor="t-video" className="label">Link to a video <span className="font-normal text-slate-500">(optional)</span></label>
        <input id="t-video" name="video" type="url" maxLength={300} placeholder="Link to your video on YouTube, Instagram, TikTok or Google Drive" className="field" />
        <p className="mt-1.5 text-xs text-slate-500">Already posted a video, or is it too long to send here? Paste its link.</p>
      </div>
      )}
      <label className="flex items-start gap-3 sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1 size-4 accent-royal-600" />
        <span className="text-sm text-slate-600">I agree that The Worship Convocation may share my testimony (including any recording I send) and first name on its website and social media.</span>
      </label>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {(missing || (state === "error" && error)) && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{missing || error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "loading"} className="btn-primary w-full sm:w-auto">
          {state === "loading" ? (way !== "text" && progress < 100 ? `Uploading ${progress}%…` : "Sending…") : "Share my testimony"}
        </button>
      </div>
    </form>
  );
}
