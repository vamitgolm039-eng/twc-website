import { ActionForm } from "@/components/admin/ActionForm";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Check, Field } from "@/components/admin/ui";
import { isoToGhanaInput, type ActionState } from "@/lib/admin";
import type { EventRow } from "@/lib/content";

export function EventForm({ action, event }: { action: (prev: ActionState, fd: FormData) => Promise<ActionState>; event?: EventRow }) {
  const e = event;
  return (
    <ActionForm action={action} submit={e ? "Save changes" : "Create event"} className="grid gap-8">
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-extrabold text-navy-950">The basics</legend>
        <Field label="Title *" htmlFor="title" className="sm:col-span-2" hint='Shown as the big heading, e.g. "The Worship Convocation 2027".'>
          <input id="title" name="title" required defaultValue={e?.title} className="field" />
        </Field>
        {!e && (
          <Field label="Web address (optional)" htmlFor="slug" className="sm:col-span-2" hint="Used to link registrations to this event. Leave empty to create it from the title. It can't be changed later.">
            <input id="slug" name="slug" placeholder="twc-2027" pattern="[a-z0-9\-]*" className="field" />
          </Field>
        )}
        <Field label="Theme" htmlFor="theme" hint="e.g. The Altar">
          <input id="theme" name="theme" defaultValue={e?.theme} className="field" />
        </Field>
        <Field label="Scripture" htmlFor="scripture" hint="e.g. Genesis 22:9-14">
          <input id="scripture" name="scripture" defaultValue={e?.scripture} className="field" />
        </Field>
        <Field label="Tagline" htmlFor="tagline" className="sm:col-span-2">
          <input id="tagline" name="tagline" defaultValue={e?.tagline ?? ""} className="field" />
        </Field>
        <Field label="Short description" htmlFor="description" className="sm:col-span-2" hint="One or two sentences for the events page and Google.">
          <textarea id="description" name="description" rows={3} defaultValue={e?.description} className="field" />
        </Field>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-extrabold text-navy-950">When &amp; where</legend>
        <Field label="Starts (Ghana time)" htmlFor="starts_at" hint="Leave empty if the date isn't announced yet. The countdown appears once it's set.">
          <input id="starts_at" name="starts_at" type="datetime-local" defaultValue={isoToGhanaInput(e?.starts_at)} className="field" />
        </Field>
        <Field label="Ends (Ghana time)" htmlFor="ends_at" hint="The event leaves the website after this time.">
          <input id="ends_at" name="ends_at" type="datetime-local" defaultValue={isoToGhanaInput(e?.ends_at)} className="field" />
        </Field>
        <Field label="Time as shown on the site" htmlFor="time_label" hint="e.g. Friday, 8 PM – 5 AM">
          <input id="time_label" name="time_label" defaultValue={e?.time_label} className="field" />
        </Field>
        <Field label="Entry fee (GHS)" htmlFor="fee" hint="Leave empty for free entry.">
          <input id="fee" name="fee" type="number" min="0" step="0.01" defaultValue={e?.fee ?? ""} className="field" />
        </Field>
        <Field label="Venue" htmlFor="venue" className="sm:col-span-2" hint="e.g. Trinity Baptist Church – The Oasis (opposite UPSA), Accra">
          <input id="venue" name="venue" defaultValue={e?.venue} className="field" />
        </Field>
        <Field label="Address for Google (optional)" htmlFor="venue_map_query" className="sm:col-span-2" hint="Full address, if it's different from the venue name.">
          <input id="venue_map_query" name="venue_map_query" defaultValue={e?.venue_map_query} className="field" />
        </Field>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-extrabold text-navy-950">Ministers &amp; flyer</legend>
        <Field label="Ministers" htmlFor="ministers" hint="One name per line. Leave empty to show “To be announced”.">
          <textarea id="ministers" name="ministers" rows={8} defaultValue={e?.ministers.join("\n")} className="field" />
        </Field>
        <ImageUpload name="flyer" label="Flyer" folder="events" defaultValue={e?.flyer ?? ""} hint="Portrait flyer works best (e.g. 1080 × 1350)." />
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className="mb-4 text-lg font-extrabold text-navy-950">Visibility</legend>
        <Check name="published" label="Show on the website" defaultChecked={e?.published ?? false} hint="Leave unticked to save a draft. The next published event appears on Home and Events." />
        <Check name="registration_open" label="Registration is open" defaultChecked={e?.registration_open ?? true} hint="Untick to show “Registration is closed”." />
      </fieldset>
    </ActionForm>
  );
}
