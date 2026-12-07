import Link from "next/link";
import { AdminHeader, Card } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { saveEvent } from "../actions";
import { EventForm } from "../EventForm";

export const metadata = { title: "New event" };

export default async function NewEvent() {
  await requireStaff();
  return (
    <>
      <Link href="/admin/events" className="text-sm font-semibold text-royal-700 hover:underline">← All events</Link>
      <div className="mt-3">
        <AdminHeader title="New event" intro="Fill in what you know now. You can come back and add the date, ministers and flyer later." />
      </div>
      <Card>
        <EventForm action={saveEvent.bind(null, null)} />
      </Card>
    </>
  );
}
