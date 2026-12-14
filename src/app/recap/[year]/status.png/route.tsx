import { getEdition } from "@/lib/content";
import { editionCard } from "@/lib/shareCard";

// The tall "I was there" card for a WhatsApp status or Instagram story (1080×1920).
export async function GET(_req: Request, { params }: { params: Promise<{ year: string }> }) {
  const e = await getEdition(Number((await params).year));
  if (!e) return new Response("Not found", { status: 404 });
  const res = await editionCard(e, "status");
  res.headers.set("Content-Disposition", `inline; filename="TWC-${e.year}-I-was-there.png"`);
  return res;
}
