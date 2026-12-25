import { randomUUID } from "node:crypto";
import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { TESTIMONY_BUCKET } from "@/lib/testimony-media";
import { baseType, UPLOAD_LIMITS, UPLOAD_TYPES } from "@/lib/testimony-upload";

const schema = z.object({ kind: z.enum(["audio", "video"]), type: z.string().max(100), size: z.number().int().positive() });

// Gives the visitor's browser a one-time address to send one recording to. The file goes straight to private
// storage (it's too big to pass through the website), and nobody can open it until a team member approves it.
export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const { kind, type, size } = parsed.data;
  const ext = UPLOAD_TYPES[kind][baseType(type)];
  if (!ext) return fail(`We can't use that type of ${kind} file. Please try another one, or record it here.`);
  if (size > UPLOAD_LIMITS[kind].mb * 1024 * 1024) return fail(`That file is over ${UPLOAD_LIMITS[kind].mb} MB. Please send a shorter one.`);
  const limited = await tooMany("testimony-upload", 6, 10);
  if (limited) return limited;

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();
  const { data, error } = await db.storage.from(TESTIMONY_BUCKET).createSignedUploadUrl(`${kind}/${randomUUID()}.${ext}`);
  if (error) {
    console.error("[testimony-upload]", error);
    return fail("We couldn't start the upload. Please try again, or write your testimony instead.", 500);
  }
  return ok({ path: data.path, url: data.signedUrl });
}
