import "server-only";

const CONTACT = process.env.CONTACT_EMAIL ?? "theworshipconvocation@gmail.com";

type Mail = { to: { email: string; name?: string }[]; subject: string; html: string; replyTo?: string };

/** Sends a transactional email through Brevo. Returns false (and logs) if Brevo is not configured or fails. */
export async function sendEmail({ to, subject, html, replyTo }: Mail): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  if (!key) {
    console.warn("[email] BREVO_API_KEY not set; skipped:", subject);
    return false;
  }
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        // TODO: switch the sender to an address on your own domain once you have one (see README).
        sender: { name: "The Worship Convocation", email: CONTACT },
        replyTo: { email: replyTo ?? CONTACT },
        to,
        subject,
        htmlContent: html,
      }),
    });
    if (!res.ok) console.error("[email] Brevo error", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("[email] Brevo request failed", err);
    return false;
  }
}

export const contactEmail = CONTACT;

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f7ff;font-family:Arial,sans-serif;color:#1e293b">
  <div style="max-width:560px;margin:0 auto;padding:24px">
    <div style="background:#06123f;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0">
      <div style="font-size:12px;letter-spacing:3px;color:#6cc0ff">THE WORSHIP CONVOCATION</div>
      <div style="font-size:20px;font-weight:bold;margin-top:6px">${title}</div>
    </div>
    <div style="background:#fff;padding:24px;border-radius:0 0 12px 12px;line-height:1.6">${body}</div>
    <p style="font-size:12px;color:#64748b;text-align:center">The Worship Convocation · Accra, Ghana · 053 885 0032</p>
  </div></body></html>`;
}
