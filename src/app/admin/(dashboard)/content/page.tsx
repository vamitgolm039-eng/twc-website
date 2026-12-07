import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { AdminHeader, Card, Field } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { getFounder, getTeam, getWatch } from "@/lib/content";
import { saveFounder, saveTeam, saveWatch } from "./actions";

export const metadata = { title: "Site content" };

export default async function ContentAdmin() {
  await requireStaff();
  const [founder, team, watch] = await Promise.all([getFounder(), getTeam(), getWatch()]);

  return (
    <>
      <AdminHeader title="Site content" intro="Parts of the About and Home pages that change from time to time." />

      <div className="grid gap-6">
        <Card>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">Featured video on Home</h2>
            <Link href="/#watch" target="_blank" className="text-sm font-semibold text-royal-700 hover:underline">View ↗</Link>
          </div>
          <ActionForm action={saveWatch} className="grid gap-5 sm:grid-cols-2">
            <Field label="YouTube link" htmlFor="video" hint="Leave empty to show The Altar (TWC'26) livestream.">
              <input id="video" name="video" defaultValue={watch.youtubeId ? `https://youtu.be/${watch.youtubeId}` : ""} placeholder="https://www.youtube.com/watch?v=…" className="field" />
            </Field>
            <Field label="Heading" htmlFor="title" hint="e.g. Watch the TWC'27 livestream">
              <input id="title" name="title" maxLength={100} defaultValue={watch.title} className="field" />
            </Field>
          </ActionForm>
        </Card>

        <Card>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">Team heads</h2>
            <Link href="/about" target="_blank" className="text-sm font-semibold text-royal-700 hover:underline">View on About ↗</Link>
          </div>
          <p className="mb-6 text-sm text-slate-600">Units stay in this order. Empty heads show “Head: to be announced”; a unit without a photo shows its icon.</p>
          <ActionForm action={saveTeam} submit="Save team heads" className="grid gap-4">
            <ol className="grid gap-3">
              {team.map((t, i) => (
                <li key={t.name} className="grid gap-3 rounded-2xl border border-slate-200 p-4 md:grid-cols-[11rem_1fr_auto] md:items-center">
                  <p className="font-extrabold text-navy-950">
                    <span className="mr-2 text-xs text-slate-400">{String(i + 1).padStart(2, "0")}</span>
                    {t.name}
                  </p>
                  <div>
                    <label htmlFor={`head_${i}`} className="sr-only">Head of {t.name}</label>
                    <input id={`head_${i}`} name={`head_${i}`} defaultValue={t.head} placeholder="Head's name" className="field" />
                  </div>
                  <ImageUpload compact name={`photo_${i}`} folder="team" defaultValue={t.photo} />
                </li>
              ))}
            </ol>
          </ActionForm>
        </Card>

        <Card>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">Founder&apos;s story</h2>
            <Link href="/about" target="_blank" className="text-sm font-semibold text-royal-700 hover:underline">View on About ↗</Link>
          </div>
          <p className="mb-6 text-sm text-slate-600">Hidden on the website until both the name and the story are filled in.</p>
          <ActionForm action={saveFounder} className="grid gap-5 md:grid-cols-[1fr_auto]">
            <div className="grid gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Name" htmlFor="name">
                  <input id="name" name="name" defaultValue={founder.name} className="field" />
                </Field>
                <Field label="Title" htmlFor="role">
                  <input id="role" name="role" defaultValue={founder.role} className="field" />
                </Field>
              </div>
              <Field label="Story" htmlFor="story" hint="Leave a blank line between paragraphs.">
                <textarea id="story" name="story" rows={10} defaultValue={founder.story.join("\n\n")} className="field" />
              </Field>
            </div>
            <ImageUpload name="photo" label="Photo" folder="founder" defaultValue={founder.photo} hint="Portrait photo." />
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
