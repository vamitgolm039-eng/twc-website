import { logActivity } from "@/lib/activity";
import { getStaff } from "@/lib/auth";
import { csvResponse, toCsv } from "@/lib/csv";

export async function GET() {
  const staff = await getStaff();
  if (!staff || staff === "no-role") return new Response("Not allowed", { status: 403 });
  const { data, error } = await staff.supabase
    .from("subscribers")
    .select("email, name, source, created_at")
    .is("unsubscribed_at", null)
    .order("created_at", { ascending: false })
    .limit(50000);
  if (error) return new Response("Couldn't load subscribers", { status: 500 });
  const rows = (data ?? []).map((s: { email: string; name: string | null; source: string | null; created_at: string }) => [
    s.email,
    s.name,
    s.source,
    s.created_at.slice(0, 10),
  ]);
  await logActivity(staff, "downloaded", "Newsletter", `${rows.length} subscriber${rows.length === 1 ? "" : "s"}`);
  return csvResponse(toCsv(["Email", "Name", "Signed up from", "Date"], rows), `twc-subscribers-${new Date().toISOString().slice(0, 10)}.csv`);
}
