import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/PageHero";
import { SocialIcons } from "@/components/SocialIcons";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with The Worship Convocation for enquiries, sponsorship, ministry or volunteering. Call 053 885 0032.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="We'd love to hear from you" intro="Questions, sponsorship, ministry, volunteering or prayer. Send us a message and we'll respond as soon as we can." />
      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-slate-200 p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-2xl font-extrabold">Send a message</h2>
            <ContactForm />
          </div>
          <aside className="space-y-6">
            <div className="smoke rounded-3xl p-7 text-white">
              <h2 className="text-xl font-bold text-white">Reach us directly</h2>
              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="text-xs font-bold tracking-widest text-sky-300 uppercase">Email</dt>
                  <dd><a href={`mailto:${site.email}`} className="break-all hover:underline">{site.email}</a></dd>
                </div>
                <div>
                  <dt className="text-xs font-bold tracking-widest text-sky-300 uppercase">Phone / sponsorship</dt>
                  <dd><a href={`tel:${site.phoneIntl}`} className="hover:underline">{site.phoneDisplay}</a></dd>
                </div>
                <div>
                  <dt className="text-xs font-bold tracking-widest text-sky-300 uppercase">WhatsApp</dt>
                  <dd><a href={`https://wa.me/${site.phoneIntl.replace("+", "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">Chat with us</a></dd>
                </div>
                <div>
                  <dt className="text-xs font-bold tracking-widest text-sky-300 uppercase">Social</dt>
                  <dd className="mt-2"><SocialIcons /></dd>
                  <dd className="mt-2 text-sm text-white/70">{site.handle}</dd>
                </div>
              </dl>
            </div>
            <div className="overflow-hidden rounded-3xl border border-slate-200">
              {/* TODO: replace with your office/meeting address if you have one */}
              <iframe
                title="Map: Accra, Ghana"
                src="https://www.google.com/maps?q=Oyarifa,+Accra,+Ghana&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full"
              />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
