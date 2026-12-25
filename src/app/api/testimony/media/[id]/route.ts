import { NextResponse } from "next/server";
import { getStaff } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { TESTIMONY_BUCKET, uploadPath } from "@/lib/testimony-media";

const notFound = () => NextResponse.json({ error: "Not found" }, { status: 404, headers: { "cache-control": "no-store" } });

// Plays a testimony's recording. Approved ones are open to everyone; the rest only to signed-in team members.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return notFound();
  const db = getSupabaseAdmin();
  if (!db) return notFound();
  const { data } = await db.from("testimonies").select("status, video_url").eq("id", id).maybeSingle();
  const path = uploadPath(data?.video_url);
  if (!data || !path) return notFound();
  if (data.status !== "approved") {
    const staff = await getStaff();
    if (!staff || staff === "no-role") return notFound();
  }
  const { data: signed } = await db.storage.from(TESTIMONY_BUCKET).createSignedUrl(path, 3600);
  if (!signed) return notFound();
  return NextResponse.redirect(signed.signedUrl, { status: 307, headers: { "cache-control": "no-store" } });
}
