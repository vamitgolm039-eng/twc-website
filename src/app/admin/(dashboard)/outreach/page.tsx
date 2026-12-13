import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { OutreachRows } from "@/components/admin/OutreachRows";
import { AdminHeader, Card, Check, Field } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { getOutreach, getOutreachGoal } from "@/lib/content";
import { saveGoal, saveOutreach } from "./actions";

export const metadata = { title: "Outreach" };

export default async function OutreachAdmin() {
  await requireStaff();
  const [items, g] = await Promise.all([getOutreach(), getOutreachGoal()]);

  return (
    <>
      <AdminHeader title="Outreach" intro="Outreaches and donations on the Events page, and the goal tracker on the Outreach page." />

      <div className="grid gap-6">
        <Card>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">Outreach goal tracker</h2>
            <Link href="/outreach#goal" target="_blank" className="text-sm font-semibold text-royal-700 hover:underline">View ↗</Link>
          </div>
          <p className="mb-6 text-sm text-slate-600">A progress bar for the current outreach. Update “given so far” as items or money come in.</p>
          <ActionForm action={saveGoal} submit="Save goal" className="grid gap-5 md:grid-cols-[1fr_auto]">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Goal" htmlFor="title" className="sm:col-span-2" hint="e.g. Back-to-school bags for 200 children">
                <input id="title" name="title" defaultValue={g.title} maxLength={120} className="field" />
              </Field>
              <Field label="Description" htmlFor="description" className="sm:col-span-2">
                <textarea id="description" name="description" rows={3} defaultValue={g.description} maxLength={400} className="field" />
              </Field>
              <Field label="Target" htmlFor="target" hint="How many in total">
                <input id="target" name="target" type="number" min="0" defaultValue={g.target} className="field" />
              </Field>
              <Field label="Given so far" htmlFor="given">
                <input id="given" name="given" type="number" min="0" defaultValue={g.given} className="field" />
              </Field>
              <Field label="Unit" htmlFor="unit" hint="e.g. bags, bags of rice, cedis">
                <input id="unit" name="unit" defaultValue={g.unit} maxLength={30} className="field" />
              </Field>
              <Field label="Cost of one (GH₵)" htmlFor="costPerUnit" hint="Optional. Shown as “GH₵ 150 fills one”.">
                <input id="costPerUnit" name="costPerUnit" type="number" min="0" defaultValue={g.costPerUnit || ""} className="field" />
              </Field>
              <Field label="Deadline" htmlFor="deadline">
                <input id="deadline" name="deadline" type="date" defaultValue={g.deadline} className="field" />
              </Field>
              <div className="sm:col-span-2">
                <Check name="active" label="Show the tracker on the website" defaultChecked={g.active} hint="Untick to hide it, e.g. between outreaches." />
              </div>
            </div>
            <ImageUpload name="image" label="Photo" folder="outreach" defaultValue={g.image} />
          </ActionForm>
        </Card>

        <Card>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">Outreaches &amp; donations</h2>
            <Link href="/events#outreach" target="_blank" className="text-sm font-semibold text-royal-700 hover:underline">View on Events ↗</Link>
          </div>
          <p className="mb-6 text-sm text-slate-600">Every visit, donation or outreach TWC has done. Convocations are listed automatically from Editions.</p>
          <ActionForm action={saveOutreach} submit="Save outreaches">
            <OutreachRows initial={items} />
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
