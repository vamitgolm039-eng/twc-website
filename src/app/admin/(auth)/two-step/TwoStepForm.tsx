"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { recordTwoStep } from "./actions";

type Setup = { factorId: string; qr: string; secret: string };

/**
 * Setting up: shows a QR code for an authenticator app (Duo Mobile, Google Authenticator, Microsoft Authenticator…), then checks the first code.
 * Signing in: asks for the current 6-digit code.
 * Talks to Supabase directly from the browser so the session is upgraded in place.
 */
export function TwoStepForm({ mode, next, email }: { mode: "setup" | "verify"; next: string; email: string }) {
  const router = useRouter();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    let cancelled = false;
    (async () => {
      const { data, error: listErr } = await supabase.auth.mfa.listFactors();
      if (listErr) return !cancelled && setError("Couldn't load your two-step settings. Reload the page.");
      const totp = data.all.filter((f) => f.factor_type === "totp");
      if (mode === "verify") {
        const verified = totp.find((f) => f.status === "verified");
        if (!cancelled) setFactorId(verified?.id ?? null);
        return;
      }
      // Clear any half-finished setup, then start a fresh one.
      for (const f of totp.filter((f) => f.status !== "verified")) await supabase.auth.mfa.unenroll({ factorId: f.id });
      const { data: enrolled, error: enrollErr } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `TWC dashboard ${new Date().toISOString().slice(0, 16)}`,
        issuer: "The Worship Convocation",
      });
      if (cancelled) return;
      if (enrollErr || !enrolled) return setError("Couldn't start the setup. Reload the page to try again.");
      setSetup({ factorId: enrolled.id, qr: enrolled.totp.qr_code, secret: enrolled.totp.secret });
      setFactorId(enrolled.id);
    })();
    return () => {
      cancelled = true;
    };
  }, [mode]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setBusy(true);
    setError(null);
    const { error: verifyErr } = await getSupabaseBrowser().auth.mfa.challengeAndVerify({ factorId, code: code.replace(/\s/g, "") });
    if (verifyErr) {
      setBusy(false);
      setCode("");
      setError(verifyErr.status === 429 ? "Too many tries. Wait a few minutes, then try again." : "That code didn't work. Check the time on your phone is correct and enter the newest code.");
      return;
    }
    await recordTwoStep(mode);
    router.replace(next);
    router.refresh();
  }

  return (
    <div className="mt-4">
      {mode === "setup" ? (
        <>
          <p className="text-sm leading-relaxed text-slate-600">
            The dashboard holds people&apos;s names, emails and phone numbers, so every team member signs in with their password <strong>and</strong> a code from their phone.
          </p>
          <ol className="mt-4 grid gap-3 text-sm text-slate-700">
            <li>
              <strong>1.</strong> Install an authenticator app from your phone&apos;s app store: <strong>Duo Mobile</strong>, <strong>Google Authenticator</strong> or <strong>Microsoft Authenticator</strong>. Already have one? Use it.
            </li>
            <li>
              <strong>2.</strong> In the app, tap <strong>+</strong> (in Duo Mobile: <strong>Add</strong> → <strong>Use QR code</strong>), then scan this:
            </li>
          </ol>
          <div className="mt-4 flex justify-center">
            {setup ? (
              // eslint-disable-next-line @next/next/no-img-element -- a generated QR code (data URL), not a site image
              <img src={setup.qr} alt={`QR code to add ${email} to your authenticator app`} width={190} height={190} className="rounded-xl border border-slate-200 bg-white p-2" />
            ) : (
              <div className="size-[190px] animate-pulse rounded-xl bg-mist" aria-label="Loading QR code" />
            )}
          </div>
          {setup && (
            <p className="mt-2 text-center text-xs text-slate-500">
              {showSecret ? (
                <>
                  Can&apos;t scan? In the app choose <strong>Enter a setup key</strong> and type:
                  <code className="mt-1 block font-mono text-sm break-all text-navy-950 select-all">{setup.secret}</code>
                </>
              ) : (
                <button type="button" onClick={() => setShowSecret(true)} className="font-semibold text-royal-700 hover:underline">
                  Can&apos;t scan the code?
                </button>
              )}
            </p>
          )}
          <p className="mt-4 text-sm text-slate-700">
            <strong>3.</strong> Type the 6-digit code the app shows:
          </p>
        </>
      ) : (
        <p className="text-sm leading-relaxed text-slate-600">Open your authenticator app and type the 6-digit code for <strong>The Worship Convocation</strong> (or <strong>TWC Dashboard</strong> if you set it up earlier).</p>
      )}

      <form onSubmit={submit} className="mt-4 grid gap-4">
        <label htmlFor="code" className="sr-only">6-digit code</label>
        <input
          id="code"
          name="code"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/[^\d ]/g, "").slice(0, 7))}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{3} ?\d{3}"
          required
          autoFocus
          placeholder="123 456"
          className="field text-center font-mono text-2xl tracking-[0.3em]"
        />
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        {mode === "verify" && !factorId && !error && <p className="text-sm text-slate-500">Loading…</p>}
        <button type="submit" disabled={busy || !factorId || code.replace(/\s/g, "").length !== 6} className="btn-primary w-full disabled:opacity-60">
          {busy ? "Checking…" : mode === "setup" ? "Turn on two-step login" : "Continue"}
        </button>
      </form>
      {mode === "verify" && (
        <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">Lost your phone or changed it? Ask a TWC admin to reset your two-step login under Team access.</p>
      )}
    </div>
  );
}
