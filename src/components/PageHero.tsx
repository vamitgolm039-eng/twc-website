import Image from "next/image";

/** Every big heading on the site is light, with its last word picked out in italic serif ("Past editions" → editions). */
export function Accented({ text, className }: { text: string; className: string }) {
  const at = text.trim().lastIndexOf(" ") + 1;
  return (
    <>
      {text.slice(0, at)}
      <span className={`accent ${className}`}>{text.slice(at)}</span>
    </>
  );
}

/** The top of an inside page: one bright photo, one large line, and the page's buttons (children). */
export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  focus = "50% 35%",
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  image?: string;
  focus?: string; // which part of the photo to keep when it is cut to fit
  children?: React.ReactNode;
}) {
  return (
    <section className={`smoke relative isolate flex items-end overflow-hidden ${image ? "min-h-[62svh]" : ""}`}>
      {image && (
        <>
          <Image src={image} alt="" fill priority quality={85} sizes="100vw" style={{ objectPosition: focus }} className="album-drift -z-20 object-cover" />
          {/* dark at the foot and on the left, where the words are; clear at the top right, where the photo shows */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/65 to-navy-950/25" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/75 via-navy-950/35 to-transparent" />
        </>
      )}
      <div className={`container-x pb-14 sm:pb-20 ${image ? "pt-32 sm:pt-44" : "pt-16 sm:pt-24"}`}>
        {eyebrow && <p className="eyebrow text-sky-300">{eyebrow}</p>}
        <h1 className="headline mt-4 max-w-4xl text-5xl text-white sm:text-7xl lg:text-8xl">
          <Accented text={title} className="text-sky-300" />
        </h1>
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/90">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro, center, dark }: { eyebrow?: string; title: string; intro?: string; center?: boolean; dark?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && <p className={`eyebrow ${dark ? "text-sky-300" : ""}`}>{eyebrow}</p>}
      <h2 className={`headline mt-3 text-4xl sm:text-5xl lg:text-6xl ${dark ? "text-white" : "text-navy-950"}`}>
        <Accented text={title} className={dark ? "text-sky-300" : "text-royal-600"} />
      </h2>
      {intro && <p className={`mt-5 max-w-2xl text-lg leading-relaxed ${center ? "mx-auto" : ""} ${dark ? "text-white/80" : "text-slate-600"}`}>{intro}</p>}
    </div>
  );
}
