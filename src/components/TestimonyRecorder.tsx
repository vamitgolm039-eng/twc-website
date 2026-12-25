"use client";

import { useEffect, useRef, useState } from "react";
import { baseType, UPLOAD_LIMITS, UPLOAD_TYPES, type UploadKind } from "@/lib/testimony-upload";

// MP4 first: it plays on every phone. WebM is the fallback for browsers that can't record MP4.
const FORMATS: Record<UploadKind, string[]> = {
  audio: ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"],
  video: ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm"],
};

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Record audio or video in the browser, or choose a file from the phone. Hands the result to the form. */
export function TestimonyRecorder({ kind, file, onFile }: { kind: UploadKind; file: Blob | null; onFile: (f: Blob | null) => void }) {
  const [status, setStatus] = useState<"idle" | "asking" | "recording">("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const live = useRef<HTMLVideoElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const gone = useRef(false);
  const limit = UPLOAD_LIMITS[kind];

  const release = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };

  // Turn the camera and microphone off if the visitor leaves or switches tab.
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      if (recorder.current?.state === "recording") recorder.current.stop();
      release();
    };
  }, []);

  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  useEffect(() => {
    if (status !== "recording") return;
    if (live.current) live.current.srcObject = stream.current;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    const end = setTimeout(() => recorder.current?.state === "recording" && recorder.current.stop(), limit.seconds * 1000);
    return () => {
      clearInterval(t);
      clearTimeout(end);
    };
  }, [status, limit.seconds]);

  function take(f: Blob) {
    setError("");
    if (!UPLOAD_TYPES[kind][baseType(f.type)]) return setError(`We can't use that type of file. Please choose ${kind === "audio" ? "an audio" : "a video"} file.`);
    if (f.size > limit.mb * 1024 * 1024) return setError(`That file is over ${limit.mb} MB. Please choose a shorter one.`);
    setPreview(URL.createObjectURL(f));
    onFile(f);
  }

  async function record() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      return setError("This browser can't record here. Please record on your phone and choose the file instead.");
    }
    setStatus("asking");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true, video: kind === "video" ? { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } : false });
      if (gone.current) return s.getTracks().forEach((t) => t.stop());
      stream.current = s;
      const mimeType = FORMATS[kind].find((m) => MediaRecorder.isTypeSupported(m));
      const r = new MediaRecorder(s, { mimeType, audioBitsPerSecond: 96_000, ...(kind === "video" ? { videoBitsPerSecond: 1_500_000 } : {}) });
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        release();
        if (gone.current) return;
        setStatus("idle");
        const blob = new Blob(chunks, { type: baseType(r.mimeType || mimeType || `${kind}/webm`) });
        if (blob.size) take(blob);
        else setError("Nothing was recorded. Please try again.");
      };
      recorder.current = r;
      r.start(1000);
      setSeconds(0);
      setStatus("recording");
    } catch (e) {
      release();
      setStatus("idle");
      const name = e instanceof DOMException ? e.name : "";
      setError(
        name === "NotAllowedError"
          ? `Please allow the ${kind === "video" ? "camera and microphone" : "microphone"} when your browser asks, or choose a file instead.`
          : `We couldn't start your ${kind === "video" ? "camera" : "microphone"}. You can choose a file instead.`,
      );
    }
  }

  const clear = () => {
    setPreview("");
    setError("");
    onFile(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-mist p-5">
      {file && preview ? (
        <>
          <p className="text-sm font-bold text-navy-950">{kind === "audio" ? "Listen before you send it" : "Watch it before you send it"}</p>
          {kind === "audio" ? (
            <audio controls src={preview} className="mt-3 w-full" />
          ) : (
            <video controls playsInline src={preview} className="mt-3 max-h-96 w-full rounded-xl bg-navy-950" />
          )}
          <button type="button" onClick={clear} className="btn-ghost mt-4">Remove and start again</button>
        </>
      ) : status === "recording" ? (
        <>
          {kind === "video" && <video ref={live} autoPlay muted playsInline className="mb-4 max-h-96 w-full -scale-x-100 rounded-xl bg-navy-950" />}
          <div className="flex flex-wrap items-center gap-4">
            <p className="flex items-center gap-2 font-bold text-navy-950">
              <span className="size-3 animate-pulse rounded-full bg-red-600" aria-hidden="true" />
              Recording <span className="tabular-nums">{clock(seconds)}</span>
              <span className="font-normal text-slate-500">of {clock(limit.seconds)}</span>
            </p>
            <button type="button" onClick={() => recorder.current?.stop()} className="btn-primary">Stop</button>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={record} disabled={status === "asking"} className="btn-primary">
              {status === "asking" ? "Waiting for permission…" : kind === "audio" ? "Record audio" : "Record video"}
            </button>
            <label className="btn-ghost cursor-pointer focus-within:ring-2 focus-within:ring-sky-400">
              Choose a file
              <input
                type="file"
                accept={`${kind}/*`}
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) take(f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Record up to {limit.seconds / 60} minutes, or choose a file up to {limit.mb} MB{kind === "audio" ? ". WhatsApp voice notes work too" : ""}.
          </p>
        </>
      )}
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}
