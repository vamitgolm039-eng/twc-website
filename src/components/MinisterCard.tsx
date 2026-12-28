import Image from "next/image";
import { STAGE } from "@/lib/lineup";

/** One minister: the same portrait shape, spacing and lettering wherever ministers are shown. Without a photo, the TWC stage stands in. */
export function MinisterCard({ name, photo }: { name: string; photo?: string }) {
  return (
    <li className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      <div className="overflow-hidden">
        <Image src={photo ?? STAGE} alt={photo ? name : ""} width={400} height={480} quality={85} sizes="(min-width:1024px) 18vw, (min-width:640px) 30vw, 45vw" className={`aspect-[5/6] w-full object-cover ${photo ? "object-top" : "object-center"} transition-transform duration-700 group-hover:scale-[1.03]`} />
      </div>
      <h3 className="p-4 text-lg leading-tight text-navy-950">{name}</h3>
    </li>
  );
}

export const ministerGrid = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5";
