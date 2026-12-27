import type { Metadata } from "next";
import Image from "next/image";
import { CopyButton } from "@/components/CopyButton";
import { PageHero } from "@/components/PageHero";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Give",
  description: "Support The Worship Convocation and our outreach to the less privileged by bank transfer or MTN Mobile Money.",
  alternates: { canonical: "/give" },
};

export default function GivePage() {
  const b = site.bank;
  return (
    <>
      <PageHero eyebrow="Give · Partner with us" title="Help us keep TWC going" intro="Your gift keeps the convocation free for everyone and funds our outreach to orphans, widows, the aged and the less privileged." image="/images/gallery/outreach/potters-village-25.jpg" />
      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-7 shadow-sm">
            <p className="eyebrow">Bank transfer</p>
            <h2 className="mt-2 text-2xl font-extrabold">{b.bank}</h2>
            <dl className="mt-5 space-y-3">
              {[
                ["Account name", b.accountName],
                ["Account number", b.accountNumber],
                ["Branch", b.branch],
                ["SWIFT code", b.swift],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <dt className="text-sm text-slate-500">{k}</dt>
                  <dd className="flex items-center gap-3 font-display font-bold text-navy-950">
                    <span className="select-all">{v}</span>
                    {v === b.accountNumber && <CopyButton value={v} label="the bank account number" />}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl border border-slate-200 p-7 shadow-sm">
            <p className="eyebrow">Mobile money</p>
            <h2 className="mt-2 text-2xl font-extrabold">{site.momo.network}</h2>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="font-display text-4xl font-black text-royal-700 select-all">{site.momo.number}</p>
              <CopyButton value={site.momo.number} label="the MoMo number" />
            </div>
            <p className="mt-2 text-sm text-slate-500">Name: The Worship Convocation</p>
            <div className="mt-8 rounded-2xl bg-mist p-5">
              <p className="font-bold text-navy-950">Sponsorship & partnership</p>
              <p className="mt-1 text-slate-600">
                Call <a href={`tel:${site.phoneIntl}`} className="font-bold text-royal-700">{site.phoneDisplay}</a> or{" "}
                <a href={`mailto:${site.email}`} className="font-bold text-royal-700">email us</a>.
              </p>
            </div>
          </div>
          <p className="rounded-2xl bg-gold-500/15 p-5 text-sm text-navy-950 md:col-span-2">
            Online card &amp; mobile money giving (one-off and monthly) through Paystack is coming soon.
          </p>
          <Image src="/images/gallery/outreach/potters-village-certificate.jpg" alt="Certificate of honour from The Potter's Village (Home) – Ghana, recognising TWC's donation, 26 December 2025" width={1154} height={836} className="w-full rounded-2xl border border-slate-200 md:col-span-2 md:mx-auto md:max-w-2xl" />
        </div>
      </section>
    </>
  );
}
