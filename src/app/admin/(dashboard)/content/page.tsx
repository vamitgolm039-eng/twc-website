import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { AdminHeader, Card, Check, Field } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { getFounder, getImpact, getPlaylist, getTeam, getWatch } from "@/lib/content";
import { saveFounder, saveImpact, savePlaylist, saveTeam, saveWatch } from "./actions";

export const metadata = { title: "Site content" };

export default async function ContentAdmin() {
  await requireStaff();
  const [founder, team, watch, impact, playlist] = await Promise.all([getFounder(), getTeam(), getWatch(), getImpact(), getPlaylist()]);

  return (
    <>
      <AdminHeader title="Site content" intro="Parts of the site that change from time to time." />

      <div className="grid gap-6">
        <Card>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">Featured video (Gallery page)</h2>
            <Link href="/gallery#watch" target="_blank" className="text-sm font-semibold text-royal-700 hover:underline">View ↗</Link>
          </div>
          <ActionForm action={saveWatch} className="grid gap-5 sm:grid-cols-2">
            <Field label="YouTube link" htmlFor="video" hint="Leave empty to show the latest full livestream (TWC'26).">
              <input id="video" name="video" defaultValue={watch.youtubeId ? `https://youtu.be/${watch.youtubeId}` : ""} placeholder="https://www.youtube.com/watch?v=…" className="field" />
            </Field>
            <Field label="Heading" htmlFor="title" hint="e.g. Watch the TWC'27 livestream">
              <input id="title" name="title" maxLength={100} defaultValue={watch.title} className="field" />
            </Field>
            <div className="sm:col-span-2">
              <Check
                name="live"
                label="We're live now"
                defaultChecked={!!watch.live}
                hint="On convocation night: paste the livestream link above and tick this. Every page shows a red “Live now” bar and the homepage opens with the stream. Untick when the stream ends."
              />
            </div>
          </ActionForm>
        </Card>

        <Card>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">Impact numbers</h2>
            <Link href="/outreach" target="_blank" className="text-sm font-semibold text-royal-700 hover:underline">View ↗</Link>
          </div>
          <p className="mb-6 text-sm text-slate-600">
            Shown on the Outreach page; worshippers and volunteers also appear on Home. Convocations, outreaches and prayers are counted automatically. Fill in the rest; empty ones are hidden. Only use numbers you can stand behind.
          </p>
          <ActionForm action={saveImpact} className="grid gap-5 sm:grid-cols-3">
            <Field label="Worshippers" htmlFor="worshippers" hint="e.g. 2,000+">
              <input id="worshippers" name="worshippers" maxLength={20} defaultValue={impact.worshippers} className="field" />
            </Field>
            <Field label="Volunteers" htmlFor="volunteers" hint="e.g. 120+">
              <input id="volunteers" name="volunteers" maxLength={20} defaultValue={impact.volunteers} className="field" />
            </Field>
            <Field label="Given to those in need" htmlFor="given" hint="e.g. GH₵ 25,000+">
              <input id="given" name="given" maxLength={30} defaultValue={impact.given} className="field" />
            </Field>
          </ActionForm>
        </Card>

        <Card>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">Worship playlist</h2>
            <Link href="/events#playlist" target="_blank" className="text-sm font-semibold text-royal-700 hover:underline">View ↗</Link>
          </div>
          <p className="mb-6 text-sm text-slate-600">Shown on the Events page. Add a YouTube playlist, a Spotify playlist, or both. Leave both empty to hide it.</p>
          <ActionForm action={savePlaylist} className="grid gap-5 sm:grid-cols-2">
            <Field label="YouTube playlist link" htmlFor="pl-youtube" hint="Contains “list=”">
              <input id="pl-youtube" name="youtube" defaultValue={playlist.youtubeList ? `https://www.youtube.com/playlist?list=${playlist.youtubeList}` : ""} className="field" />
            </Field>
            <Field label="Spotify playlist link" htmlFor="pl-spotify" hint="Spotify: Share > Copy link to playlist">
              <input id="pl-spotify" name="spotify" defaultValue={playlist.spotify.replace("/embed/", "/")} className="field" />
            </Field>
            <Field label="Heading" htmlFor="pl-title" className="sm:col-span-2" hint="Optional. Default: Keep worshipping all week">
              <input id="pl-title" name="title" maxLength={100} defaultValue={playlist.title} className="field" />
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
