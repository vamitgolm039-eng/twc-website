import "server-only";
import { site } from "@/data/site";

export type Newsletter = {
  id: string;
  created_at: string;
  updated_at: string;
  subject: string;
  preheader: string | null;
  body: string;
  button_label: string | null;
  button_url: string | null;
  status: "draft" | "sending" | "sent" | "failed";
  sent_at: string | null;
  sent_by_name: string | null;
  recipients: number | null;
  error: string | null;
};

type Content = Pick<Newsletter, "subject" | "preheader" | "body" | "button_label" | "button_url">;

// Escapes HTML, and curly braces too, because Brevo treats {{ … }} as template code.
const esc = (s: string) =>
  s.replace(/[&<>"'{}]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "{": "&#123;", "}": "&#125;" })[c]!);

/** Turns the plain text typed in the dashboard into email HTML: blank line = new paragraph, **bold**, links made clickable. */
function textToHtml(body: string) {
  return body
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map((p) => {
      const html = esc(p.trim())
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:#0d3fc4">$1</a>')
        .replace(/\r?\n/g, "<br>");
      return `<p style="margin:0 0 16px">${html}</p>`;
    })
    .join("");
}

/** Full email HTML. `unsubscribeUrl` is a Brevo placeholder when sending to many people, or a real link for tests. */
export function renderNewsletter(n: Content, unsubscribeUrl: string) {
  const button =
    n.button_label && n.button_url
      ? `<p style="margin:24px 0"><a href="${esc(n.button_url)}" style="display:inline-block;background:#2b9bf4;color:#fff;font-weight:bold;text-decoration:none;padding:12px 24px;border-radius:999px">${esc(n.button_label)}</a></p>`
      : "";
  const pre = n.preheader ? `<div style="display:none;max-height:0;overflow:hidden">${esc(n.preheader)}</div>` : "";
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(n.subject)}</title></head>
<body style="margin:0;background:#f4f7ff;font-family:Arial,Helvetica,sans-serif;color:#1e293b">${pre}
  <div style="max-width:580px;margin:0 auto;padding:24px">
    <div style="background:#06123f;color:#fff;padding:22px 26px;border-radius:14px 14px 0 0">
      <div style="font-size:12px;letter-spacing:3px;color:#6cc0ff">THE WORSHIP CONVOCATION</div>
      <div style="font-size:22px;font-weight:bold;margin-top:8px;line-height:1.3">${esc(n.subject)}</div>
    </div>
    <div style="background:#fff;padding:26px;border-radius:0 0 14px 14px;line-height:1.65;font-size:16px">${textToHtml(n.body)}${button}
      <p style="margin:24px 0 0">In His presence,<br>The Worship Convocation team</p>
    </div>
    <p style="font-size:12px;color:#64748b;text-align:center;line-height:1.6;margin-top:18px">
      You're receiving this because you signed up at <a href="${site.url}" style="color:#64748b">${site.url.replace(/^https?:\/\//, "")}</a>.<br>
      The Worship Convocation · Accra, Ghana · ${site.phoneDisplay}<br>
      <a href="${unsubscribeUrl}" style="color:#64748b">Unsubscribe</a>
    </p>
  </div>
</body></html>`;
}

export const unsubscribeLink = (token: string) => `${site.url}/unsubscribe?t=${token}`;

const BATCH = 500;

/**
 * Sends one email per subscriber through Brevo (each person only sees their own address).
 * Returns how many were accepted by Brevo.
 */
export async function sendNewsletter(n: Content, recipients: { email: string; name: string | null; token: string }[]) {
  const key = process.env.BREVO_API_KEY;
  if (!key) throw new Error("BREVO_API_KEY is not set in Vercel (Settings → Environment Variables).");
  const sender = process.env.CONTACT_EMAIL ?? site.email;
  const html = renderNewsletter(n, "{{params.unsubscribe}}");
  let sent = 0;
  const errors: string[] = [];
  for (let i = 0; i < recipients.length; i += BATCH) {
    const chunk = recipients.slice(i, i + BATCH);
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: site.name, email: sender },
        replyTo: { email: sender },
        subject: n.subject,
        htmlContent: html,
        tags: ["newsletter"],
        messageVersions: chunk.map((r) => ({
          to: [{ email: r.email, ...(r.name ? { name: r.name } : {}) }],
          params: { unsubscribe: unsubscribeLink(r.token) },
        })),
      }),
    });
    if (res.ok) sent += chunk.length;
    else errors.push(`${res.status} ${(await res.text()).slice(0, 200)}`);
  }
  return { sent, errors };
}

/** A single test copy, with a sample unsubscribe link. */
export async function sendTest(n: Content, to: string) {
  const key = process.env.BREVO_API_KEY;
  if (!key) throw new Error("BREVO_API_KEY is not set in Vercel (Settings → Environment Variables).");
  const sender = process.env.CONTACT_EMAIL ?? site.email;
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: site.name, email: sender },
      to: [{ email: to }],
      subject: `[TEST] ${n.subject}`,
      htmlContent: renderNewsletter(n, `${site.url}/unsubscribe`),
    }),
  });
  if (!res.ok) throw new Error(`Brevo said ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
