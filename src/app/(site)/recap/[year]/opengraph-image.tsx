import { getEdition } from "@/lib/content";
import { editionCard } from "@/lib/shareCard";

export const alt = "I was at The Worship Convocation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The picture WhatsApp, Facebook and X show when someone pastes this edition's link.
export default async function Image({ params }: { params: Promise<{ year: string }> }) {
  const e = await getEdition(Number((await params).year));
  if (!e) return new Response("Not found", { status: 404 });
  return editionCard(e, "link");
}
