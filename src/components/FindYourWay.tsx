import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/PageHero";

type Place = { href: string; title: string; text: string; image: string; focus?: string };

const places: Place[] = [
  { href: "/events", title: "Next convocation", text: "Date, place and how to come", image: "/images/hero/worship-lights.jpg" },
  { href: "/watch", title: "Videos", text: "Watch worship from past nights", image: "/images/hero/one-voice.jpg", focus: "35% 25%" },
  { href: "/albums", title: "Photos", text: "An album for every year", image: "/images/hero/congregation.jpg", focus: "45% 35%" },
  { href: "/ministers", title: "Ministers", text: "Everyone who has ministered", image: "/images/albums/2026/teye-09.jpg", focus: "50% 22%" },
  { href: "/prayer#ask", title: "Prayer", text: "Send us a prayer request", image: "/images/albums/2023/68.jpg", focus: "50% 20%" },
  { href: "/volunteer", title: "Volunteer", text: "Serve on one of our teams", image: "/images/albums/2024/8.jpg", focus: "45% 25%" },
];

/** Straight under the opening screen: one picture button for each thing people come to the site for. */
export function FindYourWay() {
  return (
    <section id="find" className="scroll-mt-16 py-12 sm:py-20 lg:scroll-mt-20">
      <div className="container-x">
        <SectionHeading title="What are you looking for?" />
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-3">
          {places.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="group relative isolate flex aspect-[4/5] items-end overflow-hidden rounded-2xl bg-navy-950 sm:aspect-[4/3]">
                <Image src={p.image} alt="" fill quality={85} sizes="(min-width:1024px) 460px, (min-width:640px) 50vw, 90vw" style={{ objectPosition: p.focus ?? "50% 40%" }} className="-z-20 object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent" />
                <span className="block p-4 text-white sm:p-5">
                  <span className="block font-serif text-2xl leading-tight font-semibold sm:text-3xl">{p.title}</span>
                  <span className="mt-1 block text-sm leading-snug text-white/85">{p.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1 font-semibold text-royal-700">
          <span className="font-normal text-slate-600">Also:</span>
          {[
            ["/give", "Give"],
            ["/outreach", "Outreach"],
            ["/about", "Our story"],
            ["/editions", "Past editions"],
            ["/testimonies", "Testimonies"],
            ["/partners", "Partner with us"],
            ["/contact", "Contact us"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="py-2.5 hover:underline">{label}</Link>
          ))}
        </p>
      </div>
    </section>
  );
}
