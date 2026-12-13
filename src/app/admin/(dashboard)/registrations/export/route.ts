import { logActivity } from "@/lib/activity";
import { getStaff } from "@/lib/auth";
import { csvResponse, toCsv } from "@/lib/csv";
import { queryRegistrations, statusLabel, type Registration } from "@/lib/registrations";

export async function GET(request: Request) {
  const staff = await getStaff();
  if (!staff || staff === "no-role") return new Response("Not allowed", { status: 403 });
  const sp = new URL(request.url).searchParams;
  const f = { event: sp.get("event") ?? undefined, status: sp.get("status") ?? undefined, q: sp.get("q") ?? undefined };
  const { data, error } = await queryRegistrations(staff.supabase, f, 50000);
  if (error) return new Response("Couldn't load registrations", { status: 500 });

  const rows = (data as Registration[]).map((r) => [
    r.name,
    r.email,
    r.phone,
    r.church,
    r.region ?? "",
    r.source,
    r.newsletter_consent ? "Yes" : "No",
    statusLabel[r.status],
    r.event_slug,
    new Date(r.created_at).toISOString().replace("T", " ").slice(0, 16),
  ]);
  const csv = toCsv(["Name", "Email", "Phone", "Church", "Region", "Heard via", "Wants updates", "Status", "Event", "Registered (GMT)"], rows);
  await logActivity(staff, "downloaded", "Registrations", `${rows.length} registration${rows.length === 1 ? "" : "s"}${f.event ? ` for ${f.event}` : ""}`);
  const date = new Date().toISOString().slice(0, 10);
  return csvResponse(csv, `twc-registrations${f.event ? `-${f.event}` : ""}-${date}.csv`);
}
