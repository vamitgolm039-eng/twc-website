import { ActionForm } from "@/components/admin/ActionForm";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { MinisterRows } from "@/components/admin/MinisterRows";
import { Check, Field } from "@/components/admin/ui";
import type { ActionState } from "@/lib/admin";
import type { EditionRow } from "@/lib/content";

export type EditionDraft = Omit<EditionRow, "year" | "number" | "updated_at"> & { year?: number; number?: number };

export function EditionForm({
  action,
  edition: e,
  isNew,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  edition: EditionDraft;
  isNew: boolean;
}) {
  const ministers = e.ministers.map((name) => ({ name, photo: e.minister_photos?.[name] ?? "" }));
  const also = e.also_ministering.map((name) => ({ name, photo: e.minister_photos?.[name] ?? "" }));
  return (
    <ActionForm action={action} submit={isNew ? "Create edition" : "Save changes"} className="grid gap-8">
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-extrabold text-navy-950">The basics</legend>
        {isNew && (
          <Field label="Year *" htmlFor="year" hint="This becomes the page address, e.g. /editions/2027. It can't be changed later.">
            <input id="year" name="year" type="number" min="2020" max="2100" required defaultValue={e.year} className="field" />
          </Field>
        )}
        <Field label="Edition number *" htmlFor="number" hint="1 = first convocation. Shown as “5th convocation”.">
          <input id="number" name="number" type="number" min="1" required defaultValue={e.number} className="field" />
        </Field>
        <Field label="Theme *" htmlFor="theme">
          <input id="theme" name="theme" required defaultValue={e.theme} className="field" />
        </Field>
        <Field label="Scripture" htmlFor="scripture">
          <input id="scripture" name="scripture" defaultValue={e.scripture} className="field" />
        </Field>
        <Field label="Tagline" htmlFor="tagline" className="sm:col-span-2">
          <input id="tagline" name="tagline" defaultValue={e.tagline ?? ""} className="field" />
        </Field>
        <Field label="Date *" htmlFor="date">
          <input id="date" name="date" type="date" required defaultValue={e.date} className="field" />
        </Field>
        <Field label="Time" htmlFor="time_label" hint="e.g. Friday, 8 PM – 5 AM">
          <input id="time_label" name="time_label" defaultValue={e.time_label} className="field" />
        </Field>
        <Field label="Venue" htmlFor="venue" className="sm:col-span-2">
          <input id="venue" name="venue" defaultValue={e.venue} className="field" />
        </Field>
        <Field label="Summary" htmlFor="summary" className="sm:col-span-2" hint="Shown under the title. Leave a blank line between paragraphs.">
          <textarea id="summary" name="summary" rows={4} defaultValue={e.summary} className="field" />
        </Field>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="mb-4 text-lg font-extrabold text-navy-950">Ministers</legend>
        <MinisterRows initial={ministers} folder="ministers" />
        <div>
          <h3 className="mb-1 font-extrabold text-navy-950">Also ministering</h3>
          <p className="mb-3 text-sm text-slate-600">Second-flyer ministers, choirs and guests. They appear with the main ministers on the edition page.</p>
          <MinisterRows initial={also} folder="ministers" field="also_json" addLabel="+ Add name" />
        </div>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-extrabold text-navy-950">Flyer, highlights &amp; videos</legend>
        <ImageUpload name="flyer" label="Flyer" folder="editions" defaultValue={e.flyer} />
        <Field label="Highlights" htmlFor="highlights" hint="One per line, e.g. “Over 800 worshippers stayed until dawn”. Hidden when empty.">
          <textarea id="highlights" name="highlights" rows={5} defaultValue={e.highlights.join("\n")} className="field" />
        </Field>
        <Field label="YouTube videos" htmlFor="youtube" className="sm:col-span-2" hint="One YouTube link per line (livestream, full sets, messages). They appear on the edition page.">
          <textarea id="youtube" name="youtube" rows={3} defaultValue={e.youtube.map((id) => `https://youtu.be/${id}`).join("\n")} className="field" />
        </Field>
      </fieldset>

      <Check name="published" label="Show on the website" defaultChecked={e.published} hint="Untick to hide this edition from the Editions page." />
    </ActionForm>
  );
}
