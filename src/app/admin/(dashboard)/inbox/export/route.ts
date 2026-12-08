import { logActivity } from "@/lib/activity";
import { getStaff } from "@/lib/auth";
import { csvResponse, toCsv } from "@/lib/csv";
import type { InboxRow } from "../shared";

export async function GET(request: Request) {
  const staff = await getStaff();
  if (!staff || staff === "no-role") return new Response("Not allowed", { status: 403 });
  const kind = new URL(request.url).searchParams.get("kind") ?? "volunteer";
  if (!["contact", "feedback", "volunteer"].includes(kind)) return new Response("Bad request", { status: 400 });
  const { data, error } = await staff.supabase.from("inbox").select("*").eq("kind", kind).order("created_at", { ascending: false }).limit(20000);
  if (error) return new Response("Couldn't load", { status: 500 });
  const rows = (data as InboxRow[]).map((m) => [
    m.name,
    m.email,
    m.phone,
    kind === "volunteer" ? (m.data?.units ?? []).join("; ") : m.subject,
    kind === "volunteer" ? m.data?.church : "",
    m.message,
    m.created_at.slice(0, 10),
  ]);
  await logActivity(staff, "downloaded", "Inbox", `${rows.length} ${kind} message${rows.length === 1 ? "" : "s"}`);
  const header = ["Name", "Email", "Phone", kind === "volunteer" ? "Teams" : "Subject", kind === "volunteer" ? "Church" : "", kind === "volunteer" ? "Skills / experience" : "Message", "Date"];
  return csvResponse(toCsv(header, rows), `twc-${kind}-${new Date().toISOString().slice(0, 10)}.csv`);
}
