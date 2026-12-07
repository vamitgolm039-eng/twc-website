import Link from "next/link";
import { AdminHeader, Card } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { saveDraft } from "../actions";
import { NewsletterEditor } from "../NewsletterForm";

export const metadata = { title: "New email" };

export default async function NewNewsletter() {
  await requireStaff();
  return (
    <>
      <Link href="/admin/newsletter" className="text-sm font-semibold text-royal-700 hover:underline">← Newsletter</Link>
      <div className="mt-3">
        <AdminHeader title="New email" intro="Nothing is sent yet. Save it to see a preview and send yourself a test." />
      </div>
      <Card>
        <NewsletterEditor action={saveDraft.bind(null, null)} />
      </Card>
    </>
  );
}
