import { ActionForm } from "@/components/admin/ActionForm";
import { Field } from "@/components/admin/ui";
import type { ActionState } from "@/lib/admin";
import type { Newsletter } from "@/lib/newsletter";

export function NewsletterEditor({ action, n }: { action: (prev: ActionState, fd: FormData) => Promise<ActionState>; n?: Newsletter }) {
  return (
    <ActionForm action={action} submit={n ? "Save draft" : "Save & preview"}>
      <Field label="Subject *" htmlFor="subject" hint="What people see in their inbox, e.g. “TWC'27: the date is here!”">
        <input id="subject" name="subject" required maxLength={150} defaultValue={n?.subject} className="field" />
      </Field>
      <Field label="Preview text (optional)" htmlFor="preheader" hint="The short grey line shown after the subject in most inboxes.">
        <input id="preheader" name="preheader" maxLength={150} defaultValue={n?.preheader ?? ""} className="field" />
      </Field>
      <Field label="Message *" htmlFor="body" hint="Leave a blank line between paragraphs. Wrap words in **double stars** to make them bold. Links starting with https:// become clickable.">
        <textarea id="body" name="body" required rows={12} defaultValue={n?.body} className="field font-[inherit]" placeholder={"Dear worshipper,\n\nWe're excited to announce…"} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Button text (optional)" htmlFor="button_label" hint="e.g. Register free">
          <input id="button_label" name="button_label" maxLength={40} defaultValue={n?.button_label ?? ""} className="field" />
        </Field>
        <Field label="Button link" htmlFor="button_url" hint="Full address, e.g. https://…/events">
          <input id="button_url" name="button_url" type="url" defaultValue={n?.button_url ?? ""} className="field" />
        </Field>
      </div>
    </ActionForm>
  );
}
